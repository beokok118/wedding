'use client';

import { motion } from 'framer-motion';
import type { LoveStoryItem } from '@/types/wedding';
import { SectionHeading } from './OrnamentDivider';

export function LoveStorySection({ items }: { items: LoveStoryItem[] }) {
  if (!items.length) return null;

  return (
    <section
      className="px-6 py-16"
      style={{ backgroundColor: 'var(--w-soft)' }}
    >
      <SectionHeading
        eyebrow="Hành Trình"
        title="Chuyện Tình Yêu"
        subtitle="Mỗi cột mốc là một ký ức đẹp dẫn lối chúng mình về chung một mái nhà."
      />

      <div className="relative pl-6 space-y-8">
        {/* Vertical timeline rail */}
        <div
          className="absolute left-[7px] top-2 bottom-2 w-px opacity-50"
          style={{ backgroundColor: 'var(--w-accent)' }}
        />

        {items.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: idx * 0.08 }}
            className="relative rounded-2xl border overflow-hidden shadow-sm"
            style={{
              backgroundColor: 'var(--w-surface)',
              borderColor: 'var(--w-border)',
            }}
          >
            {/* Timeline dot */}
            <span
              className="absolute -left-[22px] top-5 h-3 w-3 rounded-full ring-4"
              style={{
                backgroundColor: 'var(--w-accent)',
                boxShadow: '0 0 0 4px var(--w-soft)',
              }}
            />

            {item.image && (
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            )}

            <div className="p-4">
              <p
                className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                style={{ color: 'var(--w-accent)' }}
              >
                {item.date}
              </p>
              <h3 className="font-serif text-xl font-semibold mt-1" style={{ color: 'var(--w-ink)' }}>
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed mt-2" style={{ color: 'var(--w-muted)' }}>
                {item.description}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
