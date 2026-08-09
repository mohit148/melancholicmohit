// Minimal signed-cookie session for a single admin user (you). No user table needed -
// ADMIN_PASSWORD is checked once at login, then a signed token is stored in an httpOnly cookie.
//
// Uses the Web Crypto API (globalThis.crypto.subtle) rather than Node's "crypto" module.
// This file is imported from middleware.ts, which runs on Next.js's Edge runtime — Edge
// doesn't support Node's crypto.createHmac/timingSafeEqual, so using them here silently
// breaks every request to /admin right after a successful login. Web Crypto works
// identically on both the Edge runtime (middleware) and the Node runtime (API routes).
import { cookies } from "next/headers";

const COOKIE_NAME = "qi_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

function bytesToHex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sign(value: string): Promise<string> {
  const secret = process.env.ADMIN_SESSION_SECRET!;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToHex(sigBuf);
}

function timingSafeEqualStr(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken() {
  const issuedAt = Date.now().toString();
  const sig = await sign(issuedAt);
  return `${issuedAt}.${sig}`;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [issuedAt, sig] = token.split(".");
  if (!issuedAt || !sig) return false;
  const expected = await sign(issuedAt);
  if (!timingSafeEqualStr(sig, expected)) return false;
  const age = Date.now() - Number(issuedAt);
  if (age > MAX_AGE_SECONDS * 1000) return false;
  return true;
}

export function getSessionCookieName() {
  return COOKIE_NAME;
}

export function getMaxAgeSeconds() {
  return MAX_AGE_SECONDS;
}

// Server Component helper — returns true if the current request is authenticated.
export async function isAdminRequest() {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
