import { createHash, randomBytes } from "node:crypto";

export function generateOpaqueToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

export function generateShareCode(): string {
  return randomBytes(6).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
