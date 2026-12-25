'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Heart, Loader2, Minus, Plus, Send, UserX } from 'lucide-react';
import type { RsvpSide } from '@/types/wedding';
import { SectionHeading } from './OrnamentDivider';

export function RsvpSection({
  invitationId,
  guestName,
}: {
  invitationId?: string;
  guestName: string;
}) {
  const [name, setName] = useState(guestName);
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [side, setSide] = useState<RsvpSide>('both');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Vui lòng nhập tên của bạn.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId,
          name: name.trim(),
          phone: phone.trim(),
          attending,
          guestCount: attending ? guestCount : 1,
          side,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể gửi xác nhận. Vui lòng thử lại.');
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Có lỗi kết nối mạng. Vui lòng thử lại sau.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="rsvp"
      className="px-6 py-16"
      style={{ backgroundColor: 'var(--w-soft)' }}
    >
      <SectionHeading
        eyebrow="RSVP"
        title="Xác Nhận Tham Dự"
        subtitle="Hãy cho chúng mình biết sự hiện diện của bạn để chuẩn bị đón tiếp chu đáo nhất nhé!"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl border p-6 shadow-sm"
        style={{
          backgroundColor: 'var(--w-surface)',
          borderColor: 'var(--w-border)',
        }}
      >
        {submitted ? (
          <div className="py-8 text-center">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--w-accent-soft)', color: 'var(--w-accent)' }}
            >
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-semibold" style={{ color: 'var(--w-ink)' }}>
              Cảm ơn {name}!
            </h3>
            <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--w-muted)' }}>
              {attending
                ? `Chúng mình đã ghi nhận bạn sẽ tham dự cùng ${guestCount} khách. Hẹn gặp bạn trong ngày vui!`
                : 'Rất tiếc vì bạn không thể sắp xếp thời gian. Cảm ơn bạn đã gửi lời chúc tới hai vợ chồng!'}
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-5 text-xs underline"
              style={{ color: 'var(--w-accent-dark)' }}
            >
              Cập nhật lại thông tin
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Attending toggle */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAttending(true)}
                className="flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: attending ? 'var(--w-accent)' : 'var(--w-bg)',
                  borderColor: attending ? 'var(--w-accent)' : 'var(--w-border)',
                  color: attending ? 'var(--w-on-accent)' : 'var(--w-muted)',
                }}
              >
                <Heart className="w-4 h-4" />
                <span>Sẽ tham dự</span>
              </button>
              <button
                type="button"
                onClick={() => setAttending(false)}
                className="flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: !attending ? 'var(--w-accent)' : 'var(--w-bg)',
                  borderColor: !attending ? 'var(--w-accent)' : 'var(--w-border)',
                  color: !attending ? 'var(--w-on-accent)' : 'var(--w-muted)',
                }}
              >
                <UserX className="w-4 h-4" />
                <span>Bận mất rồi</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--w-ink)' }}>
                Tên của bạn *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Anh Minh Hoàng"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--w-bg)',
                  borderColor: 'var(--w-border)',
                  color: 'var(--w-ink)',
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--w-ink)' }}>
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Không bắt buộc"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--w-bg)',
                    borderColor: 'var(--w-border)',
                    color: 'var(--w-ink)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--w-ink)' }}>
                  Khách mời phía
                </label>
                <select
                  value={side}
                  onChange={(e) => setSide(e.target.value as RsvpSide)}
                  className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--w-bg)',
                    borderColor: 'var(--w-border)',
                    color: 'var(--w-ink)',
                  }}
                >
                  <option value="both">Cả hai bên</option>
                  <option value="groom">Nhà trai</option>
                  <option value="bride">Nhà gái</option>
                </select>
              </div>
            </div>

            {attending && (
              <div className="flex items-center justify-between rounded-xl border px-4 py-2.5" style={{ borderColor: 'var(--w-border)', backgroundColor: 'var(--w-bg)' }}>
                <span className="text-xs font-medium" style={{ color: 'var(--w-ink)' }}>
                  Số lượng người tham dự
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full border"
                    style={{ borderColor: 'var(--w-border)', color: 'var(--w-ink)' }}
                    aria-label="Giảm số khách"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-bold w-5 text-center" style={{ color: 'var(--w-ink)' }}>
                    {guestCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full border"
                    style={{ borderColor: 'var(--w-border)', color: 'var(--w-ink)' }}
                    aria-label="Tăng số khách"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--w-ink)' }}>
                Ghi chú / Lời nhắn
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mình sẽ có mặt đúng giờ / Mình ăn chay..."
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
                style={{
                  backgroundColor: 'var(--w-bg)',
                  borderColor: 'var(--w-border)',
                  color: 'var(--w-ink)',
                }}
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold shadow-md transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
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
              <span>{submitting ? 'Đang gửi...' : 'Gửi xác nhận'}</span>
            </button>
          </form>
        )}
      </motion.div>
    </section>
  );
}
