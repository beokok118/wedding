'use client';

import { useRef, useState } from 'react';
import { Loader2, Music, Upload } from 'lucide-react';

interface MediaUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: 'image' | 'audio';
  placeholder?: string;
}

export function MediaUploader({
  label,
  value,
  onChange,
  accept = 'image',
  placeholder = 'https://... hoặc bấm Tải file',
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Tải file thất bại.');
        return;
      }
      if (data?.url) {
        onChange(String(data.url));
      }
    } catch {
      setError('Không thể kết nối API tải file.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-stone-700">{label}</label>
      <div className="flex items-center gap-2">
        <div className="h-10 w-10 rounded-lg border border-stone-200 bg-stone-50 overflow-hidden shrink-0 flex items-center justify-center">
          {value && accept === 'image' ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : accept === 'audio' ? (
            <Music className="w-4 h-4 text-stone-400" />
          ) : (
            <span className="text-[10px] text-stone-400">No img</span>
          )}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800 outline-none focus:border-[#b38b59]"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept === 'image' ? 'image/*' : 'audio/*'}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-3 py-2 text-xs font-medium text-stone-700 shrink-0 transition-colors disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>{uploading ? 'Đang tải...' : 'Tải lên'}</span>
        </button>
      </div>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
