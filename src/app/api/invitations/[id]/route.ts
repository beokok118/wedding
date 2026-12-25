import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import type { ZodIssue } from 'zod';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import {
  deleteInvitation,
  getAdminPasswordHash,
  getInvitationById,
  updateInvitation,
} from '@/lib/storage';
import { updateInvitationSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

function formatIssue(issue: ZodIssue): string {
  const path = issue.path;
  if (path[0] === 'config') {
    const sub = path.slice(1);
    if (sub[0] === 'gallery' && typeof sub[1] === 'number' && sub[2] === 'url') {
      return `Album ảnh #${sub[1] + 1} chưa có ảnh hoặc đường dẫn hợp lệ.`;
    }
    if (sub[0] === 'events' && typeof sub[1] === 'number' && sub[2] === 'title') {
      return `Sự kiện #${sub[1] + 1} chưa nhập tên sự kiện.`;
    }
    if (sub[0] === 'loveStory' && typeof sub[1] === 'number' && sub[2] === 'title') {
      return `Cột mốc tình yêu #${sub[1] + 1} chưa nhập tiêu đề.`;
    }
    if (sub[0] === 'weddingDate') return 'Ngày cưới phải có định dạng YYYY-MM-DD.';
    if (sub[0] === 'couple' && sub[1] === 'groomName') return 'Vui lòng nhập tên chú rể.';
    if (sub[0] === 'couple' && sub[1] === 'brideName') return 'Vui lòng nhập tên cô dâu.';
  }
  return issue.message || 'Dữ liệu thiệp không hợp lệ.';
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const inv = await getInvitationById(id);
    if (!inv) {
      return NextResponse.json(
        { error: 'Không tìm thấy thiệp cưới' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    const authenticated = await isAdminAuthenticated();
    if (!inv.isPublished && !authenticated) {
      return NextResponse.json(
        { error: 'Thiệp này đang ở chế độ nháp' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(inv, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error('[api/invitations/[id] GET]', err);
    return NextResponse.json(
      { error: 'Không thể tải thông tin thiệp' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Chưa đăng nhập quản trị' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    const prev = await getInvitationById(id);
    if (!prev) {
      return NextResponse.json(
        { error: 'Không tìm thấy thiệp cưới' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json();
    const parsed = updateInvitationSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue ? formatIssue(firstIssue) : 'Dữ liệu không hợp lệ' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { invitation, error } = await updateInvitation(id, parsed.data);
    if (!invitation) {
      return NextResponse.json(
        { error: error || 'Không thể cập nhật thiệp' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const hasDbPassword = Boolean(await getAdminPasswordHash());
    revalidatePath('/');
    revalidatePath(`/s/${prev.slug}`);
    revalidatePath(`/s/${invitation.slug}`);
    revalidatePath('/admin');

    return NextResponse.json(invitation, {
      headers: {
        ...NO_STORE_HEADERS,
        'X-Storage-Mode': getStorageMode(hasDbPassword).db,
      },
    });
  } catch (err) {
    console.error('[api/invitations/[id] PUT]', err);
    return NextResponse.json(
      { error: 'Không thể lưu thiệp cưới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Chưa đăng nhập quản trị' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    const prev = await getInvitationById(id);
    const result = await deleteInvitation(id);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || 'Không thể xóa thiệp' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    revalidatePath('/');
    if (prev) revalidatePath(`/s/${prev.slug}`);
    revalidatePath('/admin');
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error('[api/invitations/[id] DELETE]', err);
    return NextResponse.json(
      { error: 'Không thể xóa thiệp cưới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
