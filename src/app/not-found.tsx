import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#fff9fa] flex items-center justify-center p-6 text-center">
      <div className="max-w-sm space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fbe9ed] text-[#c97b8a]">
          <Heart className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#3a2d30]">
          Không tìm thấy thiệp cưới
        </h1>
        <p className="text-sm text-[#7c676c] leading-relaxed">
          Đường dẫn thiệp có thể đã được đổi tên, đang ở chế độ nháp hoặc không tồn tại.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#c97b8a] hover:bg-[#a65c6b] text-white px-6 py-2.5 text-xs font-semibold transition-colors"
          >
            Về trang thiệp chính
          </Link>
        </div>
      </div>
    </div>
  );
}
