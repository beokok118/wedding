'use client';

import { useMemo, useState } from 'react';
import { Download, Search, Trash2, Users } from 'lucide-react';
import type { RsvpEntry } from '@/types/wedding';

interface Props {
  rsvps: RsvpEntry[];
  onRsvpsChange: (next: RsvpEntry[]) => void;
}

const SIDE_LABELS: Record<string, string> = {
  groom: 'Nhà trai',
  bride: 'Nhà gái',
  both: 'Cả hai bên',
};

export function RsvpTab({ rsvps, onRsvpsChange }: Props) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [sideFilter, setSideFilter] = useState<'all' | 'groom' | 'bride' | 'both'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (statusFilter === 'yes' && !r.attending) return false;
      if (statusFilter === 'no' && r.attending) return false;
      if (sideFilter !== 'all' && r.side !== sideFilter) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.phone.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rsvps, search, statusFilter, sideFilter]);

  const attendingCount = rsvps.filter((r) => r.attending).length;
  const totalGuests = rsvps.reduce((sum, r) => sum + (r.attending ? r.guestCount : 0), 0);

  const exportCsv = () => {
    const headers = ['Tên khách', 'SĐT', 'Tham dự', 'Số lượng', 'Phía', 'Ghi chú', 'Thời gian'];
    const escape = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = rsvps.map((r) => [
      escape(r.name),
      escape(r.phone),
      escape(r.attending ? 'Có' : 'Không'),
      escape(r.attending ? r.guestCount : 0),
      escape(SIDE_LABELS[r.side] || r.side),
      escape(r.message),
      escape(new Date(r.createdAt).toLocaleString('vi-VN')),
    ]);
    // UTF-8 BOM for proper Vietnamese rendering in Excel
    const csv = `\uFEFF${[headers.map(escape).join(','), ...rows.map((r) => r.join(','))].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh-sach-rsvp-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/rsvp/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        onRsvpsChange(rsvps.filter((r) => r.id !== id));
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-[11px] font-medium text-stone-500">Tổng phản hồi</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{rsvps.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-[11px] font-medium text-stone-500">Xác nhận tham dự</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{attendingCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-[11px] font-medium text-stone-500">Tổng số khách</p>
          <p className="text-2xl font-bold text-[#b38b59] mt-1 flex items-center gap-1.5">
            <Users className="w-5 h-5" />
            <span>{totalGuests}</span>
          </p>
        </div>
      </div>

      {/* Filters & Export */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc SĐT..."
            className="w-full rounded-lg border border-stone-200 pl-8 pr-3 py-2 text-xs outline-none focus:border-[#b38b59]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'yes' | 'no')}
          className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="yes">Sẽ tham dự</option>
          <option value="no">Không tham dự</option>
        </select>
        <select
          value={sideFilter}
          onChange={(e) => setSideFilter(e.target.value as 'all' | 'groom' | 'bride' | 'both')}
          className="rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
        >
          <option value="all">Tất cả hai bên</option>
          <option value="groom">Nhà trai</option>
          <option value="bride">Nhà gái</option>
          <option value="both">Cả hai bên</option>
        </select>
        <button
          type="button"
          onClick={exportCsv}
          disabled={rsvps.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2b2420] hover:bg-stone-800 text-white px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Xuất CSV</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-500">
            Chưa có phản hồi RSVP phù hợp.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Khách mời</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-center">SL</th>
                <th className="px-4 py-3">Phía</th>
                <th className="px-4 py-3">Ghi chú</th>
                <th className="px-4 py-3 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">{r.name}</p>
                    {r.phone && <p className="text-[11px] text-stone-500">{r.phone}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        r.attending
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-stone-100 text-stone-600 border border-stone-200'
                      }`}
                    >
                      {r.attending ? 'Tham dự' : 'Bận'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-stone-800">
                    {r.attending ? r.guestCount : 0}
                  </td>
                  <td className="px-4 py-3 text-stone-600">{SIDE_LABELS[r.side] || r.side}</td>
                  <td className="px-4 py-3 text-stone-600 max-w-[200px] truncate">{r.message || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                      aria-label="Xóa RSVP"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
