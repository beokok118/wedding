'use client';

import { useState } from 'react';
import { CalendarDays, Gift, Heart, MailOpen, MapPin, MessageSquareHeart, Sparkles } from 'lucide-react';
import type { WeddingConfig } from '@/types/wedding';
import { AmbientParticles } from '@/components/wedding/AmbientParticles';

interface LivePreviewPaneProps {
  config: WeddingConfig;
}

export function LivePreviewPane({ config }: LivePreviewPaneProps) {
  const [view, setView] = useState<'page' | 'opening'>('page');
  const formattedDate = config.weddingDate ? config.weddingDate.split('-').reverse().join(' · ') : '';

  return (
    <div className="flex flex-col items-center">
      {/* Preview Mode Switch */}
      <div className="mb-3 inline-flex rounded-full bg-stone-200/80 p-1 text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => setView('page')}
          className={`rounded-full px-3 py-1 transition-all ${
            view === 'page' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
          }`}
        >
          Nội dung thiệp
        </button>
        <button
          type="button"
          onClick={() => setView('opening')}
          className={`rounded-full px-3 py-1 transition-all ${
            view === 'opening' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
          }`}
        >
          Màn mở đầu
        </button>
      </div>

      {/* Smartphone Frame */}
      <div
        data-theme={config.theme}
        className="w-full max-w-[332px] rounded-[36px] border-[8px] border-stone-900 bg-stone-900 shadow-2xl overflow-hidden"
      >
        {/* Top notch bar */}
        <div className="h-5 bg-stone-900 flex items-center justify-center">
          <div className="h-2.5 w-16 rounded-full bg-stone-800" />
        </div>

        {/* Scrollable Screen with live Canvas falling effects preview */}
        <div className="relative h-[580px] overflow-hidden">
          <AmbientParticles
            effect={config.ambientEffect}
            density={config.ambientDensity}
            contained
          />
          <div
            className="h-full overflow-y-auto wedding-paper relative text-[var(--w-ink)]"
            style={{ scrollbarWidth: 'thin' }}
          >
          {view === 'opening' ? (
            <div className="h-full flex flex-col items-center justify-center p-5 text-center relative overflow-hidden">
              {config.openingStyle === 'curtain' && (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center text-white p-5"
                  style={{
                    background:
                      'linear-gradient(90deg, var(--w-curtain) 0%, color-mix(in srgb, var(--w-curtain) 85%, #000) 50%, var(--w-curtain) 100%)',
                  }}
                >
                  <p className="text-[9px] uppercase tracking-[0.28em] text-white/75 mb-2">
                    {config.hero.invitationHeading}
                  </p>
                  <div className="h-14 w-14 rounded-full border border-white/60 bg-white/10 flex items-center justify-center mb-3">
                    <span className="font-serif text-base font-semibold">
                      {config.couple.monogram || '❤'}
                    </span>
                  </div>
                  <p className="font-script text-3xl leading-tight">
                    {config.couple.groomName} &amp; {config.couple.brideName}
                  </p>
                  <p className="font-serif text-[11px] tracking-[0.22em] text-white/80 mt-1 mb-4">
                    {formattedDate}
                  </p>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold"
                    style={{ color: 'var(--w-curtain)' }}
                  >
                    <Sparkles className="w-3 h-3" />
                    Mở Thiệp Mời
                  </span>
                </div>
              )}

              {config.openingStyle === 'envelope' && (
                <div className="w-full flex flex-col items-center">
                  <p className="text-[9px] uppercase tracking-[0.24em] mb-4" style={{ color: 'var(--w-muted)' }}>
                    {config.hero.invitationHeading}
                  </p>
                  <div
                    className="relative w-full max-w-[240px] aspect-[4/3] rounded-xl border shadow-lg flex items-center justify-center p-3"
                    style={{
                      backgroundColor: 'var(--w-envelope-body)',
                      borderColor: 'var(--w-border)',
                    }}
                  >
                    <div
                      className="rounded-lg bg-white border p-3 text-center w-full shadow-sm"
                      style={{ borderColor: 'var(--w-border)' }}
                    >
                      <p className="font-script text-2xl" style={{ color: 'var(--w-ink)' }}>
                        {config.couple.groomName} &amp; {config.couple.brideName}
                      </p>
                      <p className="text-[10px] mt-1" style={{ color: 'var(--w-muted)' }}>
                        {formattedDate}
                      </p>
                    </div>
                    <div
                      className="absolute -bottom-3 h-10 w-10 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-serif font-bold text-white shadow"
                      style={{ backgroundColor: 'var(--w-accent)' }}
                    >
                      {config.couple.monogram || '❤'}
                    </div>
                  </div>
                  <span
                    className="mt-6 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold"
                    style={{ backgroundColor: 'var(--w-accent)', color: 'var(--w-on-accent)' }}
                  >
                    <MailOpen className="w-3 h-3" />
                    Chạm để mở thiệp
                  </span>
                </div>
              )}

              {config.openingStyle === 'editorial' && (
                <div className="absolute inset-0 bg-black flex items-end justify-center text-white">
                  {config.hero.image && (
                    <img
                      src={config.hero.image}
                      alt="Hero preview"
                      className="absolute inset-0 h-full w-full object-cover opacity-85"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />
                  <div className="relative z-10 p-5 text-center w-full">
                    <p className="text-[9px] uppercase tracking-[0.28em] text-white/80 mb-1">
                      {config.hero.subtitle}
                    </p>
                    <p className="font-script text-3xl leading-tight">
                      {config.couple.groomName} &amp; {config.couple.brideName}
                    </p>
                    <p className="text-[11px] tracking-[0.2em] text-white/85 mt-1 mb-3">
                      {formattedDate}
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-stone-900 px-4 py-1.5 text-[11px] font-semibold">
                      <Heart className="w-3 h-3 fill-current" style={{ color: 'var(--w-accent)' }} />
                      Mở Thiệp Mời
                    </span>
                  </div>
                </div>
              )}

              {config.openingStyle === 'none' && (
                <div className="p-4 text-center space-y-2">
                  <p className="text-xs font-semibold">Chế độ vào thẳng thiệp</p>
                  <p className="text-[11px]" style={{ color: 'var(--w-muted)' }}>
                    Khách sẽ thấy ngay ảnh bìa và tự động cuộn mượt sau 0.45 giây.
                  </p>
                  <button
                    type="button"
                    onClick={() => setView('page')}
                    className="rounded-full px-4 py-1.5 text-[11px] font-semibold"
                    style={{ backgroundColor: 'var(--w-accent)', color: 'var(--w-on-accent)' }}
                  >
                    Xem nội dung thiệp
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              {/* Hero */}
              <div className="relative h-72 w-full bg-stone-200 overflow-hidden">
                {config.hero.image && (
                  <img
                    src={config.hero.image}
                    alt="Hero"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35 flex flex-col justify-between p-4 text-white">
                  <p className="text-[8px] uppercase tracking-[0.3em] text-white/85">
                    {config.hero.subtitle || 'SAVE THE DATE'}
                  </p>
                  <div>
                    <p className="font-script text-3xl leading-tight">
                      {config.couple.groomName} &amp; {config.couple.brideName}
                    </p>
                    <p className="font-serif text-[11px] tracking-[0.2em] text-white/90 mt-0.5">
                      {formattedDate}
                    </p>
                  </div>
                </div>
              </div>

              {/* Couple */}
              {config.sections.couple && (
                <div className="p-4 space-y-3 border-b" style={{ borderColor: 'var(--w-border)' }}>
                  <p className="text-[8px] uppercase tracking-[0.25em] font-semibold" style={{ color: 'var(--w-accent)' }}>
                    Cô Dâu &amp; Chú Rể
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className="rounded-xl border p-2 text-center"
                      style={{ backgroundColor: 'var(--w-surface)', borderColor: 'var(--w-border)' }}
                    >
                      {config.couple.groomImage && (
                        <img
                          src={config.couple.groomImage}
                          alt="Groom"
                          className="mx-auto h-16 w-14 rounded-t-full object-cover object-top mb-1.5"
                        />
                      )}
                      <p className="font-script text-sm font-semibold truncate">{config.couple.groomName}</p>
                      <p className="text-[9px] truncate" style={{ color: 'var(--w-muted)' }}>
                        {config.families.groomFather}
                      </p>
                    </div>
                    <div
                      className="rounded-xl border p-2 text-center"
                      style={{ backgroundColor: 'var(--w-surface)', borderColor: 'var(--w-border)' }}
                    >
                      {config.couple.brideImage && (
                        <img
                          src={config.couple.brideImage}
                          alt="Bride"
                          className="mx-auto h-16 w-14 rounded-t-full object-cover object-top mb-1.5"
                        />
                      )}
                      <p className="font-script text-sm font-semibold truncate">{config.couple.brideName}</p>
                      <p className="text-[9px] truncate" style={{ color: 'var(--w-muted)' }}>
                        {config.families.brideFather}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Calendar mini */}
              {config.sections.calendar && (
                <div className="px-4 py-3 flex items-center justify-center gap-2 border-b" style={{ backgroundColor: 'var(--w-soft)', borderColor: 'var(--w-border)' }}>
                  <CalendarDays className="w-3.5 h-3.5" style={{ color: 'var(--w-accent)' }} />
                  <span className="text-[11px] font-semibold">
                    {formattedDate} · {config.weddingTime}
                  </span>
                </div>
              )}

              {/* Events */}
              {config.sections.events && config.events.length > 0 && (
                <div className="p-4 space-y-2 border-b" style={{ borderColor: 'var(--w-border)' }}>
                  <p className="text-[8px] uppercase tracking-[0.25em] font-semibold" style={{ color: 'var(--w-accent)' }}>
                    Sự Kiện ({config.events.length})
                  </p>
                  {config.events.slice(0, 2).map((evt) => (
                    <div
                      key={evt.id}
                      className="rounded-xl border p-2.5 text-left"
                      style={{ backgroundColor: 'var(--w-surface)', borderColor: 'var(--w-border)' }}
                    >
                      <p className="text-[10px] font-bold" style={{ color: 'var(--w-accent)' }}>
                        {evt.title}
                      </p>
                      <p className="text-[10px] font-semibold mt-0.5 truncate">{evt.venue}</p>
                      <p className="text-[9px] flex items-center gap-1 mt-0.5 truncate" style={{ color: 'var(--w-muted)' }}>
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{evt.address}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Love story */}
              {config.sections.loveStory && config.loveStory.length > 0 && (
                <div className="p-3 border-b text-[10px]" style={{ backgroundColor: 'var(--w-soft)', borderColor: 'var(--w-border)' }}>
                  <span className="font-semibold" style={{ color: 'var(--w-accent)' }}>
                    Chuyện tình yêu:
                  </span>{' '}
                  {config.loveStory.length} cột mốc đang hiển thị
                </div>
              )}

              {/* Gallery */}
              {config.sections.gallery && config.gallery.length > 0 && (
                <div className="p-4 space-y-2 border-b" style={{ borderColor: 'var(--w-border)' }}>
                  <p className="text-[8px] uppercase tracking-[0.25em] font-semibold" style={{ color: 'var(--w-accent)' }}>
                    Album ảnh ({config.gallery.length})
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {config.gallery.slice(0, 6).map((g) => (
                      <div key={g.id} className="aspect-square rounded-lg overflow-hidden bg-stone-200">
                        {g.url && <img src={g.url} alt="" className="h-full w-full object-cover" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Interactive Badges */}
              <div className="p-4 flex flex-wrap justify-center gap-1.5 border-b" style={{ borderColor: 'var(--w-border)' }}>
                {config.sections.rsvp && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold"
                    style={{ backgroundColor: 'var(--w-accent)', color: 'var(--w-on-accent)' }}
                  >
                    <Heart className="w-2.5 h-2.5 fill-current" /> RSVP Bật
                  </span>
                )}
                {config.sections.wishes && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold border"
                    style={{ borderColor: 'var(--w-accent)', color: 'var(--w-accent)' }}
                  >
                    <MessageSquareHeart className="w-2.5 h-2.5" /> Lời chúc Bật
                  </span>
                )}
                {config.sections.giftBox && config.gifts.enabled && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold"
                    style={{ backgroundColor: 'var(--w-accent-soft)', color: 'var(--w-accent-dark)' }}
                  >
                    <Gift className="w-2.5 h-2.5" /> Mừng cưới Bật
                  </span>
                )}
                {!config.sections.wishes && (
                  <span className="rounded-full px-2.5 py-1 text-[9px] bg-stone-100 text-stone-500">
                    Lời chúc: Đang ẩn
                  </span>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 space-y-2">
                <p className="font-script text-2xl" style={{ color: 'var(--w-accent)' }}>
                  {config.footer.thankYouTitle || 'Lời Cảm Ơn'}
                </p>
                <p className="text-[9px] leading-relaxed" style={{ color: 'var(--w-muted)' }}>
                  {config.footer.thankYouMessage}
                </p>
                {config.footer.closingImage && (
                  <img
                    src={config.footer.closingImage}
                    alt="Closing"
                    className="w-full h-36 object-cover rounded-xl mt-2"
                  />
                )}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-[11px] text-stone-500 text-center">
        Xem trước thay đổi tức thì (chưa lưu sẽ chưa cập nhật lên trang thật)
      </p>
    </div>
  );
}
