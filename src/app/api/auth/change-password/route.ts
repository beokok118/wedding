import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getSessionCookieOptions,
  getStorageMode,
  hashPassword,
  isAdminAuthenticated,
  SESSION_COOKIE_NAME,
  verifyAdminPassword,
} from '@/lib/auth';
import { getAdminPasswordHash, setAdminPasswordHash } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword) {
      return NextResponse.json({ error: 'Vui lòng nhập mật khẩu hiện tại' }, { status: 400 });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        { error: 'Mật khẩu mới phải từ 8 đến 128 ký tự' },
        { status: 400 }
      );
    }

    const storedHash = await getAdminPasswordHash();
    const check = await verifyAdminPassword(currentPassword, storedHash);
    if (!check.ok) {
      return NextResponse.json({ error: 'Mật khẩu hiện tại không chính xác' }, { status: 401 });
    }

    if (getStorageMode(Boolean(storedHash)).db === 'ephemeral') {
      return NextResponse.json(
        {
          error:
            'Chưa kết nối Neon Postgres nên không thể lưu mật khẩu mới vĩnh viễn. Hãy gắn Neon trong Vercel Storage hoặc đổi biến ADMIN_PASSWORD trong Vercel Settings.',
        },
        { status: 400 }
      );
    }

    await setAdminPasswordHash(hashPassword(newPassword));

    const proto = request.headers.get('x-forwarded-proto');
    const isSecure = proto === 'https' || Boolean(process.env.VERCEL);
    const token = createSessionToken();
    const response = NextResponse.json({
      ok: true,
      storageMode: getStorageMode(true),
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(isSecure));
    return response;
  } catch (err) {
    console.error('[api/auth/change-password POST]', err);
    return NextResponse.json({ error: 'Không thể đổi mật khẩu' }, { status: 500 });
  }
}
