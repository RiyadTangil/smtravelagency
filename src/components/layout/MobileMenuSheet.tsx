'use client';

import React from 'react';
import Link from 'next/link';

export interface NavItemDef {
  kind: 'section' | 'page' | 'book';
  id?: string;
  href?: string;
  key: string;
}

export function MobileMenuSheet({
  items,
  isHome,
  homeHref,
  cleanPath,
  nav,
  onClose,
  onQuickBook,
}: {
  items: NavItemDef[];
  isHome: boolean;
  homeHref: string;
  cleanPath: string;
  nav: Record<string, any>;
  onClose: () => void;
  onQuickBook: () => void;
}) {
  const rowCls =
    'flex items-center justify-between gap-3 border-b border-hairline-faint px-1 py-3.25 text-16 no-underline hover:text-orange';

  return (
    <div
      id="site-menu"
      className="flex flex-col gap-0.5 border-t border-hairline-soft bg-white px-fluid-14-20 pt-2.5 pb-4 md:hidden"
    >
      {items.map((item) => {
        if (item.kind === 'book') {
          return (
            <button
              key="book"
              type="button"
              onClick={onQuickBook}
              className={`${rowCls} cursor-pointer border-0 bg-transparent text-left font-bold text-orange-deep`}
            >
              {nav.sheet?.book || 'Book now'}
              <span aria-hidden="true" className="text-15 text-chevron">→</span>
            </button>
          );
        }

        const labelNode = (
          <>
            {nav.sheet?.[item.key] || nav[item.key] || item.key}
            <span aria-hidden="true" className="text-15 text-chevron">›</span>
          </>
        );

        if (item.kind === 'page' && item.href) {
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={cleanPath === item.href ? 'page' : undefined}
              className={`${rowCls} font-medium text-ink-deep aria-[current=page]:text-orange-deep`}
            >
              {labelNode}
            </Link>
          );
        }

        return isHome ? (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={onClose}
            className={`${rowCls} font-medium text-ink-deep`}
          >
            {labelNode}
          </a>
        ) : (
          <Link
            key={item.id}
            href={`${homeHref}#${item.id}`}
            onClick={onClose}
            className={`${rowCls} font-medium text-ink-deep`}
          >
            {labelNode}
          </Link>
        );
      })}
    </div>
  );
}
