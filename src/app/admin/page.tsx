import { unstable_noStore as noStore } from 'next/cache';
import { redirect } from 'next/navigation';
import { getStorageMode, isAdminAuthenticated } from '@/lib/auth';
import {
  getAdminPasswordHash,
  getDefaultInvitation,
  getInvitationStatsMap,
  listGuests,
  listInvitations,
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

  const [invitations, statsByInvitation, activeInvitation, dbPasswordHash] = await Promise.all([
    listInvitations(),
    getInvitationStatsMap(),
    getDefaultInvitation(),
    getAdminPasswordHash(),
  ]);

  const [rsvps, wishes, guests] = await Promise.all([
    listRsvps(activeInvitation.id),
    listWishes(true, activeInvitation.id),
    listGuests(activeInvitation.id),
  ]);

  const storageMode = getStorageMode(Boolean(dbPasswordHash));

  return (
    <AdminDashboard
      initialInvitations={invitations}
      initialActiveId={activeInvitation.id}
      initialStats={statsByInvitation}
      initialRsvps={rsvps}
      initialWishes={wishes}
      initialGuests={guests}
      storageMode={storageMode}
    />
  );
}
