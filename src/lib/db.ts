import fs from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { PrismaClient } from "@prisma/client";

const TMP_DB_PATH = "/tmp/fila-zero.db";
const BLOB_DB_PATHNAME = "state/fila-zero.db";

function resolveDatabaseUrl(): string {
  const bundledDb = path.resolve(process.cwd(), "database", "fila-zero.db");

  // Em ambiente serverless (Vercel), o diretório do pacote é somente leitura.
  // Copiamos o banco SQLite empacotado para /tmp na primeira execução.
  if (process.env.VERCEL) {
    if (!fs.existsSync(TMP_DB_PATH) && fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, TMP_DB_PATH);
    }
    return `file:${TMP_DB_PATH}`;
  }

  if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith("file:/")) {
    return process.env.DATABASE_URL;
  }

  return `file:${bundledDb}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  fzBlobSync: BlobSyncState | undefined;
};

interface BlobSyncState {
  lastEtag: string | null;
  lastSyncCheckMs: number;
  inFlightPull: Promise<void> | null;
  writerChain: Promise<void>;
  writerActive: boolean;
  activeReaders: number;
  readerZeroResolvers: (() => void)[];
  writerDoneResolvers: (() => void)[];
}

function getSyncState(): BlobSyncState {
  if (!globalForPrisma.fzBlobSync) {
    globalForPrisma.fzBlobSync = {
      lastEtag: null,
      lastSyncCheckMs: 0,
      inFlightPull: null,
      writerChain: Promise.resolve(),
      writerActive: false,
      activeReaders: 0,
      readerZeroResolvers: [],
      writerDoneResolvers: [],
    };
  }
  return globalForPrisma.fzBlobSync;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatabaseUrl(),
      },
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function isBlobSyncEnabled(): boolean {
  if (!process.env.VERCEL) return false;
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function cleanupSqliteSidecars(): void {
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const sidecar = `${TMP_DB_PATH}${suffix}`;
    try {
      if (fs.existsSync(sidecar)) {
        fs.unlinkSync(sidecar);
      }
    } catch {
      // ignora erro ao remover arquivo auxiliar
    }
  }
}

async function streamToBuffer(
  stream: ReadableStream<Uint8Array>
): Promise<Buffer> {
  const arrBuf = await new Response(stream).arrayBuffer();
  return Buffer.from(arrBuf);
}

export function isValidSqliteBuffer(buf: Buffer): boolean {
  if (buf.length < 4096) return false;
  return buf.subarray(0, 15).toString("utf8") === "SQLite format 3";
}

async function replaceLocalDbAtomic(bytes: Buffer): Promise<void> {
  if (!isValidSqliteBuffer(bytes)) {
    throw new Error("Blob SQLite payload inválido ou corrompido.");
  }

  await prisma.$disconnect();
  cleanupSqliteSidecars();

  const tempNext = `${TMP_DB_PATH}.next-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tempNext, bytes);
  fs.renameSync(tempNext, TMP_DB_PATH);
}

type BlobFetchResult =
  | { status: "missing" }
  | { status: "unchanged" }
  | { status: "updated"; bytes: Buffer; etag: string | null };

async function fetchLatestBlob(
  ifNoneMatch: string | null
): Promise<BlobFetchResult> {
  try {
    const result = await get(BLOB_DB_PATHNAME, {
      access: "private",
      useCache: false,
      ifNoneMatch: ifNoneMatch ?? undefined,
    });

    if (!result) {
      return { status: "missing" };
    }

    if (result.statusCode === 304 || !result.stream) {
      return { status: "unchanged" };
    }

    const bytes = await streamToBuffer(result.stream);
    if (!isValidSqliteBuffer(bytes)) {
      return { status: "unchanged" };
    }

    return {
      status: "updated",
      bytes,
      etag: result.blob?.etag ?? null,
    };
  } catch (err) {
    console.error("Erro ao consultar estado no Vercel Blob:", err);
    return { status: "unchanged" };
  }
}

async function waitForNoWriter(): Promise<void> {
  const state = getSyncState();
  while (state.writerActive) {
    await new Promise<void>((resolve) => {
      state.writerDoneResolvers.push(resolve);
    });
  }
}

async function waitForZeroReaders(): Promise<void> {
  const state = getSyncState();
  if (state.activeReaders === 0) return;
  await new Promise<void>((resolve) => {
    state.readerZeroResolvers.push(resolve);
  });
}

function decrementActiveReaders(): void {
  const state = getSyncState();
  state.activeReaders = Math.max(0, state.activeReaders - 1);
  if (state.activeReaders === 0 && state.readerZeroResolvers.length > 0) {
    const waiters = state.readerZeroResolvers.splice(0);
    for (const resolve of waiters) resolve();
  }
}

async function withExclusiveLock<T>(fn: () => Promise<T>): Promise<T> {
  const state = getSyncState();
  let releaseChain!: () => void;
  const previous = state.writerChain;
  state.writerChain = new Promise<void>((resolve) => {
    releaseChain = resolve;
  });

  await previous;
  state.writerActive = true;

  try {
    await waitForZeroReaders();
    return await fn();
  } finally {
    state.writerActive = false;
    const waiters = state.writerDoneResolvers.splice(0);
    for (const resolve of waiters) resolve();
    releaseChain();
  }
}

async function syncFromBlobIfNeeded(forceFresh: boolean): Promise<void> {
  const state = getSyncState();

  if (state.inFlightPull) {
    await state.inFlightPull;
    return;
  }

  if (!forceFresh && Date.now() - state.lastSyncCheckMs < 300) {
    return;
  }

  const run = (async () => {
    const pulled = await fetchLatestBlob(state.lastEtag);
    state.lastSyncCheckMs = Date.now();

    if (pulled.status === "updated") {
      await withExclusiveLock(async () => {
        if (pulled.etag && pulled.etag === state.lastEtag) return;
        await replaceLocalDbAtomic(pulled.bytes);
        state.lastEtag = pulled.etag;
        state.lastSyncCheckMs = Date.now();
      });
    }
  })().finally(() => {
    state.inFlightPull = null;
  });

  state.inFlightPull = run;
  await run;
}

/**
 * Executa uma leitura garantindo que o SQLite local da instância esteja atualizado
 * com a última revisão persistida no Vercel Private Blob.
 */
export async function withDbRead<T>(
  fn: () => Promise<T>,
  options?: { forceFresh?: boolean }
): Promise<T> {
  if (!isBlobSyncEnabled()) {
    return fn();
  }

  const state = getSyncState();
  await waitForNoWriter();
  await syncFromBlobIfNeeded(Boolean(options?.forceFresh));
  await waitForNoWriter();

  state.activeReaders += 1;
  try {
    return await fn();
  } finally {
    decrementActiveReaders();
  }
}

/**
 * Executa uma escrita sob lock exclusivo: sincroniza a versão mais recente antes,
 * executa a mutação em SQLite e persiste o snapshot atualizado no Vercel Private Blob.
 */
export async function withDbWrite<T>(fn: () => Promise<T>): Promise<T> {
  if (!isBlobSyncEnabled()) {
    return fn();
  }

  const state = getSyncState();

  return withExclusiveLock(async () => {
    const pulled = await fetchLatestBlob(state.lastEtag);
    if (pulled.status === "updated") {
      await replaceLocalDbAtomic(pulled.bytes);
      state.lastEtag = pulled.etag;
    }

    await prisma
      .$executeRawUnsafe("PRAGMA journal_mode = DELETE;")
      .catch(() => {});

    const result = await fn();

    await prisma
      .$executeRawUnsafe("PRAGMA wal_checkpoint(TRUNCATE);")
      .catch(() => {});
    await prisma.$disconnect();
    cleanupSqliteSidecars();

    const bytes = fs.readFileSync(TMP_DB_PATH);
    if (!isValidSqliteBuffer(bytes)) {
      throw new Error("Arquivo SQLite local inválido após escrita.");
    }

    const bodyBuffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;

    const uploaded = await put(BLOB_DB_PATHNAME, bodyBuffer, {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/x-sqlite3",
    });

    state.lastEtag = uploaded.etag ?? null;
    state.lastSyncCheckMs = Date.now();

    return result;
  });
}
