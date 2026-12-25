'use client';

import { motion } from 'framer-motion';
import { CalendarPlus, Clock, MapPin, Navigation } from 'lucide-react';
import type { EventItem, WeddingConfig } from '@/types/wedding';
import { SectionHeading } from './OrnamentDivider';

function formatIcsDate(dateStr: string, timeStr: string, addHours = 0): string {
  const [y, m, d] = dateStr.split('-').map((x) => parseInt(x, 10));
  const [hh, mm] = (timeStr || '11:00').split(':').map((x) => parseInt(x, 10));
  const dt = new Date(y, (m || 1) - 1, d || 1, (hh || 11) + addHours, mm || 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}

function downloadEventIcs(event: EventItem, coupleTitle: string) {
  const start = formatIcsDate(event.date, event.time, 0);
  const end = formatIcsDate(event.date, event.time, 2);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CineLove Wedding//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event.title} - ${coupleTitle}`,
    `LOCATION:${event.venue}, ${event.address}`,
    `DESCRIPTION:Trân trọng kính mời tham dự ${event.title} của ${coupleTitle}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id || 'wedding-event'}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function EventsSection({ config }: { config: WeddingConfig }) {
  if (!config.events.length) return null;
  const coupleTitle = `${config.couple.groomName} & ${config.couple.brideName}`;

  return (
    <section
      className="px-6 py-16"
      style={{ backgroundColor: 'var(--w-soft)' }}
    >
      <SectionHeading
        eyebrow="Thời Gian & Địa Điểm"
        title="Sự Kiện Cưới"
        subtitle="Rất hân hạnh được đón tiếp Quý khách đến chung vui cùng gia đình chúng tôi."
      />

      <div className="space-y-5">
        {config.events.map((evt, idx) => {
          const mapHref =
            evt.mapUrl?.trim() ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              evt.mapQuery || `${evt.venue} ${evt.address}`
            )}`;
          const formattedDate = evt.date.split('-').reverse().join('/');

          return (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="rounded-3xl border p-6 text-center shadow-sm"
              style={{
                backgroundColor: 'var(--w-surface)',
                borderColor: 'var(--w-border)',
              }}
            >
              <span
                className="inline-block text-[10px] uppercase tracking-[0.26em] font-semibold px-3 py-1 rounded-full mb-3"
                style={{
                  backgroundColor: 'var(--w-accent-soft)',
                  color: 'var(--w-accent-dark)',
                }}
              >
                {evt.title}
              </span>

              <div
                className="flex items-center justify-center gap-2 text-sm font-semibold"
                style={{ color: 'var(--w-ink)' }}
              >
                <Clock className="w-4 h-4" style={{ color: 'var(--w-accent)' }} />
                <span>
                  {evt.time} · Ngày {formattedDate}
                </span>
              </div>

              <h3
                className="font-serif text-xl font-semibold mt-3"
                style={{ color: 'var(--w-ink)' }}
              >
                {evt.venue}
              </h3>

              <p
                className="text-xs sm:text-sm leading-relaxed mt-1.5 flex items-start justify-center gap-1.5 max-w-xs mx-auto"
                style={{ color: 'var(--w-muted)' }}
              >
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--w-accent)' }} />
                <span>{evt.address}</span>
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-transform hover:scale-105 active:scale-95"
                  style={{
                    backgroundColor: 'var(--w-accent)',
                    color: 'var(--w-on-accent)',
                  }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Chỉ đường</span>
                </a>

                <button
                  type="button"
                  onClick={() => downloadEventIcs(evt, coupleTitle)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:opacity-80 active:scale-95"
                  style={{
                    borderColor: 'var(--w-border)',
                    color: 'var(--w-ink)',
                    backgroundColor: 'var(--w-bg)',
                  }}
                >
                  <CalendarPlus className="w-3.5 h-3.5" style={{ color: 'var(--w-accent)' }} />
                  <span>Thêm vào lịch</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
