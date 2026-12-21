'use client';

import React, { useEffect } from 'react';
import styles from './Modal.module.css';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeLabel?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  closeLabel = 'Close',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || closeLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={styles.backdrop}
    >
      <div className={`${styles.panel} ${styles[size]}`}>
        {title ? (
          <div className="mb-4 flex items-start justify-between gap-3 border-b border-hairline pb-3.5">
            <div>
              <h2 className="font-display text-20 font-extrabold text-ink">{title}</h2>
              {subtitle && <p className="mt-0.5 text-13 text-muted">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className={styles.closeBtn}
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={`${styles.closeBtn} sticky top-0 float-right z-10`}
          >
            ✕
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
