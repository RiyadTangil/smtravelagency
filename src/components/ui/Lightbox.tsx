'use client';

import React, { useEffect } from 'react';

export interface LightboxProps {
  url: string | null;
  alt?: string;
  closeLabel?: string;
  onClose: () => void;
}

export function Lightbox({
  url,
  alt = '',
  closeLabel = 'Close',
  onClose,
}: LightboxProps) {
  useEffect(() => {
    if (!url) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [url, onClose]);

  if (!url) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || closeLabel}
      onClick={onClose}
      className="fixed inset-0 z-90 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 font-display text-18 font-bold text-white transition hover:bg-orange-deep"
      >
        ✕
      </button>
      <img
        src={url}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[92vw] rounded-14 object-contain shadow-modal"
      />
    </div>
  );
}
