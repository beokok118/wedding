import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getWeddingConfig, saveWeddingConfig } from '@/lib/storage';
import { weddingConfigSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await getWeddingConfig();
    return NextResponse.json(config);
  } catch (err) {
    console.error('[api/config GET]', err);
    return NextResponse.json({ error: 'Không thể tải cấu hình thiệp cưới' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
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
        { status: 400 }
      );
    }

    const saved = await saveWeddingConfig(parsed.data);
    return NextResponse.json(saved);
  } catch (err) {
    console.error('[api/config PUT]', err);
    return NextResponse.json({ error: 'Không thể lưu cấu hình thiệp cưới' }, { status: 500 });
  }
}
