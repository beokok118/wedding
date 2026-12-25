'use client';

import { useState } from 'react';
import { Check, Copy, Loader2, MessageCircle, Plus, Trash2 } from 'lucide-react';
import type { GuestLink } from '@/types/wedding';

interface Props {
  invitationId: string;
  invitationSlug: string;
  isDefault: boolean;
  guests: GuestLink[];
  coupleTitle: string;
  weddingDate: string;
  onGuestsChange: (next: GuestLink[]) => void;
  origin: string;
}

export function GuestLinksTab({
  invitationId,
  invitationSlug,
  isDefault,
  guests,
  coupleTitle,
  weddingDate,
  onGuestsChange,
  origin,
}: Props) {
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Khách mời');
  const [bulkText, setBulkText] = useState('');
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [error, setError] = useState('');

  const buildUrl = (guestName: string) => {
    const base = origin || 'https://ten-mien-cua-ban.vercel.app';
    const path = isDefault ? '/' : `/s/${invitationSlug}`;
    return `${base}${path}?to=${encodeURIComponent(guestName)}`;
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // ignore
    }
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/guests?invitationId=${encodeURIComponent(invitationId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), group: group.trim() || 'Khách mời' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể thêm khách mời');
        return;
      }
      onGuestsChange([data as GuestLink, ...guests]);
      setName('');
    } catch {
      setError('Lỗi kết nối mạng');
    } finally {
      setSaving(false);
    }
  };

  const handleAddBulk = async () => {
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    setSaving(true);
    setError('');
    try {
      const payload = lines.map((line) => ({
        name: line,
        group: group.trim() || 'Khách mời',
      }));
      const res = await fetch(`/api/guests?invitationId=${encodeURIComponent(invitationId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể thêm danh sách khách mời');
        return;
      }
      const added = Array.isArray(data) ? (data as GuestLink[]) : [data as GuestLink];
      onGuestsChange([...added, ...guests]);
      setBulkText('');
    } catch {
      setError('Lỗi kết nối mạng');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/guests/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        onGuestsChange(guests.filter((g) => g.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const formattedDate = weddingDate.split('-').reverse().join('/');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Tạo link thiệp cá nhân hóa
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Mỗi link tự động hiển thị tên khách trên phong bì, tiêu đề Zalo &amp; form RSVP.
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-stone-100 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`rounded-md px-3 py-1.5 ${
                mode === 'single' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Từng khách
            </button>
            <button
              type="button"
              onClick={() => setMode('bulk')}
              className={`rounded-md px-3 py-1.5 ${
                mode === 'bulk' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Nhập hàng loạt
            </button>
          </div>
        </div>

        {mode === 'single' ? (
          <form onSubmit={handleAddSingle} className="grid sm:grid-cols-[1fr_180px_auto] gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Anh Minh Hoàng & Gia đình"
              className="rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
            <input
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="Nhóm (Bạn chú rể...)"
              className="rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Tạo link</span>
            </button>
          </form>
        ) : (
          <div className="space-y-2.5">
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Mỗi dòng một tên khách mời:\nAnh Tuấn & Chị Mai\nBạn Hoàng Nam\nGia đình Bác Hùng'}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="Nhóm khách mời"
                className="rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
              />
              <button
                type="button"
                disabled={saving}
                onClick={handleAddBulk}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-4 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Tạo hàng loạt</span>
              </button>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>

      {/* Guest table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-stone-900">
            Danh sách khách mời ({guests.length})
          </h4>
        </div>

        {guests.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-500">
            Chưa có khách mời nào. Hãy tạo link ở phía trên.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {guests.map((g) => {
              const url = buildUrl(g.name);
              const zaloMsg = `Trân trọng kính mời ${g.name} đến tham dự lễ cưới của ${coupleTitle} vào ngày ${formattedDate}. Xem thiệp cưới điện tử tại đây: ${url}`;
              return (
                <div
                  key={g.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-stone-900">{g.name}</span>
                      <span className="text-[10px] font-medium bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                        {g.group}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">{url}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(url, `url-${g.id}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 px-2.5 py-1.5 text-[11px] font-medium text-stone-700"
                    >
                      {copiedKey === `url-${g.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === `url-${g.id}` ? 'Đã copy' : 'Copy link'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(zaloMsg, `msg-${g.id}`)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#f5ecde] hover:bg-[#ecdec7] px-2.5 py-1.5 text-[11px] font-medium text-[#8c693c]"
                    >
                      {copiedKey === `msg-${g.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === `msg-${g.id}` ? 'Đã copy' : 'Copy tin nhắn'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(g.id)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                      aria-label="Xóa khách mời"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
