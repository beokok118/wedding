'use client';

import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';

interface ChangePasswordCardProps {
  onPasswordChanged: () => void;
}

export function ChangePasswordCard({ onPasswordChanged }: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể đổi mật khẩu.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Đã đổi mật khẩu quản trị thành công và mã hóa an toàn!');
      onPasswordChanged();
    } catch {
      setError('Lỗi kết nối mạng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-stone-900">Bảo mật &amp; Đổi mật khẩu</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Mật khẩu mới được mã hóa an toàn (scrypt + salt) lưu trực tiếp trong database, không
              cần redeploy Vercel.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] font-medium text-stone-600 hover:bg-stone-50 shrink-0"
        >
          {showAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showAll ? 'Ẩn' : 'Hiện'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">Mật khẩu hiện tại</label>
          <input
            type={showAll ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Mật khẩu mới (≥ 8 ký tự)
          </label>
          <input
            type={showAll ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">Nhập lại mật khẩu mới</label>
          <input
            type={showAll ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-[#b38b59]"
          />
        </div>

        <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-xs">
            {error && <span className="text-red-600">{error}</span>}
            {success && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {success}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2b2420] hover:bg-stone-800 text-white px-4 py-2 text-xs font-semibold disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Cập nhật mật khẩu</span>
          </button>
        </div>
      </form>
    </div>
  );
}
