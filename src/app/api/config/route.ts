import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import { getWeddingConfig, saveWeddingConfig } from '@/lib/storage';
import { weddingConfigSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function GET() {
  try {
    const config = await getWeddingConfig();
    return NextResponse.json(config, {
      headers: {
        ...NO_STORE_HEADERS,
        'X-Storage-Mode': getStorageMode().db,
      },
    });
  } catch (err) {
    console.error('[api/config GET]', err);
    return NextResponse.json(
      { error: 'Không thể tải cấu hình thiệp cưới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Chưa đăng nhập quản trị' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = await request.json();
    const parsed = weddingConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dữ liệu cấu hình không hợp lệ',
          details: parsed.error.flatten(),
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveWeddingConfig(parsed.data);
    revalidatePath('/');
    revalidatePath('/admin');
    return NextResponse.json(saved, {
      headers: {
        ...NO_STORE_HEADERS,
        'X-Storage-Mode': getStorageMode().db,
      },
    });
  } catch (err) {
    console.error('[api/config PUT]', err);
    return NextResponse.json(
      { error: 'Không thể lưu cấu hình thiệp cưới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
