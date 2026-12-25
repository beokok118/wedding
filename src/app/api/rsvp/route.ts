import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createRsvp, listRsvps } from '@/lib/storage';
import { createRsvpSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const invitationId = searchParams.get('invitationId')?.trim() || undefined;
    const items = await listRsvps(invitationId);
    return NextResponse.json(items);
  } catch (err) {
    console.error('[api/rsvp GET]', err);
    return NextResponse.json({ error: 'Không thể tải danh sách RSVP' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createRsvpSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Thông tin xác nhận không hợp lệ';
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const created = await createRsvp(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error('[api/rsvp POST]', err);
    return NextResponse.json({ error: 'Không thể gửi xác nhận tham dự' }, { status: 500 });
  }
}
