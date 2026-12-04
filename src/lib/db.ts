import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function resolveDatabaseUrl(): string {
  const bundledDb = path.resolve(process.cwd(), "database", "fila-zero.db");

  // Em ambiente serverless (Vercel), o diretório do pacote é somente leitura.
  // Copiamos o banco SQLite empacotado para /tmp na primeira execução.
  if (process.env.VERCEL) {
    const tmpDb = "/tmp/fila-zero.db";
    if (!fs.existsSync(tmpDb) && fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, tmpDb);
    }
    return `file:${tmpDb}`;
  }

  if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith("file:/")) {
    return process.env.DATABASE_URL;
  }

  return `file:${bundledDb}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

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
