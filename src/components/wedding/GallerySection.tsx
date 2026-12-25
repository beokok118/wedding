'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '@/types/wedding';
import { SectionHeading } from './OrnamentDivider';

export function GallerySection({ items }: { items: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length]);

  if (!items.length) return null;

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section className="px-6 py-16 wedding-paper">
      <SectionHeading
        eyebrow="Album Kỷ Niệm"
        title="Album Hình Cưới"
        subtitle="Chạm vào từng bức ảnh để xem trọn vẹn khoảnh khắc."
      />

      <div className="grid grid-cols-2 gap-3">
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: (idx % 4) * 0.06 }}
            onClick={() => setActiveIndex(idx)}
            className={`group relative overflow-hidden rounded-2xl border shadow-sm focus:outline-none ${
              idx % 3 === 0 ? 'aspect-[3/4]' : 'aspect-square'
            }`}
            style={{ borderColor: 'var(--w-border)' }}
          >
            <img
              src={item.url}
              alt={item.caption || `Ảnh cưới ${idx + 1}`}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {item.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2.5 text-left opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[11px] text-white line-clamp-1">{item.caption}</p>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            key="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Đóng ảnh"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex - 1 + items.length) % items.length);
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 sm:left-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % items.length);
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 sm:right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={activeItem.id}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full flex flex-col items-center"
            >
              <img
                src={activeItem.url}
                alt={activeItem.caption || 'Ảnh cưới'}
                className="max-h-[78vh] w-auto rounded-xl object-contain shadow-2xl"
              />
              <div className="mt-3 text-center text-white/85 text-sm">
                {activeItem.caption && <p>{activeItem.caption}</p>}
                <p className="text-xs text-white/55 mt-1">
                  {activeIndex + 1} / {items.length}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
