'use client';

import { buildVietQrUrl, VIETNAM_BANKS } from '@/lib/banks';
import type { BankInfo, WeddingConfig } from '@/types/wedding';
import { MediaUploader } from './MediaUploader';

interface Props {
  config: WeddingConfig;
  onChange: (next: WeddingConfig) => void;
}

function BankEditor({
  title,
  bank,
  onBankChange,
}: {
  title: string;
  bank: BankInfo;
  onBankChange: (next: BankInfo) => void;
}) {
  const qrUrl = buildVietQrUrl(bank);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
      <h4 className="text-sm font-semibold text-stone-900">{title}</h4>

      <div className="grid sm:grid-cols-[1fr_180px] gap-5 items-start">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Ngân hàng</label>
            <select
              value={bank.bankCode}
              onChange={(e) => {
                const found = VIETNAM_BANKS.find((b) => b.code === e.target.value);
                onBankChange({
                  ...bank,
                  bankCode: e.target.value,
                  bankName: found?.name || e.target.value,
                });
              }}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            >
              {VIETNAM_BANKS.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Số tài khoản</label>
              <input
                type="text"
                value={bank.accountNumber}
                onChange={(e) => onBankChange({ ...bank, accountNumber: e.target.value })}
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Tên chủ TK</label>
              <input
                type="text"
                value={bank.accountName}
                onChange={(e) => onBankChange({ ...bank, accountName: e.target.value })}
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Nội dung chuyển khoản mặc định
            </label>
            <input
              type="text"
              value={bank.note}
              onChange={(e) => onBankChange({ ...bank, note: e.target.value })}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
          </div>

          <MediaUploader
            label="Ảnh QR tự tải lên (tùy chọn — để trống sẽ tự tạo VietQR)"
            value={bank.customQrUrl}
            onChange={(url) => onBankChange({ ...bank, customQrUrl: url })}
            placeholder="Để trống để dùng VietQR động"
          />
        </div>

        {/* Live QR preview */}
        <div className="rounded-xl border border-stone-200 bg-[#faf7f2] p-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-2">
            Xem trước QR
          </p>
          {qrUrl ? (
            <img
              src={qrUrl}
              alt="Xem trước VietQR"
              className="w-full rounded-lg bg-white p-1.5 border border-stone-200"
            />
          ) : (
            <div className="py-10 text-[11px] text-stone-400">Nhập STK để xem QR</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function GiftQrTab({ config, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-stone-900">Hộp mừng cưới VietQR</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Mã QR được tạo miễn phí tự động qua chuẩn VietQR.io theo số tài khoản.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-700">
            <input
              type="checkbox"
              checked={config.sections.giftBox && config.gifts.enabled}
              onChange={(e) =>
                onChange({
                  ...config,
                  sections: { ...config.sections, giftBox: e.target.checked },
                  gifts: { ...config.gifts, enabled: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#b38b59]"
            />
            <span>Hiển thị hộp mừng cưới</span>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Tiêu đề</label>
            <input
              type="text"
              value={config.gifts.title}
              onChange={(e) =>
                onChange({ ...config, gifts: { ...config.gifts, title: e.target.value } })
              }
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Lời nhắn phụ</label>
            <input
              type="text"
              value={config.gifts.subtitle}
              onChange={(e) =>
                onChange({ ...config, gifts: { ...config.gifts, subtitle: e.target.value } })
              }
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
            />
          </div>
        </div>
      </div>

      <BankEditor
        title="Tài khoản Mừng Chú Rể"
        bank={config.gifts.groomBank}
        onBankChange={(groomBank) =>
          onChange({ ...config, gifts: { ...config.gifts, groomBank } })
        }
      />

      <BankEditor
        title="Tài khoản Mừng Cô Dâu"
        bank={config.gifts.brideBank}
        onBankChange={(brideBank) =>
          onChange({ ...config, gifts: { ...config.gifts, brideBank } })
        }
      />
    </div>
  );
}
