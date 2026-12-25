import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteRsvp } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteRsvp(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Không tìm thấy bản ghi' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/rsvp/[id] DELETE]', err);
    return NextResponse.json({ error: 'Không thể xóa bản ghi RSVP' }, { status: 500 });
  }
}
