import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAdminAuthenticated } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
  const base = path
    .basename(name, path.extname(name))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${Date.now()}-${base || 'media'}${ext}`;
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Chưa đăng nhập quản trị' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Không tìm thấy file tải lên' }, { status: 400 });
    }

    const isAllowed = file.type.startsWith('image/') || file.type.startsWith('audio/');
    if (!isAllowed) {
      return NextResponse.json(
        { error: 'Chỉ hỗ trợ tải lên file hình ảnh (JPG/PNG/WebP) hoặc nhạc (MP3/M4A/WAV)' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Dung lượng file vượt quá giới hạn 10MB' },
        { status: 400 }
      );
    }

    const filename = sanitizeFilename(file.name);

    if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      const blob = await put(`wedding/${filename}`, file, {
        access: 'public',
        addRandomSuffix: false,
      });
      return NextResponse.json({ url: blob.url, provider: 'vercel-blob' });
    }

    // Local development filesystem storage
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    try {
      await fs.mkdir(uploadsDir, { recursive: true });
      await fs.writeFile(path.join(uploadsDir, filename), buffer);
      return NextResponse.json({ url: `/uploads/${filename}`, provider: 'local' });
    } catch {
      return NextResponse.json(
        {
          error:
            'Môi trường hosting hiện tại không cho ghi file trực tiếp. Hãy kết nối Vercel Blob (BLOB_READ_WRITE_TOKEN) hoặc dán link URL ảnh/nhạc trực tiếp.',
        },
        { status: 400 }
      );
    }
  } catch (err) {
    console.error('[api/upload POST]', err);
    return NextResponse.json({ error: 'Tải file lên thất bại' }, { status: 500 });
  }
}
