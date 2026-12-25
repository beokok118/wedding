import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import type { ZodIssue } from 'zod';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import {
  getAdminPasswordHash,
  getDefaultInvitation,
  getInvitationById,
  getWeddingConfig,
  saveWeddingConfig,
} from '@/lib/storage';
import { weddingConfigSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

function formatConfigIssue(issue: ZodIssue): string {
  const path = issue.path;
  if (path[0] === 'gallery' && typeof path[1] === 'number') {
    const idx = path[1] + 1;
    if (path[2] === 'url') return `Album ảnh #${idx} chưa có ảnh hoặc đường dẫn hợp lệ.`;
    return `Album ảnh #${idx} chưa hợp lệ (${issue.message}).`;
  }
  if (path[0] === 'events' && typeof path[1] === 'number') {
    const idx = path[1] + 1;
    if (path[2] === 'title') return `Sự kiện #${idx} chưa nhập tên sự kiện.`;
    return `Sự kiện #${idx} chưa hợp lệ (${issue.message}).`;
  }
  if (path[0] === 'loveStory' && typeof path[1] === 'number') {
    const idx = path[1] + 1;
    if (path[2] === 'title') return `Cột mốc tình yêu #${idx} chưa nhập tiêu đề.`;
    return `Cột mốc tình yêu #${idx} chưa hợp lệ (${issue.message}).`;
  }
  if (path[0] === 'weddingDate') return 'Ngày cưới phải có định dạng YYYY-MM-DD.';
  if (path[0] === 'couple' && path[1] === 'groomName') return 'Vui lòng nhập tên chú rể.';
  if (path[0] === 'couple' && path[1] === 'brideName') return 'Vui lòng nhập tên cô dâu.';
  return `Dữ liệu chưa hợp lệ tại "${path.join('.')}": ${issue.message}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const invitationId = searchParams.get('invitationId')?.trim() || undefined;
    const config = await getWeddingConfig(invitationId);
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
    const { searchParams } = new URL(request.url);
    const invitationId = searchParams.get('invitationId')?.trim() || undefined;
    const body = await request.json();
    const parsed = weddingConfigSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue ? formatConfigIssue(firstIssue) : 'Dữ liệu cấu hình không hợp lệ',
          details: parsed.error.flatten(),
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveWeddingConfig(parsed.data, invitationId);
    const targetInv = invitationId
      ? await getInvitationById(invitationId)
      : await getDefaultInvitation();
    const hasDbPassword = Boolean(await getAdminPasswordHash());
    revalidatePath('/');
    if (targetInv?.slug) revalidatePath(`/s/${targetInv.slug}`);
    revalidatePath('/admin');
    return NextResponse.json(saved, {
      headers: {
        ...NO_STORE_HEADERS,
        'X-Storage-Mode': getStorageMode(hasDbPassword).db,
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
