'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Music2, Play, Square, Upload, Volume2 } from 'lucide-react';
import type {
  AmbientDensity,
  AmbientEffect,
  AutoScrollSpeed,
  OpeningStyle,
  ThemeId,
  WeddingConfig,
  WeddingMusicPresetId,
} from '@/types/wedding';
import { normalizeAmbientEffect } from '@/components/wedding/AmbientParticles';
import { WEDDING_MUSIC_PRESETS, WeddingMusicEngine } from '@/lib/wedding-music';
import { MediaUploader } from './MediaUploader';

interface Props {
  config: WeddingConfig;
  onChange: (next: WeddingConfig) => void;
}

const THEMES: Array<{
  id: ThemeId;
  name: string;
  desc: string;
  colors: [string, string, string];
}> = [
  {
    id: 'editorial',
    name: 'Trắng Kem Editorial',
    desc: 'Phong cách tạp chí tối giản, ấm áp và sang trọng',
    colors: ['#faf7f2', '#b38b59', '#2b2420'],
  },
  {
    id: 'traditional',
    name: 'Đỏ Truyền Thống',
    desc: 'Đỏ rượu & vàng kim cổ điển, nổi bật đậm chất Á Đông',
    colors: ['#fdf7f0', '#7e191b', '#c9a24b'],
  },
  {
    id: 'pastel',
    name: 'Hồng Pastel Lãng Mạn',
    desc: 'Nhẹ nhàng, ngọt ngào, tinh tế cho tiệc cưới trẻ trung',
    colors: ['#fff9fa', '#c97b8a', '#3a2d30'],
  },
];

const OPENINGS: Array<{ id: OpeningStyle; name: string; desc: string }> = [
  { id: 'envelope', name: 'Phong Bì Sáp', desc: 'Chạm dấu sáp mở nắp phong bì, rút thiệp lên' },
  { id: 'curtain', name: 'Rèm Mở Sân Khấu', desc: 'Hai cánh rèm nhung tách sang hai bên điện ảnh' },
  { id: 'editorial', name: 'Bìa Tạp Chí', desc: 'Ảnh full màn hình kèm tên khách & nút mở thiệp' },
  { id: 'none', name: 'Vào Thẳng Thiệp', desc: 'Bỏ qua màn mở đầu, hiển thị ngay trang chính' },
];

const EFFECTS: Array<{
  id: AmbientEffect;
  name: string;
  desc: string;
  dot: string;
}> = [
  { id: 'sakura', name: 'Hoa anh đào', desc: 'Cánh hoa hồng phấn rơi xoáy 3D', dot: '#f8b4c4' },
  { id: 'rose-petals', name: 'Cánh hoa hồng', desc: 'Đỏ nhung lãng mạn, sang trọng', dot: '#c9384a' },
  { id: 'snow', name: 'Tuyết trắng', desc: 'Bông tuyết pha lê & hạt sáng mùa đông', dot: '#dbeafe' },
  { id: 'hearts', name: 'Trái tim bay', desc: 'Tim hồng ngọt ngào bay nhẹ lên cao', dot: '#e86f88' },
  { id: 'gold-glitter', name: 'Kim tuyến vàng', desc: 'Sao vàng & bokeh lấp lánh tiệc tối', dot: '#e5be67' },
  { id: 'confetti', name: 'Pháo giấy cưới', desc: 'Ruy-băng ánh kim rộn ràng chúc mừng', dot: '#d9b15f' },
  { id: 'butterflies', name: 'Bướm ánh sáng', desc: 'Đàn bướm phát sáng vỗ cánh bay lượn', dot: '#e6c6f5' },
  { id: 'none', name: 'Tắt hiệu ứng', desc: 'Giữ nền tối giản không chuyển động', dot: '#d6d3d1' },
];

const DENSITY_OPTIONS: Array<{ id: AmbientDensity; label: string }> = [
  { id: 'light', label: 'Nhẹ (Tinh tế)' },
  { id: 'medium', label: 'Vừa (Đẹp mắt)' },
  { id: 'rich', label: 'Dày (Rực rỡ)' },
];

export function ThemeMusicTab({ config, onChange }: Props) {
  const previewEngineRef = useRef<WeddingMusicEngine | null>(null);
  const [previewingId, setPreviewingId] = useState<WeddingMusicPresetId | null>(null);

  const volume = config.music.volume ?? 0.75;

  useEffect(() => {
    previewEngineRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    return () => {
      previewEngineRef.current?.dispose();
      previewEngineRef.current = null;
    };
  }, []);

  const stopPreview = () => {
    previewEngineRef.current?.stop();
    setPreviewingId(null);
  };

  const togglePreview = (presetId: WeddingMusicPresetId) => {
    if (previewingId === presetId) {
      stopPreview();
      return;
    }
    if (!previewEngineRef.current) {
      previewEngineRef.current = new WeddingMusicEngine();
    }
    previewEngineRef.current.play(presetId, volume);
    setPreviewingId(presetId);
  };

  return (
    <div className="space-y-6">
      {/* Theme selector */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-stone-900">Chủ đề màu sắc (Theme)</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Đổi ngay bảng màu toàn bộ thiệp mời và màn hình mở đầu.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const active = config.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange({ ...config, theme: t.id })}
                className={`text-left rounded-xl border p-3.5 transition-all ${
                  active
                    ? 'border-[#b38b59] bg-[#fbf7f0] ring-2 ring-[#b38b59]/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2.5">
                  {t.colors.map((c) => (
                    <span
                      key={c}
                      className="h-5 w-5 rounded-full border border-black/10"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <p className="text-sm font-semibold text-stone-900">{t.name}</p>
                <p className="text-[11px] text-stone-500 mt-0.5">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Opening animation */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-stone-900">Hiệu ứng mở thiệp</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Trải nghiệm đầu tiên khi khách mời bấm vào đường link.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {OPENINGS.map((o) => {
            const active = config.openingStyle === o.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => onChange({ ...config, openingStyle: o.id })}
                className={`text-left rounded-xl border p-3.5 transition-all ${
                  active
                    ? 'border-[#b38b59] bg-[#fbf7f0] ring-2 ring-[#b38b59]/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <p className="text-sm font-semibold text-stone-900">{o.name}</p>
                <p className="text-[11px] text-stone-500 mt-0.5">{o.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="pt-2 space-y-3">
          <div>
            <p className="text-xs font-semibold text-stone-800">
              Hiệu ứng rơi nền (60fps Canvas)
            </p>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Xem trước trực tiếp trên khung điện thoại bên phải.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {EFFECTS.map((ef) => {
              const currentNormalized = normalizeAmbientEffect(config.ambientEffect);
              const active =
                ef.id === 'none'
                  ? currentNormalized === 'none'
                  : currentNormalized === ef.id;
              return (
                <button
                  key={ef.id}
                  type="button"
                  onClick={() => onChange({ ...config, ambientEffect: ef.id })}
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'border-[#b38b59] bg-[#fbf7f0] ring-2 ring-[#b38b59]/20'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: ef.dot }}
                    />
                    <span className="text-xs font-semibold text-stone-900 truncate">{ef.name}</span>
                  </div>
                  <p className="text-[10px] text-stone-500 leading-snug">{ef.desc}</p>
                </button>
              );
            })}
          </div>

          {normalizeAmbientEffect(config.ambientEffect) !== 'none' && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-stone-600 mr-1">Mật độ rơi:</span>
              {DENSITY_OPTIONS.map((d) => {
                const active = (config.ambientDensity || 'medium') === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onChange({ ...config, ambientDensity: d.id })}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#b38b59] bg-[#b38b59] text-white'
                        : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-stone-100 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-stone-800">
                Tự động chạy thiệp (Auto-Scroll)
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Thiệp tự động cuộn mượt sau khi khách mở. Tự tạm dừng khi khách chạm/cuộn tay.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-700 shrink-0">
              <input
                type="checkbox"
                checked={config.autoScroll?.enabled !== false}
                onChange={(e) =>
                  onChange({
                    ...config,
                    autoScroll: {
                      enabled: e.target.checked,
                      speed: config.autoScroll?.speed || 'medium',
                    },
                  })
                }
                className="h-4 w-4 accent-[#b38b59]"
              />
              <span>Bật auto chạy</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-stone-600 mr-1">Tốc độ:</span>
            {(
              [
                { id: 'slow', label: 'Chậm (Thơ mộng)' },
                { id: 'medium', label: 'Vừa (Chuẩn CineLove)' },
                { id: 'fast', label: 'Nhanh' },
              ] as Array<{ id: AutoScrollSpeed; label: string }>
            ).map((sp) => {
              const active = (config.autoScroll?.speed || 'medium') === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      autoScroll: {
                        enabled: config.autoScroll?.enabled !== false,
                        speed: sp.id,
                      },
                    })
                  }
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#b38b59] bg-[#b38b59] text-white'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {sp.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Music Settings */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">Nhạc nền đám cưới</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Chọn từ kho 5 bản nhạc lễ đường có sẵn hoặc tải lên / chèn file MP3 riêng của bạn.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-700 shrink-0">
            <input
              type="checkbox"
              checked={config.music.enabled}
              onChange={(e) => {
                if (!e.target.checked) stopPreview();
                onChange({ ...config, music: { ...config.music, enabled: e.target.checked } });
              }}
              className="h-4 w-4 accent-[#b38b59]"
            />
            <span>Bật nhạc</span>
          </label>
        </div>

        {/* Source mode tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => {
              const selectedPreset =
                WEDDING_MUSIC_PRESETS.find((p) => p.id === config.music.presetId) ||
                WEDDING_MUSIC_PRESETS[0];
              onChange({
                ...config,
                music: {
                  ...config.music,
                  mode: 'builtin',
                  presetId: selectedPreset.id,
                  title: selectedPreset.title,
                },
              });
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              config.music.mode === 'builtin'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>Kho nhạc đám cưới chọn sẵn</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopPreview();
              onChange({
                ...config,
                music: {
                  ...config.music,
                  mode: 'url',
                },
              });
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              config.music.mode === 'url'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Tải lên MP3 / Link nhạc riêng</span>
          </button>
        </div>

        {/* Builtin Preset Cards */}
        {config.music.mode === 'builtin' ? (
          <div className="grid sm:grid-cols-2 gap-2.5">
            {WEDDING_MUSIC_PRESETS.map((preset) => {
              const isSelected = (config.music.presetId || 'canon-in-d') === preset.id;
              const isPreviewing = previewingId === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() =>
                    onChange({
                      ...config,
                      music: {
                        ...config.music,
                        mode: 'builtin',
                        presetId: preset.id,
                        title: preset.title,
                      },
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onChange({
                        ...config,
                        music: {
                          ...config.music,
                          mode: 'builtin',
                          presetId: preset.id,
                          title: preset.title,
                        },
                      });
                    }
                  }}
                  className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#b38b59] bg-[#fbf7f0] ring-2 ring-[#b38b59]/20'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {preset.title}
                      </p>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#b38b59] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500">{preset.subtitle}</p>
                    <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                      {preset.mood}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePreview(preset.id);
                    }}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      isPreviewing
                        ? 'bg-[#b38b59] text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {isPreviewing ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>Dừng</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Nghe thử</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Tên bài hát hiển thị trên thiệp
              </label>
              <input
                type="text"
                value={config.music.title}
                onChange={(e) =>
                  onChange({ ...config, music: { ...config.music, title: e.target.value } })
                }
                placeholder="VD: Beautiful In White — Piano Cover with Strings"
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
              />
            </div>

            <MediaUploader
              label="File nhạc MP3 / Link nhạc (hoặc đường dẫn /audio/...)"
              accept="audio"
              value={config.music.url}
              onChange={(url) => onChange({ ...config, music: { ...config.music, url } })}
              placeholder="/audio/beautiful-in-white.mp3 hoặc https://..."
            />

            {config.music.url?.trim() && (
              <div className="rounded-xl bg-[#faf7f2] border border-stone-200 p-3 space-y-1.5">
                <p className="text-[11px] font-medium text-stone-600">Nghe thử file nhạc:</p>
                <audio controls src={config.music.url} className="w-full h-9" />
              </div>
            )}

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[11px] text-amber-900 leading-relaxed">
              <strong>Mẹo deploy Vercel miễn phí (không cần Blob):</strong> Bạn chép file MP3
              (ví dụ <code>beautiful-in-white.mp3</code>) trực tiếp vào thư mục{' '}
              <code>public/audio/</code> trong dự án, rồi điền ô link ở trên là{' '}
              <code>/audio/beautiful-in-white.mp3</code>. Vercel sẽ phục vụ file qua CDN miễn phí
              và phát cực mượt!
            </div>
          </div>
        )}

        {/* Volume & Guest Switcher Controls */}
        <div className="pt-3 border-t border-stone-100 grid sm:grid-cols-2 gap-4 items-center">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-4 h-4 text-[#b38b59] shrink-0" />
            <span className="text-xs font-medium text-stone-700 whitespace-nowrap">
              Âm lượng mặc định
            </span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) =>
                onChange({
                  ...config,
                  music: { ...config.music, volume: parseFloat(e.target.value) },
                })
              }
              className="flex-1 h-1.5 accent-[#b38b59] cursor-pointer"
            />
            <span className="text-xs tabular-nums text-stone-600 w-9 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-stone-700 sm:justify-end">
            <input
              type="checkbox"
              checked={config.music.allowGuestSwitch ?? true}
              onChange={(e) =>
                onChange({
                  ...config,
                  music: { ...config.music, allowGuestSwitch: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#b38b59]"
            />
            <span>Cho phép khách mời đổi bài trên trang thiệp</span>
          </label>
        </div>
      </div>
    </div>
  );
}
