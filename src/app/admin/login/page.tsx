'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Heart, Loader2, Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password) {
      setError('Vui lòng nhập mật khẩu quản trị.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Đăng nhập thất bại.');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Lỗi kết nối mạng.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f1ea] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#e3d8c8] shadow-xl p-8">
        <div className="text-center mb-7">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5ecde] text-[#b38b59]">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#2b2420]">
            Quản Trị Thiệp Cưới
          </h1>
          <p className="text-sm text-[#70635a] mt-1">
            Đăng nhập để cấu hình giao diện, ảnh, nhạc nền và danh sách RSVP.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#70635a] mb-1.5"
            >
              Mật khẩu quản trị
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#a39488] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                autoFocus
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#e3d8c8] bg-[#faf7f2] pl-10 pr-11 py-3 text-sm text-[#2b2420] outline-none focus:border-[#b38b59] focus:ring-2 focus:ring-[#b38b59]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8f7f73] hover:text-[#2b2420]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#b38b59] hover:bg-[#9c7647] text-white font-semibold py-3 text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Đang kiểm tra...' : 'Đăng nhập Admin'}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8c693c] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại trang thiệp cưới</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
