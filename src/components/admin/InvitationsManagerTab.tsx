'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Home,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AmbientEffect,
  InvitationRecord,
  InvitationStats,
  OpeningStyle,
  ThemeId,
} from '@/types/wedding';
import { slugifyText } from '@/lib/default-data';

interface Props {
  invitations: InvitationRecord[];
  activeId: string;
  statsByInvitation: Record<string, InvitationStats>;
  origin: string;
  onSelect: (id: string) => void;
  onCreated: (inv: InvitationRecord) => void;
  onUpdated: (inv: InvitationRecord) => void;
  onDeleted: (id: string) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function InvitationsManagerTab({
  invitations,
  activeId,
  statsByInvitation,
  origin,
  onSelect,
  onCreated,
  onUpdated,
  onDeleted,
  onNotify,
}: Props) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [theme, setTheme] = useState<ThemeId>('pastel');
  const [openingStyle, setOpeningStyle] = useState<OpeningStyle>('curtain');
  const [ambientEffect, setAmbientEffect] = useState<AmbientEffect>('sakura');
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('error', 'Vui lòng nhập tên thiệp cưới (VD: Minh Quân & Thảo Nhi).');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim() || slugifyText(title),
          theme,
          openingStyle,
          ambientEffect,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data?.error || 'Không thể tạo thiệp mới.');
        return;
      }
      onCreated(data as InvitationRecord);
      setTitle('');
      setSlug('');
      onNotify('success', `Đã tạo thiệp mới "/s/${(data as InvitationRecord).slug}"!`);
    } catch {
      onNotify('error', 'Lỗi kết nối mạng khi tạo thiệp.');
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (inv: InvitationRecord) => {
    setBusyId(inv.id);
    try {
      const newTitle = `${inv.title} (Bản sao)`;
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          slug: `${inv.slug}-copy`,
          cloneFromId: inv.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data?.error || 'Không thể nhân bản thiệp.');
        return;
      }
      onCreated(data as InvitationRecord);
      onNotify('success', `Đã nhân bản thành "/s/${(data as InvitationRecord).slug}"!`);
    } catch {
      onNotify('error', 'Lỗi kết nối mạng.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetDefault = async (inv: InvitationRecord) => {
    setBusyId(inv.id);
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(inv.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data?.error || 'Không thể đặt làm trang chủ.');
        return;
      }
      onUpdated(data as InvitationRecord);
      onNotify('success', `Đã đặt "${inv.title}" làm thiệp trang chủ (/).`);
    } catch {
      onNotify('error', 'Lỗi kết nối mạng.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inv: InvitationRecord) => {
    if (invitations.length <= 1) {
      onNotify('error', 'Cần giữ lại ít nhất 1 thiệp cưới trong hệ thống.');
      return;
    }
    if (
      !window.confirm(
        `Xóa vĩnh viễn thiệp "${inv.title}" cùng toàn bộ RSVP, lời chúc và link khách của thiệp này?`
      )
    ) {
      return;
    }
    setBusyId(inv.id);
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(inv.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data?.error || 'Không thể xóa thiệp.');
        return;
      }
      onDeleted(inv.id);
      onNotify('success', `Đã xóa thiệp "${inv.title}".`);
    } catch {
      onNotify('error', 'Lỗi kết nối mạng.');
    } finally {
      setBusyId(null);
    }
  };

  const copyLink = async (inv: InvitationRecord) => {
    const base = origin || '';
    const url = `${base}/s/${inv.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(inv.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Create New Invitation Card */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4"
      >
        <div>
          <h3 className="text-base font-semibold text-stone-900">Tạo thiệp cưới mới</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Mỗi thiệp có đường dẫn riêng <code>/s/ten-thiep</code>, dữ liệu RSVP, lời chúc và link
            khách mời tách biệt hoàn toàn.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">
              Tên thiệp / Tên cặp đôi *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSlug(slugifyText(e.target.value));
              }}
              placeholder="VD: Minh Quân & Thảo Nhi"
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">
              Đường dẫn riêng (slug)
            </label>
            <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50 overflow-hidden">
              <span className="px-2.5 text-[11px] text-stone-500 border-r border-stone-200">
                /s/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="minh-quan-thao-nhi"
                className="flex-1 bg-white px-2.5 py-2 text-xs outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">Chủ đề màu</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemeId)}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
            >
              <option value="pastel">Hồng Pastel</option>
              <option value="editorial">Trắng Kem Editorial</option>
              <option value="traditional">Đỏ Rượu Truyền Thống</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">Màn mở đầu</label>
            <select
              value={openingStyle}
              onChange={(e) => setOpeningStyle(e.target.value as OpeningStyle)}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
            >
              <option value="curtain">Rèm mở sân khấu</option>
              <option value="envelope">Phong bì dấu sáp</option>
              <option value="editorial">Bìa tạp chí</option>
              <option value="none">Vào thẳng thiệp</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">Hiệu ứng rơi</label>
            <select
              value={ambientEffect}
              onChange={(e) => setAmbientEffect(e.target.value as AmbientEffect)}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
            >
              <option value="sakura">Hoa anh đào rơi</option>
              <option value="rose-petals">Cánh hoa hồng</option>
              <option value="snow">Tuyết trắng mùa đông</option>
              <option value="hearts">Trái tim bay</option>
              <option value="gold-glitter">Kim tuyến &amp; sao vàng</option>
              <option value="confetti">Pháo giấy tiệc cưới</option>
              <option value="butterflies">Bướm ánh sáng</option>
              <option value="none">Tắt hiệu ứng</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-4 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{creating ? 'Đang tạo...' : 'Tạo thiệp mới'}</span>
        </button>
      </form>

      {/* Existing Invitations Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-stone-800">
          Danh sách thiệp cưới ({invitations.length})
        </h3>
        <div className="grid md:grid-cols-2 gap-3.5">
          {invitations.map((inv) => {
            const isActive = inv.id === activeId;
            const stats = statsByInvitation[inv.id] ?? {
              rsvpCount: 0,
              attendingGuests: 0,
              wishCount: 0,
              guestLinkCount: 0,
            };
            const isBusy = busyId === inv.id;

            return (
              <div
                key={inv.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col gap-3 transition-all ${
                  isActive ? 'border-[#b38b59] ring-2 ring-[#b38b59]/20' : 'border-stone-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="h-16 w-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                    {inv.config.hero.image && (
                      <img
                        src={inv.config.hero.image}
                        alt={inv.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="text-sm font-semibold text-stone-900 truncate">{inv.title}</h4>
                      {inv.isDefault && (
                        <span className="text-[10px] font-semibold bg-[#f5ecde] text-[#8c693c] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Home className="w-2.5 h-2.5" /> Trang chủ /
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          inv.isPublished
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {inv.isPublished ? 'Công khai' : 'Nháp'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">/s/{inv.slug}</p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      RSVP: <strong className="text-stone-700">{stats.rsvpCount}</strong> · Khách:{' '}
                      <strong className="text-stone-700">{stats.attendingGuests}</strong> · Link:{' '}
                      <strong className="text-stone-700">{stats.guestLinkCount}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => onSelect(inv.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-[#2b2420] text-white'
                        : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                    }`}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isActive ? 'Đang chỉnh sửa' : 'Chỉnh sửa'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyLink(inv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                  >
                    {copiedId === inv.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === inv.id ? 'Đã copy' : 'Copy link'}</span>
                  </button>
                  <a
                    href={`/s/${inv.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Xem</span>
                  </a>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDuplicate(inv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                  >
                    <span>Nhân bản</span>
                  </button>
                  {!inv.isDefault && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetDefault(inv)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                    >
                      <span>Đặt làm /</span>
                    </button>
                  )}
                  {invitations.length > 1 && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(inv)}
                      className="ml-auto p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-50"
                      aria-label="Xóa thiệp"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
