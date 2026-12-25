'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, MessageSquareHeart, Pause, Play, RotateCcw, Settings2 } from 'lucide-react';
import Link from 'next/link';
import type { AutoScrollSpeed, WeddingConfig, WishEntry } from '@/types/wedding';
import { AmbientParticles } from './AmbientParticles';
import { CalendarCountdownSection } from './CalendarCountdownSection';
import { CoupleSection } from './CoupleSection';
import { EventsSection } from './EventsSection';
import { GallerySection } from './GallerySection';
import { GiftModal } from './GiftModal';
import { HeroSection } from './HeroSection';
import { LoveStorySection } from './LoveStorySection';
import { MusicPlayer } from './MusicPlayer';
import { OpeningGate } from './OpeningGate';
import { OrnamentDivider, SectionHeading } from './OrnamentDivider';
import { RsvpSection } from './RsvpSection';
import { WishesSection } from './WishesSection';

interface WeddingClientProps {
  config: WeddingConfig;
  initialWishes: WishEntry[];
  guestName: string;
}

const AUTO_SCROLL_SPEED_PX: Record<AutoScrollSpeed, number> = {
  slow: 38,
  medium: 58,
  fast: 92,
};

export function WeddingClient({ config, initialWishes, guestName }: WeddingClientProps) {
  const [liveConfig, setLiveConfig] = useState<WeddingConfig>(config);
  const [isOpened, setIsOpened] = useState(config.openingStyle === 'none');
  const [isPlaying, setIsPlaying] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [autoScrolling, setAutoScrolling] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const hasStartedAutoScrollRef = useRef(false);
  const accumulatorRef = useRef(0);
  const restartTimerRef = useRef<number | null>(null);
  const userToggledMusicRef = useRef(false);

  useEffect(() => {
    setLiveConfig(config);
  }, [config]);

  // Live-sync config when returning to this tab after saving changes in /admin
  useEffect(() => {
    let active = true;

    const refreshConfig = async () => {
      try {
        const res = await fetch('/api/config', { cache: 'no-store' });
        if (!res.ok) return;
        const fresh = (await res.json()) as WeddingConfig;
        if (!active) return;
        setLiveConfig((prev) =>
          JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh
        );
      } catch {
        // Ignore transient network errors
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshConfig();
      }
    };

    window.addEventListener('focus', refreshConfig);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshConfig);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const autoScrollEnabled = liveConfig.autoScroll?.enabled !== false;
  const autoScrollSpeed: AutoScrollSpeed = liveConfig.autoScroll?.speed || 'medium';

  // When opening directly (no gate), start music gently on the first tap/keypress
  useEffect(() => {
    if (liveConfig.openingStyle !== 'none' || !liveConfig.music.enabled || isPlaying) return;

    const startOnGesture = (e: Event) => {
      if (userToggledMusicRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-music-control="true"]')) return;
      setIsPlaying(true);
    };

    window.addEventListener('pointerdown', startOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', startOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
    };
  }, [liveConfig.openingStyle, liveConfig.music.enabled, isPlaying]);

  // Rotate floating wish toast ticker every 5s when opened
  useEffect(() => {
    if (!isOpened || !liveConfig.sections.wishTicker || wishes.length === 0) return;
    const timer = window.setInterval(() => {
      setTickerIndex((i) => (i + 1) % wishes.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isOpened, liveConfig.sections.wishTicker, wishes.length]);

  // Auto-start cinematic scroll shortly after opening invitation
  useEffect(() => {
    if (!isOpened || !autoScrollEnabled || hasStartedAutoScrollRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const delayMs = liveConfig.openingStyle === 'none' ? 450 : 1100;
    const timer = window.setTimeout(() => {
      hasStartedAutoScrollRef.current = true;
      setAutoScrolling(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isOpened, autoScrollEnabled, liveConfig.openingStyle]);

  // Track bottom position for Replay icon state
  useEffect(() => {
    const updateBottom = () => {
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60;
      setIsAtBottom(atEnd);
    };
    window.addEventListener('scroll', updateBottom, { passive: true });
    return () => window.removeEventListener('scroll', updateBottom);
  }, []);

  // Smooth 60fps requestAnimationFrame auto-scroll loop
  useEffect(() => {
    if (!autoScrolling || !isOpened || giftOpen) return;

    let rafId = 0;
    let lastTs = 0;
    accumulatorRef.current = 0;
    const pxPerSec = AUTO_SCROLL_SPEED_PX[autoScrollSpeed] ?? AUTO_SCROLL_SPEED_PX.medium;

    const step = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        setAutoScrolling(false);
        setIsAtBottom(true);
        return;
      }

      accumulatorRef.current += dt * pxPerSec;
      if (accumulatorRef.current >= 1) {
        const px = Math.floor(accumulatorRef.current);
        accumulatorRef.current -= px;
        window.scrollTo({
          top: Math.min(maxScroll, window.scrollY + px),
          behavior: 'instant' as ScrollBehavior,
        });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoScrolling, isOpened, giftOpen, autoScrollSpeed]);

  // Smart pause when guest interacts manually
  useEffect(() => {
    if (!autoScrolling) return;

    const pause = () => setAutoScrolling(false);

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-autoscroll-control="true"]')) return;
      pause();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Space', ' ', 'Home', 'End'].includes(
          e.key
        )
      ) {
        pause();
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        pause();
      }
    };

    window.addEventListener('wheel', pause, { passive: true });
    window.addEventListener('touchstart', pause, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('focusin', onFocusIn);

    return () => {
      window.removeEventListener('wheel', pause);
      window.removeEventListener('touchstart', pause);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('focusin', onFocusIn);
    };
  }, [autoScrolling]);

  useEffect(() => {
    return () => {
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }
    };
  }, []);

  const handleToggleAutoScroll = () => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    if (autoScrolling) {
      setAutoScrolling(false);
      return;
    }

    const nearBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60;
    if (nearBottom) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      restartTimerRef.current = window.setTimeout(() => {
        setIsAtBottom(false);
        setAutoScrolling(true);
      }, 650);
    } else {
      setAutoScrolling(true);
    }
  };

  const handleOpenInvitation = () => {
    setIsOpened(true);
    if (liveConfig.music.enabled) {
      setIsPlaying(true);
    }
  };

  const activeTickerWish = wishes[tickerIndex % Math.max(1, wishes.length)];

  return (
    <div
      data-theme={liveConfig.theme}
      className="min-h-screen wedding-outer-backdrop relative flex justify-center"
    >
      {/* Ambient floating/falling particles */}
      {isOpened && <AmbientParticles effect={liveConfig.ambientEffect} />}

      {/* Opening Animation Gate */}
      {!isOpened && (
        <OpeningGate
          config={liveConfig}
          guestName={guestName}
          onOpen={handleOpenInvitation}
        />
      )}

      {/* Centered Cinematic Mobile-First Frame */}
      <main
        className="relative w-full max-w-[480px] min-h-screen overflow-x-hidden wedding-paper"
        style={{ boxShadow: 'var(--w-shadow)' }}
      >
        <HeroSection config={liveConfig} guestName={guestName} />

        {liveConfig.sections.couple && <CoupleSection config={liveConfig} />}

        {liveConfig.sections.loveStory && liveConfig.loveStory.length > 0 && (
          <LoveStorySection items={liveConfig.loveStory} />
        )}

        {liveConfig.sections.calendar && (
          <CalendarCountdownSection
            weddingDate={liveConfig.weddingDate}
            weddingTime={liveConfig.weddingTime}
            lunarDate={liveConfig.lunarDate}
          />
        )}

        {liveConfig.sections.events && <EventsSection config={liveConfig} />}

        {liveConfig.sections.gallery && <GallerySection items={liveConfig.gallery} />}

        {liveConfig.sections.rsvp && <RsvpSection guestName={guestName} />}

        {liveConfig.sections.wishes && (
          <WishesSection
            wishes={wishes}
            guestName={guestName}
            onWishAdded={(w) => setWishes((prev) => [w, ...prev])}
          />
        )}

        {/* Gift Box Section */}
        {liveConfig.sections.giftBox && liveConfig.gifts.enabled && (
          <section
            className="px-6 py-16 text-center"
            style={{ backgroundColor: 'var(--w-soft)' }}
          >
            <SectionHeading
              eyebrow="Món Quà Yêu Thương"
              title={liveConfig.gifts.title || 'Hộp Mừng Cưới'}
              subtitle={liveConfig.gifts.subtitle}
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setGiftOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold shadow-lg"
              style={{
                backgroundColor: 'var(--w-accent)',
                color: 'var(--w-on-accent)',
              }}
            >
              <Gift className="w-5 h-5" />
              <span>Gửi Mừng Cưới (VietQR)</span>
            </motion.button>
          </section>
        )}

        {/* Footer / Thank You */}
        <footer className="px-7 py-16 text-center wedding-paper pb-28">
          <h2 className="font-script text-4xl" style={{ color: 'var(--w-accent)' }}>
            {liveConfig.footer.thankYouTitle || 'Lời Cảm Ơn'}
          </h2>
          <OrnamentDivider className="my-4" />
          <p
            className="text-xs sm:text-sm leading-relaxed max-w-xs mx-auto"
            style={{ color: 'var(--w-muted)' }}
          >
            {liveConfig.footer.thankYouMessage}
          </p>
          <p className="font-script text-2xl mt-6" style={{ color: 'var(--w-ink)' }}>
            {liveConfig.couple.groomName} &amp; {liveConfig.couple.brideName}
          </p>
          {liveConfig.footer.closingImage && (
            <div
              className="mt-8 overflow-hidden rounded-3xl border shadow-md"
              style={{ borderColor: 'var(--w-border)' }}
            >
              <img
                src={liveConfig.footer.closingImage}
                alt={`${liveConfig.couple.groomName} & ${liveConfig.couple.brideName}`}
                className="w-full h-auto object-cover"
              />
            </div>
          )}
          <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px]" style={{ color: 'var(--w-muted)' }}>
            <span>Made with</span>
            <Heart className="w-3 h-3 fill-current" style={{ color: 'var(--w-accent)' }} />
            <span>·</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 hover:underline"
              style={{ color: 'var(--w-accent-dark)' }}
            >
              <Settings2 className="w-3 h-3" />
              <span>Quản trị</span>
            </Link>
          </div>
        </footer>
      </main>

      {/* Subtle Floating Wish Toast Ticker */}
      <AnimatePresence mode="wait">
        {isOpened && liveConfig.sections.wishTicker && activeTickerWish && (
          <motion.a
            key={activeTickerWish.id}
            href="#wishes"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="hidden sm:flex fixed top-5 left-4 z-30 max-w-[260px] items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-lg backdrop-blur-md"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--w-surface) 90%, transparent)',
              borderColor: 'var(--w-border)',
              color: 'var(--w-ink)',
            }}
          >
            <MessageSquareHeart
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--w-accent)' }}
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold truncate">{activeTickerWish.name}</p>
              <p className="text-[11px] line-clamp-2" style={{ color: 'var(--w-muted)' }}>
                {activeTickerWish.message}
              </p>
            </div>
          </motion.a>
        )}
      </AnimatePresence>

      {/* Music Player */}
      <MusicPlayer
        music={liveConfig.music}
        isPlaying={isPlaying}
        onToggle={() => {
          userToggledMusicRef.current = true;
          setIsPlaying((p) => !p);
        }}
        onRequestPlay={() => {
          userToggledMusicRef.current = true;
          setIsPlaying(true);
        }}
      />

      {/* Quick Auto-Scroll, Gift & RSVP Floating Dock */}
      {isOpened && (
        <div className="fixed bottom-5 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            data-autoscroll-control="true"
            onClick={handleToggleAutoScroll}
            aria-label={autoScrolling ? 'Tạm dừng tự động chạy thiệp' : 'Tự động chạy thiệp'}
            title={
              autoScrolling
                ? 'Tạm dừng auto chạy thiệp'
                : isAtBottom
                  ? 'Xem lại từ đầu'
                  : 'Tiếp tục auto chạy thiệp'
            }
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 shadow-lg border backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
            style={{
              backgroundColor: autoScrolling
                ? 'var(--w-accent-soft)'
                : 'color-mix(in srgb, var(--w-surface) 92%, transparent)',
              borderColor: autoScrolling ? 'var(--w-accent)' : 'var(--w-border)',
              color: autoScrolling ? 'var(--w-accent-dark)' : 'var(--w-ink)',
            }}
          >
            {autoScrolling ? (
              <Pause className="w-4 h-4 shrink-0" />
            ) : isAtBottom ? (
              <RotateCcw className="w-4 h-4 shrink-0" />
            ) : (
              <Play className="w-4 h-4 shrink-0 fill-current" />
            )}
            <span className="hidden sm:inline text-xs font-semibold">
              {autoScrolling ? 'Đang chạy' : isAtBottom ? 'Chạy lại' : 'Auto chạy'}
            </span>
          </button>

          {liveConfig.sections.giftBox && liveConfig.gifts.enabled && (
            <button
              type="button"
              onClick={() => setGiftOpen(true)}
              aria-label="Mở hộp mừng cưới"
              className="flex h-11 w-11 items-center justify-center rounded-full shadow-lg border transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--w-surface)',
                borderColor: 'var(--w-border)',
                color: 'var(--w-accent)',
              }}
            >
              <Gift className="w-5 h-5" />
            </button>
          )}
          {liveConfig.sections.rsvp && (
            <a
              href="#rsvp"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold shadow-lg transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--w-accent)',
                color: 'var(--w-on-accent)',
              }}
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>RSVP</span>
            </a>
          )}
        </div>
      )}

      {/* VietQR Gift Modal */}
      <GiftModal open={giftOpen} onClose={() => setGiftOpen(false)} config={liveConfig} />
    </div>
  );
}
