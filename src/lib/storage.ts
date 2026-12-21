import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export type StorageVisibility = 'public' | 'private';

const ALLOWED_MIMES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export interface SavedUpload {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  visibility: StorageVisibility;
}

export async function saveUploadedFile(
  file: File,
  folder: string,
  visibility: StorageVisibility = 'private'
): Promise<SavedUpload> {
  const ext = ALLOWED_MIMES[file.type];
  if (!ext) {
    throw new Error('Unsupported file format. Allowed: JPG, PNG, WebP, PDF.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('File exceeds 5 MB limit.');
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (visibility === 'public') {
    const dir = path.join(process.cwd(), 'public', 'uploads', safeFolder);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, uniqueName), buffer);
    return {
      url: `/uploads/${safeFolder}/${uniqueName}`,
      filename: uniqueName,
      mimeType: file.type,
      size: file.size,
      visibility,
    };
  }

  const dir = path.join(process.cwd(), 'storage', 'private', safeFolder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, uniqueName), buffer);
  return {
    url: `/api/v1/files/private/${safeFolder}/${uniqueName}`,
    filename: uniqueName,
    mimeType: file.type,
    size: file.size,
    visibility,
  };
}
