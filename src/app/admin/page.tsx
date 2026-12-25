import { unstable_noStore as noStore } from 'next/cache';
import { redirect } from 'next/navigation';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import {
  getAdminPasswordHash,
  getWeddingConfig,
  listGuests,
  listRsvps,
  listWishes,
} from '@/lib/storage';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminPage() {
  noStore();
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect('/admin/login');
  }

  const [config, rsvps, wishes, guests, dbPasswordHash] = await Promise.all([
    getWeddingConfig(),
    listRsvps(),
    listWishes(true),
    listGuests(),
    getAdminPasswordHash(),
  ]);

  const storageMode = getStorageMode(Boolean(dbPasswordHash));

  return (
    <AdminDashboard
      initialConfig={config}
      initialRsvps={rsvps}
      initialWishes={wishes}
      initialGuests={guests}
      storageMode={storageMode}
    />
  );
}
