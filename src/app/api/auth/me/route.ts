import { NextResponse } from 'next/server';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import { getAdminPasswordHash } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const hasDbPassword = Boolean(await getAdminPasswordHash());
  return NextResponse.json({
    authenticated,
    storageMode: getStorageMode(hasDbPassword),
  });
}
