import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Admin auth: single admin from environment, signed httpOnly session cookie.
 * No default credentials exist anywhere in code. When env is unset the admin
 * shows a setup state and login is impossible.
 */

const COOKIE = "dev_apus_admin";
const MAX_AGE_SECONDS = 60 * 60 * 12;

export function adminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD) &&
      process.env.AUTH_SECRET,
  );
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function verifyCredentials(email: string, password: string): boolean {
  if (!adminConfigured()) return false;
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!safeEqual(email.trim().toLowerCase(), expectedEmail)) return false;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) return safeEqual(sha256(password), hash.trim().toLowerCase());
  return safeEqual(password, process.env.ADMIN_PASSWORD || "");
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET || "")
    .update(payload)
    .digest("base64url");
}

export async function createSession(): Promise<void> {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + MAX_AGE_SECONDS * 1000 }),
  ).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}
