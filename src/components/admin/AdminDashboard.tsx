'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  FolderHeart,
  Gift,
  Heart,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Palette,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import type {
  GuestLink,
  InvitationRecord,
  InvitationStats,
  RsvpEntry,
  StorageModeInfo,
  WeddingConfig,
  WishEntry,
} from '@/types/wedding';
import { ChangePasswordCard } from './ChangePasswordCard';
import { GiftQrTab } from './GiftQrTab';
import { GuestLinksTab } from './GuestLinksTab';
import { InvitationsManagerTab } from './InvitationsManagerTab';
import { LivePreviewPane } from './LivePreviewPane';
import { MediaEventsPanel } from './MediaEventsPanel';
import { MediaUploader } from './MediaUploader';
import { RsvpTab } from './RsvpTab';
import { ThemeMusicTab } from './ThemeMusicTab';
import { WishesTab } from './WishesTab';

type TabId =
  | 'overview'
  | 'invitations'
  | 'appearance'
  | 'content'
  | 'media'
  | 'guests'
  | 'manage';

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'invitations', label: 'Quản lý thiệp', icon: FolderHeart },
  { id: 'appearance', label: 'Giao diện & Nhạc', icon: Palette },
  { id: 'content', label: 'Nội dung & Cặp đôi', icon: Heart },
  { id: 'media', label: 'Sự kiện & Album', icon: ImageIcon },
  { id: 'guests', label: 'Mừng cưới & Khách', icon: Gift },
  { id: 'manage', label: 'RSVP & Bảo mật', icon: Users },
];

interface AdminDashboardProps {
  initialInvitations: InvitationRecord[];
  initialActiveId: string;
  initialStats: Record<string, InvitationStats>;
  initialRsvps: RsvpEntry[];
  initialWishes: WishEntry[];
  initialGuests: GuestLink[];
  storageMode: StorageModeInfo;
}

export function AdminDashboard({
  initialInvitations,
  initialActiveId,
  initialStats,
  initialRsvps,
  initialWishes,
  initialGuests,
  storageMode: initialStorageMode,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [invitations, setInvitations] = useState<InvitationRecord[]>(initialInvitations);
  const [statsByInvitation, setStatsByInvitation] =
    useState<Record<string, InvitationStats>>(initialStats);
  const [activeId, setActiveId] = useState<string>(initialActiveId);

  const initialInv =
    initialInvitations.find((i) => i.id === initialActiveId) ?? initialInvitations[0];

  const [invMeta, setInvMeta] = useState({
    title: initialInv.title,
    slug: initialInv.slug,
    isPublished: initialInv.isPublished,
  });
  const [savedMetaSnapshot, setSavedMetaSnapshot] = useState(
    JSON.stringify({
      title: initialInv.title,
      slug: initialInv.slug,
      isPublished: initialInv.isPublished,
    })
  );
  const [config, setConfig] = useState<WeddingConfig>(initialInv.config);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(JSON.stringify(initialInv.config));
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(initialRsvps);
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes);
  const [guests, setGuests] = useState<GuestLink[]>(initialGuests);
  const [storageMode, setStorageMode] = useState<StorageModeInfo>(initialStorageMode);
  const [saving, setSaving] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const activeInvitation = invitations.find((i) => i.id === activeId) ?? invitations[0];
  const isDirty =
    JSON.stringify(config) !== savedSnapshot || JSON.stringify(invMeta) !== savedMetaSnapshot;

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/invitations', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.invitations) setInvitations(data.invitations as InvitationRecord[]);
      if (data?.statsByInvitation)
        setStatsByInvitation(data.statsByInvitation as Record<string, InvitationStats>);
    } catch {
      // ignore
    }
  }, []);

  const handleSelectInvitation = useCallback(
    async (targetId: string, listOverride?: InvitationRecord[]) => {
      if (targetId === activeId && !listOverride) return;
      if (
        isDirty &&
        !listOverride &&
        !window.confirm('Bạn có thay đổi chưa lưu ở thiệp hiện tại. Bỏ qua và chuyển thiệp?')
      ) {
        return;
      }
      const list = listOverride ?? invitations;
      const target = list.find((i) => i.id === targetId);
      if (!target) return;

      setSwitching(true);
      try {
        const qs = `?invitationId=${encodeURIComponent(target.id)}`;
        const [rsvpRes, wishRes, guestRes] = await Promise.all([
          fetch(`/api/rsvp${qs}`, { cache: 'no-store' }),
          fetch(`/api/wishes${qs}&all=1`, { cache: 'no-store' }),
          fetch(`/api/guests${qs}`, { cache: 'no-store' }),
        ]);

        const nextMeta = {
          title: target.title,
          slug: target.slug,
          isPublished: target.isPublished,
        };
        setActiveId(target.id);
        setInvMeta(nextMeta);
        setSavedMetaSnapshot(JSON.stringify(nextMeta));
        setConfig(target.config);
        setSavedSnapshot(JSON.stringify(target.config));

        if (rsvpRes.ok) setRsvps((await rsvpRes.json()) as RsvpEntry[]);
        if (wishRes.ok) setWishes((await wishRes.json()) as WishEntry[]);
        if (guestRes.ok) setGuests((await guestRes.json()) as GuestLink[]);
      } catch {
        showToast('error', 'Không thể tải dữ liệu thiệp được chọn.');
      } finally {
        setSwitching(false);
      }
    },
    [activeId, invitations, isDirty, showToast]
  );

  const handleSaveConfig = useCallback(async () => {
    if (saving || !isDirty || !activeInvitation) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(activeInvitation.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: invMeta.title,
          slug: invMeta.slug,
          isPublished: invMeta.isPublished,
          config,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data?.error || 'Không thể lưu cấu hình.');
        return;
      }
      const updated = data as InvitationRecord;
      const nextMeta = {
        title: updated.title,
        slug: updated.slug,
        isPublished: updated.isPublished,
      };
      setInvitations((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setInvMeta(nextMeta);
      setSavedMetaSnapshot(JSON.stringify(nextMeta));
      setConfig(updated.config);
      setSavedSnapshot(JSON.stringify(updated.config));

      const storageHeader = res.headers.get('x-storage-mode');
      if (storageHeader === 'ephemeral') {
        showToast(
          'error',
          'Lưu tạm thất bại đồng bộ trên Vercel vì chưa kết nối Neon Postgres (DATABASE_URL). Hãy gắn Neon trong Vercel Storage rồi Redeploy!'
        );
      } else {
        showToast('success', `Đã lưu thiệp "${updated.title}" (/s/${updated.slug})!`);
      }
      router.refresh();
    } catch {
      showToast('error', 'Lỗi kết nối khi lưu cấu hình.');
    } finally {
      setSaving(false);
    }
  }, [activeInvitation, config, invMeta, isDirty, router, saving, showToast]);

  const handleDiscardChanges = () => {
    setConfig(JSON.parse(savedSnapshot) as WeddingConfig);
    setInvMeta(JSON.parse(savedMetaSnapshot) as typeof invMeta);
    showToast('success', 'Đã hoàn tác các thay đổi chưa lưu.');
  };

  // Ctrl+S / Cmd+S shortcut to save
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isDirty && !saving) {
          void handleSaveConfig();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSaveConfig, isDirty, saving]);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const coupleTitle = `${config.couple.groomName} & ${config.couple.brideName}`;
  const attendingGuests = rsvps.reduce((sum, r) => sum + (r.attending ? r.guestCount : 0), 0);

  return (
    <div className="min-h-screen bg-[#f5f1ea] text-stone-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-[#f5ecde] text-[#b38b59] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <select
                value={activeId}
                disabled={switching}
                onChange={(e) => void handleSelectInvitation(e.target.value)}
                aria-label="Chọn thiệp đang chỉnh sửa"
                className="font-serif text-base sm:text-lg font-semibold text-stone-900 bg-transparent border border-stone-200 rounded-lg px-2 py-0.5 max-w-[190px] sm:max-w-[260px] truncate outline-none focus:border-[#b38b59]"
              >
                {invitations.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.title} {inv.isDefault ? '(Trang chủ)' : ''}
                  </option>
                ))}
              </select>
              {switching && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#b38b59]" />}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-stone-500 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Database className="w-3 h-3" />
                {storageMode.db === 'neon'
                  ? 'Neon Postgres'
                  : storageMode.db === 'ephemeral'
                    ? 'Tạm thời (chưa gắn Neon)'
                    : 'Local JSON'}
              </span>
              <span>•</span>
              <span className="truncate">/s/{activeInvitation?.slug}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{showPreview ? 'Ẩn xem trước' : 'Xem trước'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePreviewOpen(true)}
            className="xl:hidden inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-2.5 py-2 text-xs font-medium text-stone-700"
            title="Xem trước trên điện thoại"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
          <a
            href={activeInvitation?.isDefault ? '/' : `/s/${activeInvitation?.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Mở thiệp</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-3 py-2 text-xs font-medium text-stone-600 transition-colors"
            title="Đăng xuất"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Thoát</span>
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid gap-6 ${
          showPreview ? 'lg:grid-cols-[210px_1fr] xl:grid-cols-[210px_1fr_350px]' : 'lg:grid-cols-[210px_1fr]'
        }`}
      >
        {/* Navigation Sidebar */}
        <aside className="lg:sticky lg:top-22 lg:self-start">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#2b2420] text-white shadow-sm'
                      : 'text-stone-700 hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'manage' && rsvps.length > 0 && (
                    <span
                      className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {rsvps.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <main className="min-w-0 space-y-5 pb-28">
          {storageMode.db === 'ephemeral' && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
              <strong>Cảnh báo Vercel:</strong> Chưa kết nối database Neon Postgres (
              <code>DATABASE_URL</code>). Dữ liệu lưu trên Vercel sẽ bị reset. Vào Vercel → Storage
              → Create Database → Neon (Miễn phí) → Connect to Project → Redeploy.
            </div>
          )}

          {storageMode.usingDefaultPassword && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
              <span className="inline-flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Bạn đang chưa đặt mật khẩu riêng. Hãy đổi mật khẩu ngay để bảo vệ trang quản trị.
                </span>
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('manage')}
                className="rounded-lg bg-amber-700 hover:bg-amber-800 text-white px-3 py-1 text-[11px] font-semibold"
              >
                Đổi mật khẩu
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <p className="text-xs text-stone-500">Ngày cưới</p>
                  <p className="text-lg font-bold text-stone-900 mt-1">
                    {config.weddingDate.split('-').reverse().join('/')}
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Lúc {config.weddingTime}</p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <p className="text-xs text-stone-500">Khách xác nhận (RSVP)</p>
                  <p className="text-lg font-bold text-emerald-700 mt-1">{attendingGuests} khách</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">{rsvps.length} phản hồi</p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <p className="text-xs text-stone-500">Album ảnh</p>
                  <p className="text-lg font-bold text-[#b38b59] mt-1">{config.gallery.length} ảnh</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {config.events.length} sự kiện
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <p className="text-xs text-stone-500">Bảo mật Admin</p>
                  <p className="text-sm font-bold mt-1.5 flex items-center gap-1.5">
                    {storageMode.usingDefaultPassword ? (
                      <>
                        <ShieldAlert className="w-4 h-4 text-amber-600" />
                        <span className="text-amber-700">Nên đổi MK</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Đã bảo vệ</span>
                      </>
                    )}
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {guests.length} link khách mời
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                <h2 className="text-base font-semibold text-stone-900">Truy cập nhanh</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('appearance')}
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors"
                  >
                    <Palette className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Giao diện &amp; Nhạc</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Đổi màu, rèm mở, auto-scroll, nhạc
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('media')}
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors"
                  >
                    <ImageIcon className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Sự kiện &amp; Album</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Tải nhiều ảnh, đổi thứ tự, bản đồ
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('guests')}
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors"
                  >
                    <Gift className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Mừng cưới &amp; Khách mời</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      VietQR ngân hàng &amp; tạo link gửi Zalo
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'invitations' && (
            <InvitationsManagerTab
              invitations={invitations}
              activeId={activeId}
              statsByInvitation={statsByInvitation}
              origin={origin}
              onSelect={(id) => {
                void handleSelectInvitation(id);
                setActiveTab('appearance');
              }}
              onCreated={(created) => {
                const nextList = [created, ...invitations];
                setInvitations(nextList);
                void handleSelectInvitation(created.id, nextList);
                void refreshStats();
              }}
              onUpdated={(updated) => {
                setInvitations((prev) =>
                  prev.map((i) =>
                    i.id === updated.id
                      ? updated
                      : updated.isDefault
                        ? { ...i, isDefault: false }
                        : i
                  )
                );
                void refreshStats();
              }}
              onDeleted={(deletedId) => {
                const remaining = invitations.filter((i) => i.id !== deletedId);
                setInvitations(remaining);
                if (activeId === deletedId && remaining[0]) {
                  void handleSelectInvitation(remaining[0].id, remaining);
                }
                void refreshStats();
              }}
              onNotify={showToast}
            />
          )}

          {activeTab === 'appearance' && (
            <ThemeMusicTab config={config} onChange={setConfig} />
          )}

          {activeTab === 'content' && (
            <div className="space-y-5">
              {/* Invitation URL & Publish Status */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-stone-900">
                    Đường dẫn &amp; Trạng thái thiệp
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invMeta.isPublished}
                      onChange={(e) =>
                        setInvMeta({ ...invMeta, isPublished: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#b38b59]"
                    />
                    <span>Công khai cho khách xem</span>
                  </label>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Tên thiệp quản lý
                    </label>
                    <input
                      type="text"
                      value={invMeta.title}
                      onChange={(e) => setInvMeta({ ...invMeta, title: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Đường dẫn riêng (/s/slug)
                    </label>
                    <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50 overflow-hidden">
                      <span className="px-2.5 text-xs text-stone-500 border-r border-stone-200">
                        /s/
                      </span>
                      <input
                        type="text"
                        value={invMeta.slug}
                        onChange={(e) => setInvMeta({ ...invMeta, slug: e.target.value })}
                        className="flex-1 bg-white px-2.5 py-2 text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero & Dates */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                <h3 className="text-base font-semibold text-stone-900">Ảnh bìa &amp; Ngày cưới</h3>
                <MediaUploader
                  label="Ảnh bìa Hero (tỷ lệ dọc đẹp nhất)"
                  value={config.hero.image}
                  onChange={(image) => setConfig({ ...config, hero: { ...config.hero, image } })}
                />
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Ngày cưới</label>
                    <input
                      type="date"
                      value={config.weddingDate}
                      onChange={(e) => setConfig({ ...config, weddingDate: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Giờ tiệc chính
                    </label>
                    <input
                      type="text"
                      value={config.weddingTime}
                      onChange={(e) => setConfig({ ...config, weddingTime: e.target.value })}
                      placeholder="17:00"
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Chữ dấu sáp / Rèm
                    </label>
                    <input
                      type="text"
                      value={config.couple.monogram}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          couple: { ...config.couple, monogram: e.target.value },
                        })
                      }
                      placeholder="TP"
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Ngày âm lịch
                    </label>
                    <input
                      type="text"
                      value={config.lunarDate}
                      onChange={(e) => setConfig({ ...config, lunarDate: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Dòng phụ bìa thiệp
                    </label>
                    <input
                      type="text"
                      value={config.hero.subtitle}
                      onChange={(e) =>
                        setConfig({ ...config, hero: { ...config.hero, subtitle: e.target.value } })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Câu trích dẫn tình yêu
                  </label>
                  <textarea
                    rows={2}
                    value={config.hero.quote}
                    onChange={(e) =>
                      setConfig({ ...config, hero: { ...config.hero, quote: e.target.value } })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
              </div>

              {/* Couple toggle & cards */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-stone-900">
                    Thông tin Cô dâu, Chú rể &amp; Hai họ
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.sections.couple}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          sections: { ...config.sections, couple: e.target.checked },
                        })
                      }
                      className="h-4 w-4 accent-[#b38b59]"
                    />
                    <span>Hiển thị</span>
                  </label>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/50 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#b38b59]">
                      Chú rể &amp; Nhà trai
                    </h4>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Tên gọi tắt chú rể *
                      </label>
                      <input
                        type="text"
                        value={config.couple.groomName}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, groomName: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Họ và tên đầy đủ
                      </label>
                      <input
                        type="text"
                        value={config.couple.groomFullName}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, groomFullName: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Lời nhắn / Giới thiệu ngắn
                      </label>
                      <textarea
                        rows={2}
                        value={config.couple.groomBio}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, groomBio: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <MediaUploader
                      label="Ảnh chú rể"
                      value={config.couple.groomImage}
                      onChange={(groomImage) =>
                        setConfig({ ...config, couple: { ...config.couple, groomImage } })
                      }
                    />
                    <div className="pt-2 border-t border-stone-200 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Họ tên Bố (Nhà trai)
                        </label>
                        <input
                          type="text"
                          value={config.families.groomFather}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, groomFather: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Họ tên Mẹ (Nhà trai)
                        </label>
                        <input
                          type="text"
                          value={config.families.groomMother}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, groomMother: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Địa chỉ Nhà trai
                        </label>
                        <input
                          type="text"
                          value={config.families.groomAddress}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, groomAddress: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/50 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#b38b59]">
                      Cô dâu &amp; Nhà gái
                    </h4>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Tên gọi tắt cô dâu *
                      </label>
                      <input
                        type="text"
                        value={config.couple.brideName}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, brideName: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Họ và tên đầy đủ
                      </label>
                      <input
                        type="text"
                        value={config.couple.brideFullName}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, brideFullName: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Lời nhắn / Giới thiệu ngắn
                      </label>
                      <textarea
                        rows={2}
                        value={config.couple.brideBio}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            couple: { ...config.couple, brideBio: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                      />
                    </div>
                    <MediaUploader
                      label="Ảnh cô dâu"
                      value={config.couple.brideImage}
                      onChange={(brideImage) =>
                        setConfig({ ...config, couple: { ...config.couple, brideImage } })
                      }
                    />
                    <div className="pt-2 border-t border-stone-200 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Họ tên Bố (Nhà gái)
                        </label>
                        <input
                          type="text"
                          value={config.families.brideFather}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, brideFather: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Họ tên Mẹ (Nhà gái)
                        </label>
                        <input
                          type="text"
                          value={config.families.brideMother}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, brideMother: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Địa chỉ Nhà gái
                        </label>
                        <input
                          type="text"
                          value={config.families.brideAddress}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              families: { ...config.families, brideAddress: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer thank you */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                <h3 className="text-base font-semibold text-stone-900">Lời cảm ơn cuối thiệp</h3>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tiêu đề</label>
                  <input
                    type="text"
                    value={config.footer.thankYouTitle}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        footer: { ...config.footer, thankYouTitle: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nội dung</label>
                  <textarea
                    rows={2}
                    value={config.footer.thankYouMessage}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        footer: { ...config.footer, thankYouMessage: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
                <MediaUploader
                  label="Ảnh kết thiệp cuối trang (tùy chọn)"
                  value={config.footer.closingImage || ''}
                  onChange={(closingImage) =>
                    setConfig({
                      ...config,
                      footer: { ...config.footer, closingImage },
                    })
                  }
                />
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <MediaEventsPanel config={config} onChange={setConfig} onNotify={showToast} />
          )}

          {activeTab === 'guests' && (
            <div className="space-y-6">
              <GiftQrTab config={config} onChange={setConfig} />
              <GuestLinksTab
                invitationId={activeId}
                invitationSlug={activeInvitation?.slug || ''}
                isDefault={Boolean(activeInvitation?.isDefault)}
                guests={guests}
                coupleTitle={coupleTitle}
                weddingDate={config.weddingDate}
                onGuestsChange={(next) => {
                  setGuests(next);
                  void refreshStats();
                }}
                origin={origin}
              />
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-6">
              {/* RSVP */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-stone-900">
                      Xác nhận tham dự (RSVP)
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Quản lý khách tham dự và xuất danh sách ra file CSV/Excel.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.sections.rsvp}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          sections: { ...config.sections, rsvp: e.target.checked },
                        })
                      }
                      className="h-4 w-4 accent-[#b38b59]"
                    />
                    <span>Hiện form RSVP trên thiệp</span>
                  </label>
                </div>
                <RsvpTab rsvps={rsvps} onRsvpsChange={setRsvps} />
              </div>

              {/* Wishes */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-stone-900">Sổ lưu bút lời chúc</h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Bật/tắt toàn bộ mục lời chúc hoặc ẩn/xóa từng lời chúc riêng lẻ.
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.sections.wishes}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            sections: { ...config.sections, wishes: e.target.checked },
                          })
                        }
                        className="h-4 w-4 accent-[#b38b59]"
                      />
                      <span>Hiện lời chúc</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.sections.wishTicker}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            sections: { ...config.sections, wishTicker: e.target.checked },
                          })
                        }
                        className="h-4 w-4 accent-[#b38b59]"
                      />
                      <span>Chạy nổi (Desktop)</span>
                    </label>
                  </div>
                </div>
                <WishesTab wishes={wishes} onWishesChange={setWishes} />
              </div>

              {/* Security: Change Admin Password */}
              <ChangePasswordCard
                onPasswordChanged={() =>
                  setStorageMode((prev) => ({ ...prev, usingDefaultPassword: false }))
                }
              />
            </div>
          )}
        </main>

        {/* Live Desktop Phone Preview */}
        {showPreview && (
          <aside className="hidden xl:block xl:sticky xl:top-22 xl:self-start">
            <LivePreviewPane config={config} />
          </aside>
        )}
      </div>

      {/* Mobile Preview Modal */}
      {mobilePreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMobilePreviewOpen(false)}
        >
          <div
            className="relative bg-[#f5f1ea] rounded-3xl p-4 pt-12 max-h-[95vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-700"
              aria-label="Đóng xem trước"
            >
              <X className="w-4 h-4" />
            </button>
            <LivePreviewPane config={config} />
          </div>
        </div>
      )}

      {/* Always-Visible Sticky Save Bar (across ALL tabs when dirty!) */}
      {isDirty && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-[#2b2420] text-white px-4 py-3 shadow-2xl flex items-center justify-between gap-3 border border-white/10">
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">Bạn có thay đổi chưa lưu</p>
            <p className="text-[10px] text-white/65 hidden sm:block">
              Nhấn Ctrl + S để lưu nhanh lên trang thiệp thật
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={handleDiscardChanges}
              className="inline-flex items-center gap-1 rounded-xl border border-white/25 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Hủy</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveConfig}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#b38b59] hover:bg-[#9c7647] px-4 py-1.5 text-xs font-semibold text-white shadow-sm disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl max-w-md ${
            toast.type === 'success' ? 'bg-emerald-700 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
