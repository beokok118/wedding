'use client';

import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { WeddingConfig } from '@/types/wedding';

interface HeroSectionProps {
  config: WeddingConfig;
  guestName: string;
}

export function HeroSection({ config, guestName }: HeroSectionProps) {
  const [year, month, day] = config.weddingDate.split('-');

  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden flex flex-col justify-between text-white">
      {/* Background image with gentle zoom */}
      <motion.img
        src={config.hero.image}
        alt={`${config.couple.groomName} & ${config.couple.brideName}`}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/80" />

      {/* Top badge */}
      <div className="relative z-10 pt-10 px-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.36em] text-white/85 font-medium">
          {config.hero.subtitle || 'SAVE THE DATE'}
        </p>
        <p className="font-serif text-sm tracking-[0.28em] text-white/90 mt-1">
          {day} · {month} · {year}
        </p>
      </div>

      {/* Bottom names & quote */}
      <div className="relative z-10 px-6 pb-10 text-center">
        {guestName && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-5 inline-flex flex-col items-center rounded-2xl border border-white/30 bg-white/12 backdrop-blur-md px-5 py-2.5 shadow-lg"
          >
            <span className="text-[10px] uppercase tracking-[0.28em] text-white/80">
              {config.hero.invitationHeading || 'Trân Trọng Kính Mời'}
            </span>
            <span className="font-serif text-lg font-semibold text-white mt-0.5">
              {guestName}
            </span>
          </motion.div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-script text-5xl sm:text-[54px] leading-tight drop-shadow-lg"
        >
          {config.couple.groomName}
          <span className="block font-serif italic text-2xl text-white/80 my-0.5">&amp;</span>
          {config.couple.brideName}
        </motion.h1>

        {config.lunarDate && (
          <p className="mt-3 text-xs tracking-wide text-white/80 font-light">
            {config.lunarDate}
          </p>
        )}

        {config.hero.quote && (
          <p className="mt-5 font-serif italic text-sm sm:text-base leading-relaxed text-white/90 max-w-xs mx-auto">
            {config.hero.quote}
          </p>
        )}

        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-7 flex flex-col items-center gap-1 text-white/75"
        >
          <span className="text-[10px] uppercase tracking-[0.24em]">Cuộn xem thiệp</span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </div>
    </section>
  );
}
