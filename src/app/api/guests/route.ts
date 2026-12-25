import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { createGuests, listGuests } from '@/lib/storage';
import { createGuestSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const guests = await listGuests();
    return NextResponse.json(guests);
  } catch (err) {
    console.error('[api/guests GET]', err);
    return NextResponse.json({ error: 'Không thể tải danh sách khách mời' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const listInput = Array.isArray(body) ? body : [body];
    const parsed = z.array(createGuestSchema).min(1).max(200).safeParse(listInput);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Danh sách khách mời không hợp lệ' },
        { status: 400 }
      );
    }

    const created = await createGuests(parsed.data);
    return NextResponse.json(Array.isArray(body) ? created : created[0], { status: 201 });
  } catch (err) {
    console.error('[api/guests POST]', err);
    return NextResponse.json({ error: 'Không thể tạo link khách mời' }, { status: 500 });
  }
}
