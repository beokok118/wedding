'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Loader2, MessageSquareHeart, Send } from 'lucide-react';
import type { WishEntry } from '@/types/wedding';
import { SectionHeading } from './OrnamentDivider';

interface WishesSectionProps {
  invitationId?: string;
  wishes: WishEntry[];
  guestName: string;
  onWishAdded: (wish: WishEntry) => void;
}

export function WishesSection({ invitationId, wishes, guestName, onWishAdded }: WishesSectionProps) {
  const [name, setName] = useState(guestName);
  const [relation, setRelation] = useState('Bạn bè');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim() || !message.trim()) {
      setError('Vui lòng nhập tên và lời chúc của bạn.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId,
          name: name.trim(),
          relation: relation.trim() || 'Bạn bè',
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể gửi lời chúc.');
        return;
      }
      onWishAdded(data as WishEntry);
      setMessage('');
      setSuccessMsg('Cảm ơn bạn đã gửi lời chúc ngọt ngào!');
    } catch {
      setError('Lỗi kết nối mạng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="wishes" className="px-6 py-16 wedding-paper">
      <SectionHeading
        eyebrow="Sổ Lưu Bút"
        title="Gửi Lời Chúc Phúc"
        subtitle="Mỗi lời chúc của bạn là món quà tinh thần tuyệt vời dành cho cô dâu và chú rể."
      />

      {/* Form */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl border p-5 shadow-sm space-y-3.5 mb-7"
        style={{
          backgroundColor: 'var(--w-surface)',
          borderColor: 'var(--w-border)',
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên của bạn *"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--w-bg)',
              borderColor: 'var(--w-border)',
              color: 'var(--w-ink)',
            }}
          />
          <input
            type="text"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder="Quan hệ (Bạn bè...)"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--w-bg)',
              borderColor: 'var(--w-border)',
              color: 'var(--w-ink)',
            }}
          />
        </div>

        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Nhập lời chúc dành cho cô dâu & chú rể..."
          className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
          style={{
            backgroundColor: 'var(--w-bg)',
            borderColor: 'var(--w-border)',
            color: 'var(--w-ink)',
          }}
        />

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}
        {successMsg && (
          <p
            className="text-xs rounded-xl px-3 py-2 font-medium flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--w-accent-soft)',
              color: 'var(--w-accent-dark)',
            }}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>{successMsg}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-95 disabled:opacity-60"
          style={{
            backgroundColor: 'var(--w-accent)',
            color: 'var(--w-on-accent)',
          }}
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span>{submitting ? 'Đang gửi...' : 'Gửi lời chúc'}</span>
        </button>
      </motion.form>

      {/* Wish Wall */}
      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {wishes.length === 0 ? (
          <div
            className="text-center py-8 text-sm rounded-2xl border border-dashed"
            style={{ borderColor: 'var(--w-border)', color: 'var(--w-muted)' }}
          >
            Hãy là người đầu tiên gửi lời chúc đến đôi uyên ương!
          </div>
        ) : (
          wishes.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl border p-4 shadow-sm"
              style={{
                backgroundColor: 'var(--w-surface)',
                borderColor: 'var(--w-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquareHeart
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--w-accent)' }}
                  />
                  <span className="font-semibold text-sm truncate" style={{ color: 'var(--w-ink)' }}>
                    {w.name}
                  </span>
                </div>
                {w.relation && (
                  <span
                    className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: 'var(--w-accent-soft)',
                      color: 'var(--w-accent-dark)',
                    }}
                  >
                    {w.relation}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--w-muted)' }}>
                {w.message}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
