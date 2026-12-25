import type { BankInfo } from '@/types/wedding';

export interface BankOption {
  code: string;
  name: string;
  fullName: string;
}

export const VIETNAM_BANKS: BankOption[] = [
  { code: 'VCB', name: 'Vietcombank', fullName: 'Ngân hàng TMCP Ngoại Thương Việt Nam' },
  { code: 'TCB', name: 'Techcombank', fullName: 'Ngân hàng TMCP Kỹ Thương Việt Nam' },
  { code: 'MB', name: 'MB Bank', fullName: 'Ngân hàng TMCP Quân Đội' },
  { code: 'BIDV', name: 'BIDV', fullName: 'Ngân hàng TMCP Đầu Tư và Phát Triển VN' },
  { code: 'ICB', name: 'VietinBank', fullName: 'Ngân hàng TMCP Công Thương Việt Nam' },
  { code: 'ACB', name: 'ACB', fullName: 'Ngân hàng TMCP Á Châu' },
  { code: 'VPB', name: 'VPBank', fullName: 'Ngân hàng TMCP Việt Nam Thịnh Vượng' },
  { code: 'TPB', name: 'TPBank', fullName: 'Ngân hàng TMCP Tiên Phong' },
  { code: 'STB', name: 'Sacombank', fullName: 'Ngân hàng TMCP Sài Gòn Thương Tín' },
  { code: 'VBA', name: 'Agribank', fullName: 'Ngân hàng Nông Nghiệp & PTNT Việt Nam' },
  { code: 'OCB', name: 'OCB', fullName: 'Ngân hàng TMCP Phương Đông' },
  { code: 'MSB', name: 'MSB', fullName: 'Ngân hàng TMCP Hàng Hải Việt Nam' },
  { code: 'SHB', name: 'SHB', fullName: 'Ngân hàng TMCP Sài Gòn - Hà Nội' },
  { code: 'VIB', name: 'VIB', fullName: 'Ngân hàng TMCP Quốc Tế Việt Nam' },
  { code: 'HDB', name: 'HDBank', fullName: 'Ngân hàng TMCP Phát Triển TP.HCM' },
  { code: 'EIB', name: 'Eximbank', fullName: 'Ngân hàng TMCP Xuất Nhập Khẩu VN' },
];

export function buildVietQrUrl(bank: BankInfo): string {
  if (bank.customQrUrl && bank.customQrUrl.trim()) {
    return bank.customQrUrl.trim();
  }
  const cleanAccount = bank.accountNumber.replace(/\s+/g, '');
  if (!bank.bankCode || !cleanAccount) {
    return '';
  }
  const params = new URLSearchParams();
  if (bank.note) params.set('addInfo', bank.note);
  if (bank.accountName) params.set('accountName', bank.accountName);
  const qs = params.toString();
  return `https://img.vietqr.io/image/${encodeURIComponent(bank.bankCode)}-${encodeURIComponent(cleanAccount)}-compact2.png${qs ? `?${qs}` : ''}`;
}
