'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { Lightbox, Modal } from '@/components/ui';
import { initialsOf } from '@/lib/format';

const FULL_MUSTANG_REVIEW =
  'ভবঘুরে হলিডেজ-এর সাথে মুস্তাং ভ্রমণের এক অবিস্মরণীয় অভিজ্ঞতা!\nযারা হিমালয়ের কোলে ঘেরা শান্ত, নিস্তব্ধ ও মায়াবী প্রকৃতি আর অ্যাডভেঞ্চার ভালোবাসেন, তাদের জন্য মুস্তাং এক কথায় স্বর্গরাজ্য। ট্যুরের একদম শুরু থেকে শেষ পর্যন্ত তাদের আয়োজন ছিল অত্যন্ত গোছানো এবং পেশাদার। জোমসোম, কাগবেনী, মুক্তিনাথ মন্দির আর দুম্বা লেকের মতো দারুণ সব স্পটগুলো আমরা খুব রিল্যাক্সে ঘুরে দেখেছি।';

function normalizeQuote(q?: string): string {
  if (!q) return '';
  return q.startsWith('$1') ? FULL_MUSTANG_REVIEW : q;
}

export function ReviewCards({ items, packageSlug }: { items?: any[]; packageSlug?: string }) {
  const { siteContent, reviews: ctxReviews, messages } = useSite();
  const rMsg = messages.reviews || {};
  const source = items || ctxReviews || siteContent.reviews || [];
  const filtered = packageSlug
    ? source.filter((r: any) => !r.packageSlug || r.packageSlug === packageSlug)
    : source;

  const [page, setPage] = useState(0);
  const [lightbox, setLightbox] = useState<{ url: string; alt: string } | null>(null);
  const [expanded, setExpanded] = useState<any | null>(null);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);

  return (
    <>
      <div className="grid gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((rev: any, idx: number) => {
          const name = rev.reviewerName || rev.name || 'Traveller';
          const quote = normalizeQuote(rev.quote || rev.text);
          const tripLabel = rev.tripLabel || rev.trip || '';
          const rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));

          return (
            <figure
              key={rev.id || rev._id || idx}
              data-testid="review-card"
              className="m-0 flex min-w-0 flex-col gap-3 rounded-20 border border-hairline bg-white p-6"
            >
              <div className="text-16 tracking-stars text-orange">{'★'.repeat(rating)}</div>
              <blockquote className="m-0 line-clamp-5 text-14.5 leading-1.7 whitespace-pre-line text-ink-body">
                “{quote}”
              </blockquote>
              {quote.length > 260 && (
                <button
                  type="button"
                  onClick={() => setExpanded({ name, quote, tripLabel, rating })}
                  className="-mt-1 cursor-pointer self-start border-0 bg-transparent p-0 font-display text-12.5 font-semibold text-blue hover:text-orange"
                >
                  {rMsg.readMore || 'Read more'} →
                </button>
              )}
              {rev.photos?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {rev.photos.map((p: any, pIdx: number) => {
                    const thumb = p.thumb || p.thumbnailUrl || p.url;
                    const large = p.large || p.imageUrl || p.url || thumb;
                    const alt = p.alt || `Photo by ${name}`;
                    return (
                      <button
                        key={large || pIdx}
                        type="button"
                        onClick={() => setLightbox({ url: large, alt })}
                        className="size-18 cursor-pointer overflow-hidden rounded-10 border border-hairline bg-paper-alt p-0 hover:border-orange"
                      >
                        <img src={thumb} alt={alt} loading="lazy" className="size-full object-cover" />
                      </button>
                    );
                  })}
                </div>
              )}
              <figcaption className="mt-auto flex items-center gap-3 border-t border-hairline-faint pt-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-135/srgb from-blue to-orange font-display text-13 font-extrabold text-white">
                  {initialsOf(name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="text-14 font-bold text-ink-deep">{name}</strong>
                    {rev.verified !== false && (
                      <span className="rounded-pill bg-green-tint px-2 py-0.5 text-11 font-semibold text-green">
                        ✓ {rMsg.verified || 'Verified'}
                      </span>
                    )}
                  </div>
                  <span className="block truncate text-12 text-muted">{tripLabel}</span>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="cursor-pointer rounded-pill border border-hairline bg-white px-4 py-1.5 font-display text-13 font-semibold disabled:opacity-45"
          >
            ← {rMsg.previous || 'Previous'}
          </button>
          <span className="font-display text-13 font-semibold text-muted">
            {safePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="cursor-pointer rounded-pill border border-hairline bg-white px-4 py-1.5 font-display text-13 font-semibold disabled:opacity-45"
          >
            {rMsg.next || 'Next'} →
          </button>
        </div>
      )}

      <Modal open={!!expanded} onClose={() => setExpanded(null)} title={expanded?.name} subtitle={expanded?.tripLabel}>
        {expanded && (
          <div className="flex flex-col gap-3">
            <div className="text-16 tracking-stars text-orange">{'★'.repeat(expanded.rating)}</div>
            <blockquote className="m-0 text-15 leading-1.75 whitespace-pre-line text-ink-body">
              “{expanded.quote}”
            </blockquote>
          </div>
        )}
      </Modal>

      <Lightbox url={lightbox?.url || null} alt={lightbox?.alt} onClose={() => setLightbox(null)} />
    </>
  );
}
