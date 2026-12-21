'use client';

import React, { useRef, useState } from 'react';

export interface FileDropzoneProps {
  label?: string;
  hint?: string;
  accept?: string;
  maxBytes?: number;
  uploading?: boolean;
  currentUrl?: string | null;
  onFileSelect: (file: File) => void;
  error?: string | null;
}

export function FileDropzone({
  label = 'Upload file',
  hint = 'JPG, PNG, WebP or PDF, up to 5 MB',
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  maxBytes = 5 * 1024 * 1024,
  uploading = false,
  currentUrl,
  onFileSelect,
  error,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localErr, setLocalErr] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (file.size > maxBytes) {
      setLocalErr('File exceeds 5 MB limit.');
      return;
    }
    setLocalErr(null);
    setFileName(file.name);
    onFileSelect(file);
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-12.5 font-semibold text-ink-muted">{label}</span>}
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-14 border border-dashed border-input bg-paper-soft px-4 py-4 text-center transition hover:border-orange hover:bg-orange-wash disabled:opacity-60"
      >
        <span className="font-display text-13.5 font-bold text-blue">
          {uploading ? 'Uploading…' : fileName ? `✓ ${fileName}` : 'Tap to choose file'}
        </span>
        <span className="text-11.5 text-muted">{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {currentUrl && (
        <a
          href={currentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start text-12 font-semibold text-blue hover:underline"
        >
          View current upload ↗
        </a>
      )}
      {(error || localErr) && (
        <span className="text-12 font-semibold text-red">{error || localErr}</span>
      )}
    </div>
  );
}
