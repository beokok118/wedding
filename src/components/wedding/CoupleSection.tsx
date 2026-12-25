'use client';

import { motion } from 'framer-motion';
import type { WeddingConfig } from '@/types/wedding';
import { OrnamentDivider, SectionHeading } from './OrnamentDivider';

export function CoupleSection({ config }: { config: WeddingConfig }) {
  const { couple, families } = config;

  return (
    <section className="px-6 py-16 wedding-paper">
      <SectionHeading
        eyebrow="Hôn Lễ"
        title="Cô Dâu & Chú Rể"
        subtitle="Hai gia đình trân trọng báo tin lễ thành hôn của hai con chúng tôi."
      />

      {/* Family Info Cards */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="grid grid-cols-2 gap-3 mb-10"
      >
        <div
          className="rounded-2xl border p-4 text-center shadow-sm"
          style={{
            backgroundColor: 'var(--w-surface)',
            borderColor: 'var(--w-border)',
          }}
        >
          <p
            className="text-[10px] uppercase tracking-[0.25em] font-semibold mb-2"
            style={{ color: 'var(--w-accent)' }}
          >
            Nhà Trai
          </p>
          <p className="font-serif text-sm font-semibold leading-snug" style={{ color: 'var(--w-ink)' }}>
            {families.groomFather}
          </p>
          <p className="font-serif text-sm font-semibold leading-snug mt-0.5" style={{ color: 'var(--w-ink)' }}>
            {families.groomMother}
          </p>
          <p className="text-[11px] leading-relaxed mt-2" style={{ color: 'var(--w-muted)' }}>
            {families.groomAddress}
          </p>
        </div>

        <div
          className="rounded-2xl border p-4 text-center shadow-sm"
          style={{
            backgroundColor: 'var(--w-surface)',
            borderColor: 'var(--w-border)',
          }}
        >
          <p
            className="text-[10px] uppercase tracking-[0.25em] font-semibold mb-2"
            style={{ color: 'var(--w-accent)' }}
          >
            Nhà Gái
          </p>
          <p className="font-serif text-sm font-semibold leading-snug" style={{ color: 'var(--w-ink)' }}>
            {families.brideFather}
          </p>
          <p className="font-serif text-sm font-semibold leading-snug mt-0.5" style={{ color: 'var(--w-ink)' }}>
            {families.brideMother}
          </p>
          <p className="text-[11px] leading-relaxed mt-2" style={{ color: 'var(--w-muted)' }}>
            {families.brideAddress}
          </p>
        </div>
      </motion.div>

      {/* Couple Portraits */}
      <div className="space-y-9">
        {/* Groom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col items-center text-center"
        >
          <div
            className="relative w-48 h-60 rounded-t-full overflow-hidden border-4 shadow-md"
            style={{ borderColor: 'var(--w-surface)' }}
          >
            <img
              src={couple.groomImage}
              alt={couple.groomFullName || couple.groomName}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <p
            className="text-[10px] uppercase tracking-[0.28em] mt-4 font-semibold"
            style={{ color: 'var(--w-accent)' }}
          >
            Chú Rể
          </p>
          <h3 className="font-script text-3xl mt-1" style={{ color: 'var(--w-ink)' }}>
            {couple.groomFullName || couple.groomName}
          </h3>
          {couple.groomBio && (
            <p className="text-xs sm:text-sm leading-relaxed mt-2 max-w-xs" style={{ color: 'var(--w-muted)' }}>
              {couple.groomBio}
            </p>
          )}
        </motion.div>

        <OrnamentDivider />

        {/* Bride */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col items-center text-center"
        >
          <div
            className="relative w-48 h-60 rounded-t-full overflow-hidden border-4 shadow-md"
            style={{ borderColor: 'var(--w-surface)' }}
          >
            <img
              src={couple.brideImage}
              alt={couple.brideFullName || couple.brideName}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <p
            className="text-[10px] uppercase tracking-[0.28em] mt-4 font-semibold"
            style={{ color: 'var(--w-accent)' }}
          >
            Cô Dâu
          </p>
          <h3 className="font-script text-3xl mt-1" style={{ color: 'var(--w-ink)' }}>
            {couple.brideFullName || couple.brideName}
          </h3>
          {couple.brideBio && (
            <p className="text-xs sm:text-sm leading-relaxed mt-2 max-w-xs" style={{ color: 'var(--w-muted)' }}>
              {couple.brideBio}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
