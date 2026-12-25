'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { SectionHeading } from './OrnamentDivider';

interface CalendarCountdownProps {
  weddingDate: string; // YYYY-MM-DD
  weddingTime: string; // HH:mm
  lunarDate: string;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pad2(n: number) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function CalendarCountdownSection({
  weddingDate,
  weddingTime,
  lunarDate,
}: CalendarCountdownProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  const { year, month, day, targetMs, calendarCells } = useMemo(() => {
    const parts = weddingDate.split('-').map((n) => parseInt(n, 10));
    const y = Number.isFinite(parts[0]) ? parts[0] : 2027;
    const m = Number.isFinite(parts[1]) ? parts[1] : 3;
    const d = Number.isFinite(parts[2]) ? parts[2] : 20;

    const [hhStr, mmStr] = (weddingTime || '11:00').split(':');
    const hh = parseInt(hhStr || '11', 10) || 11;
    const mm = parseInt(mmStr || '0', 10) || 0;

    const target = new Date(y, m - 1, d, hh, mm, 0).getTime();

    const firstDayOfMonth = new Date(y, m - 1, 1).getDay(); // 0 = Sun
    const mondayOffset = (firstDayOfMonth + 6) % 7; // Mon = 0 .. Sun = 6
    const daysInMonth = new Date(y, m, 0).getDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < mondayOffset; i++) cells.push(null);
    for (let i = 1; i <= daysInMonth; i++) cells.push(i);

    return {
      year: y,
      month: m,
      day: d,
      targetMs: target,
      calendarCells: cells,
    };
  }, [weddingDate, weddingTime]);

  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  let days = 0;
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  let isPast = false;

  if (nowMs !== null) {
    const diff = targetMs - nowMs;
    if (diff <= 0) {
      isPast = true;
    } else {
      days = Math.floor(diff / (1000 * 60 * 60 * 24));
      hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      minutes = Math.floor((diff / (1000 * 60)) % 60);
      seconds = Math.floor((diff / 1000) % 60);
    }
  }

  return (
    <section className="px-6 py-16 wedding-paper">
      <SectionHeading
        eyebrow="Save The Date"
        title={`Tháng ${pad2(month)} / ${year}`}
        subtitle={lunarDate}
      />

      {/* Calendar Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6 }}
        className="rounded-3xl border p-5 shadow-sm"
        style={{
          backgroundColor: 'var(--w-surface)',
          borderColor: 'var(--w-border)',
        }}
      >
        <div className="grid grid-cols-7 gap-1 mb-3 text-center">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="text-[11px] font-semibold uppercase tracking-wider py-1"
              style={{ color: 'var(--w-accent)' }}
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center">
          {calendarCells.map((cell, index) => {
            if (cell === null) return <div key={`empty-${index}`} />;
            const isWeddingDay = cell === day;
            return (
              <div
                key={`day-${cell}`}
                className="relative flex items-center justify-center h-9"
              >
                {isWeddingDay ? (
                  <span
                    className="relative flex h-9 w-9 items-center justify-center rounded-full shadow-md font-bold text-sm"
                    style={{
                      backgroundColor: 'var(--w-accent)',
                      color: 'var(--w-on-accent)',
                    }}
                  >
                    {cell}
                    <Heart
                      className="w-3.5 h-3.5 absolute -top-1 -right-1 fill-current drop-shadow"
                      style={{ color: '#e14b5a' }}
                    />
                  </span>
                ) : (
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--w-ink)' }}
                  >
                    {cell}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div
          className="mt-5 pt-4 border-t text-center text-xs font-medium"
          style={{ borderColor: 'var(--w-border)', color: 'var(--w-muted)' }}
        >
          Ngày trọng đại: <strong style={{ color: 'var(--w-ink)' }}>{pad2(day)}/{pad2(month)}/{year}</strong> lúc{' '}
          <strong style={{ color: 'var(--w-ink)' }}>{weddingTime || '11:00'}</strong>
        </div>
      </motion.div>

      {/* Live Countdown */}
      <div className="mt-6">
        {nowMs === null ? (
          <div className="grid grid-cols-4 gap-2.5">
            {['Ngày', 'Giờ', 'Phút', 'Giây'].map((label) => (
              <div
                key={label}
                className="rounded-2xl border py-3.5 text-center"
                style={{
                  backgroundColor: 'var(--w-surface)',
                  borderColor: 'var(--w-border)',
                }}
              >
                <div className="font-serif text-2xl font-bold" style={{ color: 'var(--w-ink)' }}>
                  --
                </div>
                <div className="text-[10px] uppercase tracking-widest mt-1" style={{ color: 'var(--w-muted)' }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        ) : isPast ? (
          <div
            className="rounded-2xl border p-5 text-center"
            style={{
              backgroundColor: 'var(--w-accent-soft)',
              borderColor: 'var(--w-border)',
              color: 'var(--w-ink)',
            }}
          >
            <p className="font-script text-2xl" style={{ color: 'var(--w-accent-dark)' }}>
              Cảm ơn bạn đã cùng chúng mình viết nên ngày hạnh phúc!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { value: String(days), label: 'Ngày' },
              { value: pad2(hours), label: 'Giờ' },
              { value: pad2(minutes), label: 'Phút' },
              { value: pad2(seconds), label: 'Giây' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border py-3.5 text-center shadow-sm"
                style={{
                  backgroundColor: 'var(--w-surface)',
                  borderColor: 'var(--w-border)',
                }}
              >
                <div
                  className="font-serif text-2xl sm:text-3xl font-bold tabular-nums leading-none"
                  style={{ color: 'var(--w-accent)' }}
                >
                  {item.value}
                </div>
                <div
                  className="text-[10px] uppercase tracking-[0.2em] mt-1.5 font-medium"
                  style={{ color: 'var(--w-muted)' }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
