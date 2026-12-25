import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import {
  createInvitation,
  getAdminPasswordHash,
  getInvitationStatsMap,
  listInvitations,
} from '@/lib/storage';
import { createInvitationSchema } from '@/types/wedding';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Chưa đăng nhập quản trị' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const [invitations, statsByInvitation, dbHash] = await Promise.all([
      listInvitations(),
      getInvitationStatsMap(),
      getAdminPasswordHash(),
    ]);
    return NextResponse.json(
      {
        invitations,
        statsByInvitation,
        storageMode: getStorageMode(Boolean(dbHash)),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error('[api/invitations GET]', err);
    return NextResponse.json(
      { error: 'Không thể tải danh sách thiệp cưới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Chưa đăng nhập quản trị' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = await request.json();
    const parsed = createInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Thông tin tạo thiệp chưa hợp lệ' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const created = await createInvitation(parsed.data);
    revalidatePath('/');
    revalidatePath(`/s/${created.slug}`);
    revalidatePath('/admin');
    return NextResponse.json(created, { status: 201, headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error('[api/invitations POST]', err);
    return NextResponse.json(
      { error: 'Không thể tạo thiệp cưới mới' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
