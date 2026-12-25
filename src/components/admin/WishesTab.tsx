'use client';

import { Eye, EyeOff, MessageSquareHeart, Trash2 } from 'lucide-react';
import type { WishEntry } from '@/types/wedding';

interface Props {
  wishes: WishEntry[];
  onWishesChange: (next: WishEntry[]) => void;
}

export function WishesTab({ wishes, onWishesChange }: Props) {
  const toggleVisibility = async (wish: WishEntry) => {
    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(wish.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVisible: !wish.isVisible }),
      });
      if (res.ok) {
        const updated = (await res.json()) as WishEntry;
        onWishesChange(wishes.map((w) => (w.id === updated.id ? updated : w)));
      }
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        onWishesChange(wishes.filter((w) => w.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const visibleCount = wishes.filter((w) => w.isVisible).length;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-stone-900">
            Quản lý lời chúc ({wishes.length})
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Đang hiển thị {visibleCount} lời chúc trên thiệp cưới.
          </p>
        </div>
      </div>

      {wishes.length === 0 ? (
        <div className="p-8 text-center text-xs text-stone-500">Chưa có lời chúc nào.</div>
      ) : (
        <div className="divide-y divide-stone-100">
          {wishes.map((w) => (
            <div
              key={w.id}
              className={`p-4 flex items-start justify-between gap-4 ${
                w.isVisible ? '' : 'bg-stone-50 opacity-70'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <MessageSquareHeart className="w-4 h-4 text-[#b38b59]" />
                  <span className="text-sm font-semibold text-stone-900">{w.name}</span>
                  <span className="text-[10px] font-medium bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                    {w.relation}
                  </span>
                  {!w.isVisible && (
                    <span className="text-[10px] font-medium bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Đang ẩn
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">{w.message}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleVisibility(w)}
                  title={w.isVisible ? 'Ẩn lời chúc' : 'Hiện lời chúc'}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 px-2.5 py-1.5 text-[11px] font-medium text-stone-700"
                >
                  {w.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{w.isVisible ? 'Ẩn' : 'Hiện'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(w.id)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                  aria-label="Xóa lời chúc"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
