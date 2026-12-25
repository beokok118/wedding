'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import type { WeddingConfig } from '@/types/wedding';

interface OpeningGateProps {
  config: WeddingConfig;
  guestName: string;
  onOpen: () => void;
}

export function OpeningGate({ config, guestName, onOpen }: OpeningGateProps) {
  const [opening, setOpening] = useState(false);

  const handleTrigger = () => {
    if (opening) return;
    setOpening(true);
    const delay =
      config.openingStyle === 'envelope'
        ? 1100
        : config.openingStyle === 'curtain'
          ? 950
          : 650;
    window.setTimeout(() => {
      onOpen();
    }, delay);
  };

  const formattedDate = config.weddingDate.split('-').reverse().join(' · ');
  const isTraditional = config.theme === 'traditional';

  if (config.openingStyle === 'envelope') {
    return (
      <AnimatePresence>
        <motion.div
          key="envelope-gate"
          initial={{ opacity: 1 }}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ duration: 0.55, delay: opening ? 0.55 : 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-5 py-8 wedding-outer-backdrop"
        >
          <motion.p
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] uppercase tracking-[0.34em] mb-6 text-center"
            style={{ color: isTraditional ? '#f3dfc1' : 'var(--w-muted)' }}
          >
            {config.hero.invitationHeading || 'Trân Trọng Kính Mời'}
          </motion.p>

          {/* Interactive Envelope */}
          <button
            type="button"
            onClick={handleTrigger}
            className="relative w-full max-w-[350px] aspect-[4/3] cursor-pointer focus:outline-none group"
            style={{ perspective: '1000px' }}
            aria-label="Mở thiệp cưới"
          >
            {/* Back envelope body */}
            <div
              className="absolute inset-0 rounded-2xl shadow-2xl border overflow-hidden"
              style={{
                backgroundColor: 'var(--w-envelope-body)',
                borderColor: isTraditional ? 'rgba(201,162,75,0.45)' : 'var(--w-border)',
              }}
            />

            {/* Sliding invitation card inside */}
            <motion.div
              animate={opening ? { y: -115, scale: 1.03 } : { y: -18, scale: 0.96 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: opening ? 0.25 : 0 }}
              className="absolute inset-x-4 top-3 bottom-6 rounded-xl shadow-lg border px-5 py-6 flex flex-col items-center justify-center text-center"
              style={{
                backgroundColor: 'var(--w-surface)',
                borderColor: 'var(--w-border)',
                color: 'var(--w-ink)',
                zIndex: 10,
              }}
            >
              <p
                className="text-[10px] uppercase tracking-[0.28em] mb-2"
                style={{ color: 'var(--w-accent)' }}
              >
                {config.hero.subtitle || 'SAVE THE DATE'}
              </p>
              <h1 className="font-script text-3xl sm:text-4xl leading-snug">
                {config.couple.groomName}
                <span className="mx-1.5 text-2xl" style={{ color: 'var(--w-accent)' }}>
                  &amp;
                </span>
                {config.couple.brideName}
              </h1>
              <div
                className="h-px w-16 my-3 opacity-60"
                style={{ backgroundColor: 'var(--w-accent)' }}
              />
              <p className="font-serif text-base tracking-[0.2em]" style={{ color: 'var(--w-muted)' }}>
                {formattedDate}
              </p>
              {guestName && (
                <p
                  className="mt-3 text-xs font-medium px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: 'var(--w-accent-soft)',
                    color: 'var(--w-accent-dark)',
                  }}
                >
                  Kính mời: {guestName}
                </p>
              )}
            </motion.div>

            {/* Front envelope V-pocket */}
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                zIndex: 20,
                clipPath: 'polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)',
                backgroundColor: 'var(--w-envelope-body)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
              }}
            />
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none opacity-45"
              style={{
                zIndex: 21,
                clipPath: 'polygon(0 100%, 50% 52%, 100% 100%)',
                backgroundColor: 'var(--w-envelope-flap)',
              }}
            />

            {/* Top flap */}
            <motion.div
              animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
              transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
              className="absolute inset-x-0 top-0 h-[58%] origin-top rounded-t-2xl pointer-events-none"
              style={{
                zIndex: opening ? 5 : 25,
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                backgroundColor: 'var(--w-envelope-flap)',
                transformStyle: 'preserve-3d',
                filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.14))',
              }}
            />

            {/* Wax seal button */}
            <motion.div
              animate={opening ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full shadow-xl border-2 group-hover:scale-105 transition-transform"
              style={{
                zIndex: 30,
                backgroundColor: isTraditional ? '#c9a24b' : 'var(--w-accent)',
                borderColor: 'rgba(255,255,255,0.7)',
                color: isTraditional ? '#3d0d0f' : '#ffffff',
              }}
            >
              <span className="font-serif text-sm font-bold tracking-wider">
                {config.couple.monogram || '❤'}
              </span>
            </motion.div>
          </button>

          <motion.button
            type="button"
            onClick={handleTrigger}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium shadow-md transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: isTraditional ? '#c9a24b' : 'var(--w-accent)',
              color: isTraditional ? '#2d0c0e' : 'var(--w-on-accent)',
            }}
          >
            <MailOpen className="w-4 h-4" />
            <span>Chạm để mở thiệp</span>
          </motion.button>

          {guestName && (
            <p
              className="mt-4 text-xs sm:text-sm text-center"
              style={{ color: isTraditional ? '#f7e5cc' : 'var(--w-ink)' }}
            >
              Thân gửi: <span className="font-semibold">{guestName}</span>
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    );
  }

  if (config.openingStyle === 'curtain') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
        {/* Left curtain */}
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: opening ? '-100%' : 0 }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 shadow-2xl"
          style={{
            background: `linear-gradient(90deg, var(--w-curtain) 0%, color-mix(in srgb, var(--w-curtain) 85%, #000) 100%)`,
            borderRight: '1px solid rgba(255,255,255,0.18)',
          }}
        />
        {/* Right curtain */}
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: opening ? '100%' : 0 }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 shadow-2xl"
          style={{
            background: `linear-gradient(270deg, var(--w-curtain) 0%, color-mix(in srgb, var(--w-curtain) 85%, #000) 100%)`,
            borderLeft: '1px solid rgba(255,255,255,0.18)',
          }}
        />

        {/* Center medallion */}
        <motion.div
          animate={opening ? { opacity: 0, scale: 0.85 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 flex flex-col items-center text-center px-6 text-white max-w-sm"
        >
          <p className="text-[11px] uppercase tracking-[0.35em] text-white/80 mb-3">
            {config.hero.invitationHeading}
          </p>
          <div className="h-20 w-20 rounded-full border-2 border-white/60 bg-white/10 backdrop-blur-sm flex items-center justify-center mb-5 shadow-xl">
            <span className="font-serif text-xl font-semibold tracking-wider">
              {config.couple.monogram || '❤'}
            </span>
          </div>
          <h1 className="font-script text-4xl sm:text-5xl mb-2 drop-shadow">
            {config.couple.groomName} &amp; {config.couple.brideName}
          </h1>
          <p className="font-serif text-sm tracking-[0.26em] text-white/85 mb-4">
            {formattedDate}
          </p>
          {guestName && (
            <p className="text-xs sm:text-sm bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full mb-6 border border-white/25">
              Trân trọng kính mời: <strong className="font-semibold">{guestName}</strong>
            </p>
          )}
          <button
            type="button"
            onClick={handleTrigger}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold shadow-2xl transition-transform hover:scale-105 active:scale-95"
            style={{ color: 'var(--w-curtain)' }}
          >
            <Sparkles className="w-4 h-4" />
            <span>Mở Thiệp Mời</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // Editorial full-bleed cover
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: opening ? 0 : 1, scale: opening ? 1.04 : 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden bg-black"
    >
      <img
        src={config.hero.image}
        alt={`${config.couple.groomName} & ${config.couple.brideName}`}
        className="absolute inset-0 h-full w-full object-cover opacity-85"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/35" />

      <div className="relative z-10 w-full max-w-[480px] px-7 pb-14 text-center text-white">
        <p className="text-[11px] uppercase tracking-[0.38em] text-white/80 mb-3">
          {config.hero.subtitle || 'SAVE THE DATE'}
        </p>
        <h1 className="font-script text-5xl sm:text-6xl leading-tight mb-3 drop-shadow-lg">
          {config.couple.groomName}
          <span className="block text-2xl font-serif italic my-1 text-white/85">&amp;</span>
          {config.couple.brideName}
        </h1>
        <p className="font-serif text-lg tracking-[0.25em] text-white/90 mb-5">
          {formattedDate}
        </p>
        {guestName && (
          <div className="inline-block rounded-full border border-white/35 bg-white/15 backdrop-blur-md px-5 py-1.5 text-sm mb-6">
            Kính mời: <span className="font-semibold">{guestName}</span>
          </div>
        )}
        <div>
          <button
            type="button"
            onClick={handleTrigger}
            className="inline-flex items-center gap-2 rounded-full bg-white text-stone-900 px-8 py-3 text-sm font-semibold shadow-2xl transition-transform hover:scale-105 active:scale-95"
          >
            <Heart className="w-4 h-4 fill-current" style={{ color: 'var(--w-accent)' }} />
            <span>Mở Thiệp Mời</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
