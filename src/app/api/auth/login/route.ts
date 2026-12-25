import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getSessionCookieOptions,
  getStorageMode,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      return NextResponse.json({ error: 'Vui lòng nhập mật khẩu quản trị' }, { status: 400 });
    }

    if (!verifyPassword(password)) {
      return NextResponse.json({ error: 'Mật khẩu không chính xác' }, { status: 401 });
    }

    const proto = request.headers.get('x-forwarded-proto');
    const isSecure = proto === 'https' || Boolean(process.env.VERCEL);
    const token = createSessionToken();
    const response = NextResponse.json({
      ok: true,
      storageMode: getStorageMode(),
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(isSecure));
    return response;
  } catch {
    return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 400 });
  }
}
