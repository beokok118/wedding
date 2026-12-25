import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import { notFound } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/auth';
import { getInvitationBySlug, listWishes } from '@/lib/storage';
import { WeddingClient } from '@/components/wedding/WeddingClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[]; guest?: string | string[] }>;
};

function extractGuestName(params: { to?: string | string[]; guest?: string | string[] }): string {
  const raw = params.to ?? params.guest ?? '';
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value.trim().slice(0, 100);
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  noStore();
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) {
    return { title: 'Không tìm thấy thiệp cưới' };
  }

  const guestName = extractGuestName(resolvedSearch);
  const config = invitation.config;
  const coupleTitle = `${config.couple.groomName} & ${config.couple.brideName}`;
  const title = guestName
    ? `Thiệp Mời Cưới ${coupleTitle} — Trân trọng kính mời ${guestName}`
    : `Thiệp Mời Cưới ${coupleTitle}`;
  const description = guestName
    ? `Trân trọng kính mời ${guestName} đến chung vui cùng gia đình chúng tôi vào ngày ${config.weddingDate}.`
    : config.hero.quote;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'vi_VN',
      images: config.hero.image ? [{ url: config.hero.image, alt: coupleTitle }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: config.hero.image ? [config.hero.image] : [],
    },
  };
}

export default async function InvitationSlugPage({ params, searchParams }: PageProps) {
  noStore();
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) {
    notFound();
  }

  if (!invitation.isPublished) {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      notFound();
    }
  }

  const guestName = extractGuestName(resolvedSearch);
  const wishes = await listWishes(false, invitation.id);

  return (
    <WeddingClient
      invitationId={invitation.id}
      config={invitation.config}
      initialWishes={wishes}
      guestName={guestName}
    />
  );
}
