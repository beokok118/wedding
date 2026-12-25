'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarHeart,
  CheckCircle2,
  Database,
  ExternalLink,
  Gift,
  Heart,
  ImageIcon,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  MessageSquareHeart,
  Palette,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  EventItem,
  GalleryItem,
  GuestLink,
  LoveStoryItem,
  RsvpEntry,
  StorageModeInfo,
  WeddingConfig,
  WishEntry,
} from '@/types/wedding';
import { GiftQrTab } from './GiftQrTab';
import { GuestLinksTab } from './GuestLinksTab';
import { MediaUploader } from './MediaUploader';
import { RsvpTab } from './RsvpTab';
import { ThemeMusicTab } from './ThemeMusicTab';
import { WishesTab } from './WishesTab';

type TabId =
  | 'overview'
  | 'theme'
  | 'couple'
  | 'events'
  | 'story'
  | 'gallery'
  | 'gifts'
  | 'guests'
  | 'rsvps'
  | 'wishes';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'theme', label: 'Giao diện & Nhạc', icon: Palette },
  { id: 'couple', label: 'Cặp đôi & Hai họ', icon: Heart },
  { id: 'events', label: 'Sự kiện', icon: CalendarHeart },
  { id: 'story', label: 'Chuyện tình yêu', icon: Sparkles },
  { id: 'gallery', label: 'Album ảnh', icon: ImageIcon },
  { id: 'gifts', label: 'Mừng cưới QR', icon: Gift },
  { id: 'guests', label: 'Link khách mời', icon: Link2 },
  { id: 'rsvps', label: 'Danh sách RSVP', icon: Users },
  { id: 'wishes', label: 'Lời chúc', icon: MessageSquareHeart },
];

interface AdminDashboardProps {
  initialConfig: WeddingConfig;
  initialRsvps: RsvpEntry[];
  initialWishes: WishEntry[];
  initialGuests: GuestLink[];
  storageMode: StorageModeInfo;
}

const CONFIG_TABS: TabId[] = ['theme', 'couple', 'events', 'story', 'gallery', 'gifts'];

export function AdminDashboard({
  initialConfig,
  initialRsvps,
  initialWishes,
  initialGuests,
  storageMode,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [config, setConfig] = useState<WeddingConfig>(initialConfig);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(JSON.stringify(initialConfig));
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(initialRsvps);
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes);
  const [guests, setGuests] = useState<GuestLink[]>(initialGuests);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const isDirty = JSON.stringify(config) !== savedSnapshot;

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data?.error || 'Không thể lưu cấu hình.');
        return;
      }
      setConfig(data as WeddingConfig);
      setSavedSnapshot(JSON.stringify(data));
      const storageHeader = res.headers.get('x-storage-mode');
      if (storageHeader === 'ephemeral') {
        showToast(
          'error',
          'Lưu tạm thất bại đồng bộ trên Vercel vì chưa kết nối Neon Postgres (DATABASE_URL). Hãy gắn Neon trong Vercel Storage rồi Redeploy!'
        );
      } else {
        showToast('success', 'Đã lưu thay đổi! Trang thiệp đã cập nhật.');
      }
      router.refresh();
    } catch {
      showToast('error', 'Lỗi kết nối khi lưu cấu hình.');
    } finally {
      setSaving(false);
    }
  };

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
            <h1 className="font-serif text-xl font-semibold text-stone-900 truncate">
              Admin — {coupleTitle}
            </h1>
            <div className="flex items-center gap-2 text-[10px] text-stone-500">
              <span className="inline-flex items-center gap-1">
                <Database className="w-3 h-3" />
                {storageMode.db === 'neon'
                  ? 'Neon Postgres'
                  : storageMode.db === 'ephemeral'
                    ? 'Tạm thời (nên gắn Neon)'
                    : 'Local JSON'}
              </span>
              <span>•</span>
              <span>{storageMode.blob === 'vercel-blob' ? 'Vercel Blob' : 'Local Uploads'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {CONFIG_TABS.includes(activeTab) && (
            <button
              type="button"
              onClick={handleSaveConfig}
              disabled={saving || !isDirty}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition-all ${
                isDirty
                  ? 'bg-[#b38b59] hover:bg-[#9c7647] text-white'
                  : 'bg-stone-100 text-stone-400 cursor-not-allowed'
              }`}
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Đang lưu...' : isDirty ? 'Lưu thay đổi' : 'Đã lưu'}</span>
            </button>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Xem thiệp</span>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[230px_1fr] gap-6">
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
                  {item.id === 'rsvps' && rsvps.length > 0 && (
                    <span
                      className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {rsvps.length}
                    </span>
                  )}
                  {item.id === 'wishes' && wishes.length > 0 && (
                    <span
                      className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {wishes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <main className="min-w-0 space-y-6 pb-20">
          {storageMode.db === 'ephemeral' && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
              <strong>Cảnh báo Vercel:</strong> Bạn chưa kết nối database Neon Postgres (
              <code>DATABASE_URL</code>). Dữ liệu lưu trên Vercel sẽ bị reset khi server ngủ. Hãy
              vào Vercel → Storage → Add Neon Postgres (Miễn phí) để lưu bền vững vĩnh viễn.
            </div>
          )}

          {storageMode.usingDefaultPassword && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900">
              Bạn đang dùng mật khẩu mặc định <code>admin123</code>. Khi deploy thực tế, hãy đặt
              biến môi trường <code>ADMIN_PASSWORD</code> trong Vercel Project Settings.
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <p className="text-xs text-stone-500">Ngày cưới</p>
                  <p className="text-xl font-bold text-stone-900 mt-1">
                    {config.weddingDate.split('-').reverse().join('/')}
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Lúc {config.weddingTime}</p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <p className="text-xs text-stone-500">Khách xác nhận (RSVP)</p>
                  <p className="text-xl font-bold text-emerald-700 mt-1">{attendingGuests} khách</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">{rsvps.length} lượt phản hồi</p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <p className="text-xs text-stone-500">Lời chúc sổ lưu bút</p>
                  <p className="text-xl font-bold text-[#b38b59] mt-1">{wishes.length}</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {wishes.filter((w) => w.isVisible).length} đang hiển thị
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-5">
                  <p className="text-xs text-stone-500">Link khách cá nhân hóa</p>
                  <p className="text-xl font-bold text-stone-900 mt-1">{guests.length}</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Đã tạo sẵn</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
                <h2 className="text-base font-semibold text-stone-900">Bắt đầu nhanh</h2>
                <div className="grid sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('theme')}
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors"
                  >
                    <Palette className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Đổi theme &amp; nhạc</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      3 bộ màu + 3 kiểu mở thiệp
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('guests')}
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors"
                  >
                    <Link2 className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Tạo link gửi Zalo</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Cá nhân hóa tên từng khách mời
                    </p>
                  </button>
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-stone-200 p-4 text-left hover:border-[#b38b59] transition-colors block"
                  >
                    <ExternalLink className="w-5 h-5 text-[#b38b59] mb-2" />
                    <p className="text-sm font-semibold">Xem trước thiệp</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Mở trang thiệp ở tab mới
                    </p>
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'theme' && <ThemeMusicTab config={config} onChange={setConfig} />}

          {activeTab === 'couple' && (
            <div className="space-y-6">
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
                    <label className="block text-xs font-medium text-stone-700 mb-1">Ngày cưới (YYYY-MM-DD)</label>
                    <input
                      type="date"
                      value={config.weddingDate}
                      onChange={(e) => setConfig({ ...config, weddingDate: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Giờ tiệc chính</label>
                    <input
                      type="text"
                      value={config.weddingTime}
                      onChange={(e) => setConfig({ ...config, weddingTime: e.target.value })}
                      placeholder="11:00"
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Chữ viết tắt dấu sáp</label>
                    <input
                      type="text"
                      value={config.couple.monogram}
                      onChange={(e) =>
                        setConfig({ ...config, couple: { ...config.couple, monogram: e.target.value } })
                      }
                      placeholder="Q & N"
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Ngày âm lịch</label>
                    <input
                      type="text"
                      value={config.lunarDate}
                      onChange={(e) => setConfig({ ...config, lunarDate: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Dòng phụ bìa thiệp</label>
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
                  <label className="block text-xs font-medium text-stone-700 mb-1">Câu trích dẫn tình yêu</label>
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

              {/* Groom & Bride */}
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-stone-900">Thông tin Chú Rể</h3>
                  <input
                    type="text"
                    placeholder="Tên gọi tắt"
                    value={config.couple.groomName}
                    onChange={(e) =>
                      setConfig({ ...config, couple: { ...config.couple, groomName: e.target.value } })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Họ và tên đầy đủ"
                    value={config.couple.groomFullName}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        couple: { ...config.couple, groomFullName: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <textarea
                    rows={3}
                    placeholder="Giới thiệu ngắn"
                    value={config.couple.groomBio}
                    onChange={(e) =>
                      setConfig({ ...config, couple: { ...config.couple, groomBio: e.target.value } })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <MediaUploader
                    label="Ảnh chú rể"
                    value={config.couple.groomImage}
                    onChange={(groomImage) =>
                      setConfig({ ...config, couple: { ...config.couple, groomImage } })
                    }
                  />
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <p className="text-[11px] font-semibold text-stone-500 uppercase">Nhà trai</p>
                    <input
                      type="text"
                      placeholder="Tên bố"
                      value={config.families.groomFather}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, groomFather: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Tên mẹ"
                      value={config.families.groomMother}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, groomMother: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Địa chỉ nhà trai"
                      value={config.families.groomAddress}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, groomAddress: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-stone-900">Thông tin Cô Dâu</h3>
                  <input
                    type="text"
                    placeholder="Tên gọi tắt"
                    value={config.couple.brideName}
                    onChange={(e) =>
                      setConfig({ ...config, couple: { ...config.couple, brideName: e.target.value } })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Họ và tên đầy đủ"
                    value={config.couple.brideFullName}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        couple: { ...config.couple, brideFullName: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <textarea
                    rows={3}
                    placeholder="Giới thiệu ngắn"
                    value={config.couple.brideBio}
                    onChange={(e) =>
                      setConfig({ ...config, couple: { ...config.couple, brideBio: e.target.value } })
                    }
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <MediaUploader
                    label="Ảnh cô dâu"
                    value={config.couple.brideImage}
                    onChange={(brideImage) =>
                      setConfig({ ...config, couple: { ...config.couple, brideImage } })
                    }
                  />
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <p className="text-[11px] font-semibold text-stone-500 uppercase">Nhà gái</p>
                    <input
                      type="text"
                      placeholder="Tên bố"
                      value={config.families.brideFather}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, brideFather: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Tên mẹ"
                      value={config.families.brideMother}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, brideMother: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Địa chỉ nhà gái"
                      value={config.families.brideAddress}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          families: { ...config.families, brideAddress: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Footer thank you */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-stone-900">Lời cảm ơn cuối thiệp</h3>
                <input
                  type="text"
                  value={config.footer.thankYouTitle}
                  onChange={(e) =>
                    setConfig({ ...config, footer: { ...config.footer, thankYouTitle: e.target.value } })
                  }
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                />
                <textarea
                  rows={2}
                  value={config.footer.thankYouMessage}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      footer: { ...config.footer, thankYouMessage: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                />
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

          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-stone-900">Danh sách sự kiện</h3>
                <button
                  type="button"
                  onClick={() => {
                    const next: EventItem = {
                      id: `evt-${Date.now()}`,
                      title: 'Tiệc Cưới',
                      date: config.weddingDate,
                      time: '11:00',
                      venue: 'Tên nhà hàng / địa điểm',
                      address: 'Địa chỉ chi tiết',
                      mapUrl: '',
                      mapQuery: '',
                    };
                    setConfig({ ...config, events: [...config.events, next] });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm sự kiện</span>
                </button>
              </div>
              {config.events.map((evt, idx) => (
                <div key={evt.id} className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#b38b59]">Sự kiện #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          events: config.events.filter((e) => e.id !== evt.id),
                        })
                      }
                      className="text-stone-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Tên lễ (Lễ Thành Hôn...)"
                      value={evt.title}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, title: e.target.value };
                        setConfig({ ...config, events: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="date"
                      value={evt.date}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, date: e.target.value };
                        setConfig({ ...config, events: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Giờ (09:00)"
                      value={evt.time}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, time: e.target.value };
                        setConfig({ ...config, events: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Địa điểm / Nhà hàng"
                      value={evt.venue}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, venue: e.target.value };
                        setConfig({ ...config, events: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Địa chỉ chi tiết"
                      value={evt.address}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, address: e.target.value };
                        setConfig({ ...config, events: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Link Google Maps (tùy chọn — để trống sẽ tự tìm theo địa chỉ)"
                    value={evt.mapUrl}
                    onChange={(e) => {
                      const copy = [...config.events];
                      copy[idx] = { ...evt, mapUrl: e.target.value };
                      setConfig({ ...config, events: copy });
                    }}
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'story' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-stone-900">Câu chuyện tình yêu</h3>
                <button
                  type="button"
                  onClick={() => {
                    const next: LoveStoryItem = {
                      id: `story-${Date.now()}`,
                      date: 'Tháng 01, 2025',
                      title: 'Cột mốc mới',
                      description: 'Kỷ niệm đáng nhớ của hai đứa...',
                      image: '',
                    };
                    setConfig({ ...config, loveStory: [...config.loveStory, next] });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm cột mốc</span>
                </button>
              </div>
              {config.loveStory.map((item, idx) => (
                <div key={item.id} className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#b38b59]">Mốc #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          loveStory: config.loveStory.filter((s) => s.id !== item.id),
                        })
                      }
                      className="text-stone-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Thời gian (VD: Tháng 10, 2022)"
                      value={item.date}
                      onChange={(e) => {
                        const copy = [...config.loveStory];
                        copy[idx] = { ...item, date: e.target.value };
                        setConfig({ ...config, loveStory: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Tiêu đề"
                      value={item.title}
                      onChange={(e) => {
                        const copy = [...config.loveStory];
                        copy[idx] = { ...item, title: e.target.value };
                        setConfig({ ...config, loveStory: copy });
                      }}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Nội dung câu chuyện..."
                    value={item.description}
                    onChange={(e) => {
                      const copy = [...config.loveStory];
                      copy[idx] = { ...item, description: e.target.value };
                      setConfig({ ...config, loveStory: copy });
                    }}
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <MediaUploader
                    label="Ảnh kỷ niệm"
                    value={item.image}
                    onChange={(image) => {
                      const copy = [...config.loveStory];
                      copy[idx] = { ...item, image };
                      setConfig({ ...config, loveStory: copy });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-stone-900">
                  Album ảnh cưới ({config.gallery.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const next: GalleryItem = {
                      id: `gal-${Date.now()}`,
                      url: '',
                      caption: '',
                    };
                    setConfig({ ...config, gallery: [...config.gallery, next] });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm ảnh</span>
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {config.gallery.map((img, idx) => (
                  <div key={img.id} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-600">Ảnh #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig({
                            ...config,
                            gallery: config.gallery.filter((g) => g.id !== img.id),
                          })
                        }
                        className="text-stone-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <MediaUploader
                      label="URL hoặc tải ảnh lên"
                      value={img.url}
                      onChange={(url) => {
                        const copy = [...config.gallery];
                        copy[idx] = { ...img, url };
                        setConfig({ ...config, gallery: copy });
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Chú thích ảnh (tùy chọn)"
                      value={img.caption}
                      onChange={(e) => {
                        const copy = [...config.gallery];
                        copy[idx] = { ...img, caption: e.target.value };
                        setConfig({ ...config, gallery: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'gifts' && <GiftQrTab config={config} onChange={setConfig} />}

          {activeTab === 'guests' && (
            <GuestLinksTab
              guests={guests}
              coupleTitle={coupleTitle}
              weddingDate={config.weddingDate}
              onGuestsChange={setGuests}
              origin={origin}
            />
          )}

          {activeTab === 'rsvps' && <RsvpTab rsvps={rsvps} onRsvpsChange={setRsvps} />}

          {activeTab === 'wishes' && <WishesTab wishes={wishes} onWishesChange={setWishes} />}
        </main>
      </div>

      {/* Floating Save Button when dirty on mobile */}
      {isDirty && CONFIG_TABS.includes(activeTab) && (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#b38b59] hover:bg-[#9c7647] text-white px-5 py-3 text-xs font-semibold shadow-xl"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Lưu thay đổi</span>
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-xl ${
            toast.type === 'success'
              ? 'bg-emerald-700 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
