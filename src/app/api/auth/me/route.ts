import { NextResponse } from 'next/server';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storageMode: getStorageMode(),
  });
}
