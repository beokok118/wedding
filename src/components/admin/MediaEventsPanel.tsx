'use client';

import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { EventItem, GalleryItem, LoveStoryItem, WeddingConfig } from '@/types/wedding';
import { MediaUploader } from './MediaUploader';

interface Props {
  config: WeddingConfig;
  onChange: (next: WeddingConfig) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

export function MediaEventsPanel({ config, onChange, onNotify }: Props) {
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const [bulkUploading, setBulkUploading] = useState(false);

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBulkUploading(true);
    const uploaded: GalleryItem[] = [];
    let failed = 0;
    let firstError = '';

    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data?.url) {
          uploaded.push({
            id: `gal-${Date.now()}-${uploaded.length}`,
            url: String(data.url),
            caption: '',
          });
        } else {
          failed += 1;
          if (!firstError && data?.error) firstError = String(data.error);
        }
      } catch {
        failed += 1;
      }
    }

    if (uploaded.length > 0) {
      onChange({ ...config, gallery: [...config.gallery, ...uploaded] });
      onNotify('success', `Đã thêm ${uploaded.length} ảnh vào Album. Nhớ bấm Lưu thay đổi!`);
    }
    if (failed > 0) {
      onNotify('error', firstError || `Không thể tải lên ${failed} ảnh.`);
    }
    setBulkUploading(false);
    if (multiInputRef.current) multiInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Events */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Sự kiện &amp; Lịch cưới ({config.events.length})
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Hiển thị thời gian, địa điểm tổ chức và nút chỉ đường Google Maps.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.sections.calendar}
                onChange={(e) =>
                  onChange({
                    ...config,
                    sections: { ...config.sections, calendar: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#b38b59]"
              />
              <span>Hiện Lịch &amp; Countdown</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.sections.events}
                onChange={(e) =>
                  onChange({
                    ...config,
                    sections: { ...config.sections, events: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#b38b59]"
              />
              <span>Hiện Sự kiện</span>
            </label>
            <button
              type="button"
              onClick={() => {
                const next: EventItem = {
                  id: `evt-${Date.now()}`,
                  title: 'Tiệc Cưới',
                  date: config.weddingDate,
                  time: '11:00',
                  venue: 'Tên nhà hàng / địa điểm',
                  address: 'Địa chỉ chi tiết',
                  mapUrl: '',
                  mapQuery: '',
                };
                onChange({ ...config, events: [...config.events, next] });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm sự kiện</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {config.events.map((evt, idx) => {
            const mapHref =
              evt.mapUrl?.trim() ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                evt.mapQuery || `${evt.venue} ${evt.address}`
              )}`;
            return (
              <div
                key={evt.id}
                className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#b38b59]">Sự kiện #{idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-stone-600 hover:text-[#b38b59] px-2 py-1 rounded hover:bg-white"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Thử bản đồ</span>
                    </a>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChange({ ...config, events: moveItem(config.events, idx, idx - 1) })
                      }
                      className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                      aria-label="Đưa lên trên"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.events.length - 1}
                      onClick={() =>
                        onChange({ ...config, events: moveItem(config.events, idx, idx + 1) })
                      }
                      className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                      aria-label="Đưa xuống dưới"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!window.confirm(`Xóa sự kiện "${evt.title}"?`)) return;
                        onChange({
                          ...config,
                          events: config.events.filter((e) => e.id !== evt.id),
                        });
                      }}
                      className="p-1 text-stone-400 hover:text-red-600"
                      aria-label="Xóa sự kiện"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">Tên lễ</label>
                    <input
                      type="text"
                      value={evt.title}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, title: e.target.value };
                        onChange({ ...config, events: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">Ngày</label>
                    <input
                      type="date"
                      value={evt.date}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, date: e.target.value };
                        onChange({ ...config, events: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">Giờ</label>
                    <input
                      type="text"
                      value={evt.time}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, time: e.target.value };
                        onChange({ ...config, events: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      Địa điểm / Nhà hàng
                    </label>
                    <input
                      type="text"
                      value={evt.venue}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, venue: e.target.value };
                        onChange({ ...config, events: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      Địa chỉ chi tiết
                    </label>
                    <input
                      type="text"
                      value={evt.address}
                      onChange={(e) => {
                        const copy = [...config.events];
                        copy[idx] = { ...evt, address: e.target.value };
                        onChange({ ...config, events: copy });
                      }}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Link Google Maps (tùy chọn — để trống sẽ tự tìm theo địa chỉ)
                  </label>
                  <input
                    type="text"
                    value={evt.mapUrl}
                    onChange={(e) => {
                      const copy = [...config.events];
                      copy[idx] = { ...evt, mapUrl: e.target.value };
                      onChange({ ...config, events: copy });
                    }}
                    placeholder="https://maps.google.com/..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gallery */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Album ảnh cưới ({config.gallery.length})
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Hỗ trợ tải nhiều ảnh cùng lúc và sắp xếp thứ tự hiển thị.
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.sections.gallery}
                onChange={(e) =>
                  onChange({
                    ...config,
                    sections: { ...config.sections, gallery: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#b38b59]"
              />
              <span>Hiển thị</span>
            </label>
            <input
              ref={multiInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleBulkUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={bulkUploading}
              onClick={() => multiInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 disabled:opacity-60"
            >
              {bulkUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>{bulkUploading ? 'Đang tải...' : 'Tải nhiều ảnh'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next: GalleryItem = {
                  id: `gal-${Date.now()}`,
                  url: '',
                  caption: '',
                };
                onChange({ ...config, gallery: [...config.gallery, next] });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm link ảnh</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {config.gallery.map((img, idx) => (
            <div
              key={img.id}
              className="rounded-xl border border-stone-200 bg-stone-50/50 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-600">Ảnh #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onChange({ ...config, gallery: moveItem(config.gallery, idx, idx - 1) })
                    }
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    aria-label="Đưa ảnh lên trước"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.gallery.length - 1}
                    onClick={() =>
                      onChange({ ...config, gallery: moveItem(config.gallery, idx, idx + 1) })
                    }
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    aria-label="Đưa ảnh ra sau"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm(`Xóa ảnh #${idx + 1} khỏi album?`)) return;
                      onChange({
                        ...config,
                        gallery: config.gallery.filter((g) => g.id !== img.id),
                      });
                    }}
                    className="p-1 text-stone-400 hover:text-red-600"
                    aria-label="Xóa ảnh"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <MediaUploader
                label="Link hoặc tải ảnh lên"
                value={img.url}
                onChange={(url) => {
                  const copy = [...config.gallery];
                  copy[idx] = { ...img, url };
                  onChange({ ...config, gallery: copy });
                }}
              />
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Chú thích ảnh
                </label>
                <input
                  type="text"
                  value={img.caption}
                  onChange={(e) => {
                    const copy = [...config.gallery];
                    copy[idx] = { ...img, caption: e.target.value };
                    onChange({ ...config, gallery: copy });
                  }}
                  placeholder="Tùy chọn"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#b38b59]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Love Story */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Câu chuyện tình yêu ({config.loveStory.length})
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Dòng thời gian kể lại hành trình quen nhau và cầu hôn.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.sections.loveStory}
                onChange={(e) =>
                  onChange({
                    ...config,
                    sections: { ...config.sections, loveStory: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#b38b59]"
              />
              <span>Hiển thị</span>
            </label>
            <button
              type="button"
              onClick={() => {
                const next: LoveStoryItem = {
                  id: `story-${Date.now()}`,
                  date: 'Tháng 01, 2025',
                  title: 'Cột mốc mới',
                  description: 'Kỷ niệm đáng nhớ của hai đứa...',
                  image: '',
                };
                onChange({ ...config, loveStory: [...config.loveStory, next] });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#b38b59] hover:bg-[#9c7647] text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm cột mốc</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {config.loveStory.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#b38b59]">Mốc #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onChange({ ...config, loveStory: moveItem(config.loveStory, idx, idx - 1) })
                    }
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    aria-label="Đưa mốc lên trên"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.loveStory.length - 1}
                    onClick={() =>
                      onChange({ ...config, loveStory: moveItem(config.loveStory, idx, idx + 1) })
                    }
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    aria-label="Đưa mốc xuống dưới"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm(`Xóa cột mốc "${item.title}"?`)) return;
                      onChange({
                        ...config,
                        loveStory: config.loveStory.filter((s) => s.id !== item.id),
                      });
                    }}
                    className="p-1 text-stone-400 hover:text-red-600"
                    aria-label="Xóa cột mốc"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Thời gian
                  </label>
                  <input
                    type="text"
                    value={item.date}
                    onChange={(e) => {
                      const copy = [...config.loveStory];
                      copy[idx] = { ...item, date: e.target.value };
                      onChange({ ...config, loveStory: copy });
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Tiêu đề
                  </label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const copy = [...config.loveStory];
                      copy[idx] = { ...item, title: e.target.value };
                      onChange({ ...config, loveStory: copy });
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Nội dung
                </label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const copy = [...config.loveStory];
                    copy[idx] = { ...item, description: e.target.value };
                    onChange({ ...config, loveStory: copy });
                  }}
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
                />
              </div>
              <MediaUploader
                label="Ảnh kỷ niệm"
                value={item.image}
                onChange={(image) => {
                  const copy = [...config.loveStory];
                  copy[idx] = { ...item, image };
                  onChange({ ...config, loveStory: copy });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
