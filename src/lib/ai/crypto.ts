import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getMasterKey() {
  const value = process.env.AI_CREDENTIALS_MASTER_KEY;
  if (!value) throw new Error("AI credential encryption is not configured.");
  const key = Buffer.from(value, "base64");
  if (key.length !== 32) throw new Error("AI_CREDENTIALS_MASTER_KEY must be a base64-encoded 32-byte key.");
  return key;
}

export function encryptProviderKey(plaintext: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getMasterKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { ciphertext: ciphertext.toString("base64"), iv: iv.toString("base64"), tag: tag.toString("base64") };
}

export function decryptProviderKey(payload: { ciphertext: string; iv: string; tag: string }) {
  const decipher = createDecipheriv("aes-256-gcm", getMasterKey(), Buffer.from(payload.iv, "base64"));
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(payload.ciphertext, "base64")), decipher.final()]).toString("utf8");
}
