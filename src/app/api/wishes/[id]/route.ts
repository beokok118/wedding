import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteWish, updateWishVisibility } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { isVisible?: boolean };
    if (typeof body.isVisible !== 'boolean') {
      return NextResponse.json({ error: 'Thiếu trạng thái hiển thị hợp lệ' }, { status: 400 });
    }
    const updated = await updateWishVisibility(id, body.isVisible);
    if (!updated) {
      return NextResponse.json({ error: 'Không tìm thấy lời chúc' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    console.error('[api/wishes/[id] PATCH]', err);
    return NextResponse.json({ error: 'Không thể cập nhật lời chúc' }, { status: 500 });
  }
}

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
    const deleted = await deleteWish(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Không tìm thấy lời chúc' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/wishes/[id] DELETE]', err);
    return NextResponse.json({ error: 'Không thể xóa lời chúc' }, { status: 500 });
  }
}
