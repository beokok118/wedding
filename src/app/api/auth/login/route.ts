import { NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  getSessionCookieOptions,
  getStorageMode,
  recordFailedLogin,
  SESSION_COOKIE_NAME,
  verifyAdminPassword,
} from '@/lib/auth';
import { getAdminPasswordHash } from '@/lib/storage';

export const dynamic = 'force-dynamic';

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ${Math.ceil(
          limit.retryAfterSec / 60
        )} phút.`,
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      return NextResponse.json({ error: 'Vui lòng nhập mật khẩu quản trị' }, { status: 400 });
    }

    const storedHash = await getAdminPasswordHash();
    const result = await verifyAdminPassword(password, storedHash);

    if (result.notConfigured) {
      return NextResponse.json(
        {
          error:
            'Máy chủ chưa cấu hình biến môi trường ADMIN_PASSWORD. Vui lòng thiết lập ADMIN_PASSWORD trong Vercel Settings → Environment Variables rồi Redeploy.',
        },
        { status: 503 }
      );
    }

    if (!result.ok) {
      recordFailedLogin(ip);
      return NextResponse.json({ error: 'Mật khẩu không chính xác' }, { status: 401 });
    }

    clearLoginFailures(ip);
    const proto = request.headers.get('x-forwarded-proto');
    const isSecure = proto === 'https' || Boolean(process.env.VERCEL);
    const token = createSessionToken();
    const response = NextResponse.json({
      ok: true,
      storageMode: getStorageMode(Boolean(storedHash)),
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(isSecure));
    return response;
  } catch {
    return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 400 });
  }
}
