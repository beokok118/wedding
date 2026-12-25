import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { StorageModeInfo } from '@/types/wedding';

export const SESSION_COOKIE_NAME = 'wedding_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || 'admin123';
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET?.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  // Stable secret derived from admin password so local & single-instance Vercel work without extra config
  return crypto
    .createHash('sha256')
    .update(`cinelove-wedding:${getAdminPassword()}`)
    .digest('hex');
}

export function verifyPassword(inputPassword: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(inputPassword);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // Constant-time comparison against dummy to avoid leaking length trivially
    crypto.timingSafeEqual(a, Buffer.alloc(a.length));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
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

export function getStorageMode(): StorageModeInfo {
  const hasNeon = Boolean(getDatabaseUrlFromEnv());
  const isVercel = Boolean(process.env.VERCEL);
  const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const usingDefaultPassword = !process.env.ADMIN_PASSWORD?.trim();

  return {
    db: hasNeon ? 'neon' : isVercel ? 'ephemeral' : 'local',
    blob: hasBlob ? 'vercel-blob' : 'local',
    usingDefaultPassword,
  };
}
