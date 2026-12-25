import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { StorageModeInfo } from '@/types/wedding';

export const SESSION_COOKIE_NAME = 'wedding_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// In-memory brute-force protection: max 5 failed logins per IP per 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const failedLoginMap = new Map<string, { count: number; resetAt: number }>();

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD?.trim();
  return val ? val : null;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET?.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  const seed = getEnvAdminPassword() || process.env.VERCEL_PROJECT_ID || 'local-dev-wedding-secret';
  return crypto.createHash('sha256').update(`cinelove-wedding:${seed}`).digest('hex');
}

function constantTimeEquals(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr);
  const b = Buffer.from(bStr);
  if (a.length !== b.length) {
    crypto.timingSafeEqual(a, Buffer.alloc(a.length));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordHash(plain: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(
  inputPassword: string,
  storedHash: string | null
): Promise<{ ok: boolean; notConfigured?: boolean }> {
  if (storedHash) {
    return { ok: verifyPasswordHash(inputPassword, storedHash) };
  }

  const envPassword = getEnvAdminPassword();
  if (envPassword) {
    return { ok: constantTimeEquals(inputPassword, envPassword) };
  }

  // Never allow a hardcoded default password on Vercel production deployments
  if (process.env.VERCEL) {
    return { ok: false, notConfigured: true };
  }

  // Local development fallback only
  return { ok: constantTimeEquals(inputPassword, 'admin123') };
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedLoginMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    if (entry) failedLoginMap.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = failedLoginMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedLoginMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
    failedLoginMap.set(ip, entry);
  }
}

export function clearLoginFailures(ip: string): void {
  failedLoginMap.delete(ip);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp, nonce })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions(isSecure = Boolean(process.env.VERCEL)) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isSecure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getDatabaseUrlFromEnv(): string | null {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.NEON_DATABASE_URL,
    process.env.STORAGE_DATABASE_URL,
  ];
  for (const raw of candidates) {
    const val = raw?.trim();
    if (val) return val;
  }
  return null;
}

export function getStorageMode(hasCustomDbPassword = false): StorageModeInfo {
  const hasNeon = Boolean(getDatabaseUrlFromEnv());
  const isVercel = Boolean(process.env.VERCEL);
  const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const usingDefaultPassword = !hasCustomDbPassword && !getEnvAdminPassword();

  return {
    db: hasNeon ? 'neon' : isVercel ? 'ephemeral' : 'local',
    blob: hasBlob ? 'vercel-blob' : 'local',
    usingDefaultPassword,
  };
}
