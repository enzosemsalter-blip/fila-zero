import { describe, expect, it } from "vitest";
import {
  isBlobSyncEnabled,
  isValidSqliteBuffer,
  withDbRead,
  withDbWrite,
} from "@/lib/db";

describe("Sincronização SQLite e Vercel Blob", () => {
  it("mantém sincronização desativada fora do runtime Vercel", () => {
    const prev = process.env.VERCEL;
    delete process.env.VERCEL;
    expect(isBlobSyncEnabled()).toBe(false);
    if (prev !== undefined) process.env.VERCEL = prev;
  });

  it("valida assinatura e tamanho mínimo do cabeçalho SQLite", () => {
    expect(isValidSqliteBuffer(Buffer.from("SQLite format 3\0"))).toBe(false);
    const valid = Buffer.alloc(4096);
    Buffer.from("SQLite format 3\0").copy(valid, 0);
    expect(isValidSqliteBuffer(valid)).toBe(true);
    const invalidHeader = Buffer.alloc(4096);
    Buffer.from("NOT_SQLITE_DATA").copy(invalidHeader, 0);
    expect(isValidSqliteBuffer(invalidHeader)).toBe(false);
  });

  it("executa withDbRead e withDbWrite transparentemente em ambiente local", async () => {
    const readVal = await withDbRead(async () => "ok-read");
    const writeVal = await withDbWrite(async () => 42);
    expect(readVal).toBe("ok-read");
    expect(writeVal).toBe(42);
  });
});
