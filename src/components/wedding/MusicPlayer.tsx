'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Disc3, ListMusic, Music, Volume2, VolumeX, X } from 'lucide-react';
import type { WeddingConfig, WeddingMusicPresetId } from '@/types/wedding';
import { WEDDING_MUSIC_PRESETS, WeddingMusicEngine } from '@/lib/wedding-music';

interface MusicPlayerProps {
  music: WeddingConfig['music'];
  isPlaying: boolean;
  onToggle: () => void;
  onRequestPlay?: () => void;
}

type TrackChoice = 'custom' | WeddingMusicPresetId;

export function MusicPlayer({
  music,
  isPlaying,
  onToggle,
  onRequestPlay,
}: MusicPlayerProps) {
  const hasCustomUrl = Boolean(music.url?.trim());
  const defaultChoice: TrackChoice =
    music.mode === 'url' && hasCustomUrl ? 'custom' : music.presetId || 'canon-in-d';

  const [activeTrack, setActiveTrack] = useState<TrackChoice>(defaultChoice);
  const [volume, setVolume] = useState<number>(music.volume ?? 0.75);
  const [menuOpen, setMenuOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const engineRef = useRef<WeddingMusicEngine | null>(null);

  useEffect(() => {
    setActiveTrack(
      music.mode === 'url' && Boolean(music.url?.trim())
        ? 'custom'
        : music.presetId || 'canon-in-d'
    );
  }, [music.mode, music.url, music.presetId]);

  useEffect(() => {
    setVolume(music.volume ?? 0.75);
  }, [music.volume]);

  // Sync audio volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.min(1, Math.max(0.1, volume));
    }
    engineRef.current?.setVolume(volume);
  }, [volume]);

  // Playback controller
  useEffect(() => {
    if (!music.enabled) {
      engineRef.current?.stop();
      audioRef.current?.pause();
      return;
    }

    const useCustom = activeTrack === 'custom' && hasCustomUrl;

    if (useCustom) {
      engineRef.current?.stop();
      const el = audioRef.current;
      if (!el) return;
      el.volume = Math.min(1, Math.max(0.1, volume));
      if (isPlaying) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    } else {
      audioRef.current?.pause();
      if (isPlaying) {
        if (!engineRef.current) {
          engineRef.current = new WeddingMusicEngine();
        }
        const presetId: WeddingMusicPresetId =
          activeTrack === 'custom' ? music.presetId || 'canon-in-d' : activeTrack;
        engineRef.current.play(presetId, volume);
      } else {
        engineRef.current?.stop();
      }
    }
  }, [isPlaying, music.enabled, activeTrack, hasCustomUrl, music.presetId, music.url]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  if (!music.enabled) return null;

  const activePreset = WEDDING_MUSIC_PRESETS.find((p) => p.id === activeTrack);
  const displayTitle =
    activeTrack === 'custom' && hasCustomUrl
      ? music.title || 'Nhạc cưới'
      : activePreset?.title || music.title || 'Canon in D (Pachelbel)';

  const handleSelectTrack = (choice: TrackChoice) => {
    setActiveTrack(choice);
    onRequestPlay?.();
  };

  const allowSwitch = music.allowGuestSwitch !== false;

  return (
    <>
      {hasCustomUrl && (
        <audio ref={audioRef} src={music.url} loop preload="none" />
      )}

      <div
        data-music-control="true"
        className="fixed bottom-5 left-4 z-40 flex flex-col items-start gap-2"
      >
        {/* Track Switcher Popover */}
        <AnimatePresence>
          {allowSwitch && menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="w-[270px] rounded-2xl border shadow-2xl backdrop-blur-xl p-3 space-y-2.5"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--w-surface) 95%, transparent)',
                borderColor: 'var(--w-border)',
                color: 'var(--w-ink)',
              }}
            >
              <div className="flex items-center justify-between px-1">
                <p
                  className="text-[11px] uppercase tracking-[0.2em] font-semibold"
                  style={{ color: 'var(--w-accent)' }}
                >
                  Đổi nhạc đám cưới
                </p>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Đóng danh sách nhạc"
                  className="p-1 rounded-full hover:opacity-70"
                  style={{ color: 'var(--w-muted)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1 max-h-[240px] overflow-y-auto pr-0.5">
                {hasCustomUrl && (
                  <button
                    type="button"
                    onClick={() => handleSelectTrack('custom')}
                    className="w-full text-left rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 transition-colors border"
                    style={{
                      backgroundColor:
                        activeTrack === 'custom' ? 'var(--w-accent-soft)' : 'transparent',
                      borderColor:
                        activeTrack === 'custom' ? 'var(--w-accent)' : 'transparent',
                    }}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {music.title || 'Nhạc tùy chỉnh'}
                      </p>
                      <p className="text-[10px] truncate" style={{ color: 'var(--w-muted)' }}>
                        Nhạc riêng của cô dâu &amp; chú rể
                      </p>
                    </div>
                    {activeTrack === 'custom' && (
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--w-accent)' }} />
                    )}
                  </button>
                )}

                {WEDDING_MUSIC_PRESETS.map((preset) => {
                  const active = activeTrack === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectTrack(preset.id)}
                      className="w-full text-left rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 transition-colors border"
                      style={{
                        backgroundColor: active ? 'var(--w-accent-soft)' : 'transparent',
                        borderColor: active ? 'var(--w-accent)' : 'transparent',
                      }}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{preset.title}</p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--w-muted)' }}>
                          {preset.subtitle}
                        </p>
                      </div>
                      {active && (
                        <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--w-accent)' }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Volume Control */}
              <div
                className="pt-2 border-t flex items-center gap-2 px-1"
                style={{ borderColor: 'var(--w-border)' }}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--w-accent)' }} />
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="flex-1 h-1.5 cursor-pointer accent-[var(--w-accent)]"
                  aria-label="Âm lượng nhạc"
                />
                <span className="text-[10px] tabular-nums w-8 text-right" style={{ color: 'var(--w-muted)' }}>
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Music Pill */}
        <div
          className="flex items-center gap-1 rounded-full p-1 shadow-lg border backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--w-surface) 92%, transparent)',
            borderColor: 'var(--w-border)',
            color: 'var(--w-ink)',
          }}
        >
          <button
            type="button"
            onClick={onToggle}
            aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={displayTitle}
            className="flex items-center gap-2 rounded-full pr-2 transition-transform active:scale-95"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-inner shrink-0 ${
                isPlaying ? 'animate-spin-slow' : ''
              }`}
              style={{
                backgroundColor: isPlaying ? 'var(--w-accent)' : 'var(--w-soft)',
                color: isPlaying ? 'var(--w-on-accent)' : 'var(--w-muted)',
              }}
            >
              {isPlaying ? <Disc3 className="w-5 h-5" /> : <Music className="w-4 h-4" />}
            </span>
            <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium max-w-[140px] truncate">
              {isPlaying ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--w-accent)' }} />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--w-muted)' }} />
              )}
              <span className="truncate">{displayTitle}</span>
            </span>
          </button>

          {allowSwitch && (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Đổi bài nhạc"
              title="Đổi bài nhạc"
              className="flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:opacity-80"
              style={{
                borderColor: menuOpen ? 'var(--w-accent)' : 'var(--w-border)',
                backgroundColor: menuOpen ? 'var(--w-accent-soft)' : 'transparent',
                color: menuOpen ? 'var(--w-accent)' : 'var(--w-muted)',
              }}
            >
              <ListMusic className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
