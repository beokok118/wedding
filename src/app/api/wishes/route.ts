import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createWish, listWishes } from '@/lib/storage';
import { createWishSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const wantAll = searchParams.get('all') === '1';
    const invitationId = searchParams.get('invitationId')?.trim() || undefined;
    const includeHidden = wantAll && (await isAdminAuthenticated());
    const items = await listWishes(includeHidden, invitationId);
    return NextResponse.json(items);
  } catch (err) {
    console.error('[api/wishes GET]', err);
    return NextResponse.json({ error: 'Không thể tải lời chúc' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createWishSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Thông tin lời chúc không hợp lệ';
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const created = await createWish(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error('[api/wishes POST]', err);
    return NextResponse.json({ error: 'Không thể gửi lời chúc' }, { status: 500 });
  }
}
