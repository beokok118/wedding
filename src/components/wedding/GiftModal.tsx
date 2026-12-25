'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Gift, X } from 'lucide-react';
import { buildVietQrUrl } from '@/lib/banks';
import type { BankInfo, WeddingConfig } from '@/types/wedding';

interface GiftModalProps {
  open: boolean;
  onClose: () => void;
  config: WeddingConfig;
}

export function GiftModal({ open, onClose, config }: GiftModalProps) {
  const [tab, setTab] = useState<'groom' | 'bride'>('groom');
  const [copied, setCopied] = useState(false);

  const activeBank: BankInfo =
    tab === 'groom' ? config.gifts.groomBank : config.gifts.brideBank;
  const qrUrl = buildVietQrUrl(activeBank);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeBank.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="gift-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            key="gift-modal-card"
            initial={{ scale: 0.92, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 18 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--w-surface)',
              borderColor: 'var(--w-border)',
              color: 'var(--w-ink)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp mừng cưới"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border hover:opacity-75"
              style={{ borderColor: 'var(--w-border)', color: 'var(--w-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-5">
              <div
                className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--w-accent-soft)', color: 'var(--w-accent)' }}
              >
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl font-semibold">
                {config.gifts.title || 'Hộp Mừng Cưới'}
              </h3>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--w-muted)' }}>
                {config.gifts.subtitle}
              </p>
            </div>

            {/* Tabs */}
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-full mb-5"
              style={{ backgroundColor: 'var(--w-soft)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setTab('groom');
                  setCopied(false);
                }}
                className="rounded-full py-2 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: tab === 'groom' ? 'var(--w-accent)' : 'transparent',
                  color: tab === 'groom' ? 'var(--w-on-accent)' : 'var(--w-muted)',
                }}
              >
                Mừng Chú Rể
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('bride');
                  setCopied(false);
                }}
                className="rounded-full py-2 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: tab === 'bride' ? 'var(--w-accent)' : 'transparent',
                  color: tab === 'bride' ? 'var(--w-on-accent)' : 'var(--w-muted)',
                }}
              >
                Mừng Cô Dâu
              </button>
            </div>

            {/* QR Preview */}
            <div
              className="rounded-2xl border p-4 text-center"
              style={{ backgroundColor: 'var(--w-bg)', borderColor: 'var(--w-border)' }}
            >
              {qrUrl ? (
                <div className="mx-auto w-52 bg-white p-2 rounded-xl border border-stone-200 shadow-sm mb-3">
                  <img
                    src={qrUrl}
                    alt={`Mã QR ${activeBank.accountName}`}
                    className="w-full h-auto object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="py-10 text-xs" style={{ color: 'var(--w-muted)' }}>
                  Chưa cấu hình số tài khoản / mã QR
                </div>
              )}

              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--w-accent)' }}>
                {activeBank.bankName || activeBank.bankCode}
              </p>
              <p className="text-sm font-bold mt-1">{activeBank.accountName}</p>
              <p className="text-base font-mono font-bold tracking-wider mt-0.5">
                {activeBank.accountNumber || '—'}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2">
                {activeBank.accountNumber && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-transform active:scale-95"
                    style={{
                      backgroundColor: 'var(--w-accent)',
                      color: 'var(--w-on-accent)',
                    }}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã sao chép' : 'Copy STK'}</span>
                  </button>
                )}
                {qrUrl && (
                  <a
                    href={qrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold"
                    style={{
                      borderColor: 'var(--w-border)',
                      color: 'var(--w-ink)',
                      backgroundColor: 'var(--w-surface)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Mở ảnh QR</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
