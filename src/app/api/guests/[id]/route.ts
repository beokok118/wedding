import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteGuest } from '@/lib/storage';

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
    const deleted = await deleteGuest(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Không tìm thấy khách mời' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/guests/[id] DELETE]', err);
    return NextResponse.json({ error: 'Không thể xóa khách mời' }, { status: 500 });
  }
}
