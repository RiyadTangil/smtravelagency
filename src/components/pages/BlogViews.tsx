'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { Badge, SectionHeading } from '@/components/ui';

export function BlogListPageView() {
  const { locale, messages, siteContent } = useSite();
  const posts = siteContent.posts || [];
  const bMsg = messages.blog || {};
  const prefix = locale === 'en' ? '/en' : '';

  return (
    <PublicPageShell pathname="/blog">
      <div className="mx-auto flex max-w-site flex-col gap-8 px-section-x py-section-y">
        <Link href={prefix || '/'} className="text-14 font-semibold text-blue hover:text-orange">
          ← {messages.common?.backToHome || 'Back to home'}
        </Link>
        <SectionHeading
          heading={locale === 'bn' ? 'ভ্রমণ গাইড ও ব্লগ' : 'Travel Guides & Stories'}
          sub={
            locale === 'bn'
              ? 'ভিসা টিপস, খরচের হিসাব এবং গন্তব্য গাইড।'
              : 'Practical route guides, visa checklists and honest cost breakdowns from our tour hosts.'
          }
        />

        {posts.length === 0 ? (
          <div className="rounded-18 border border-hairline bg-white p-10 text-center text-muted">
            No articles published yet.
          </div>
        ) : (
          <div className="grid-auto-fill-320 grid gap-5.5">
            {posts.map((post: any) => (
              <article
                key={post.slug}
                className="flex flex-col overflow-hidden rounded-20 border border-hairline bg-white shadow-card-soft transition hover:-translate-y-1"
              >
                {post.coverUrl && (
                  <img src={post.coverUrl} alt={post.title} className="h-48 w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col gap-2.5 p-5.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="orangeTint">{post.category || 'Travel Guide'}</Badge>
                    <span className="text-12 text-muted">{post.readingMinutes || 4} min read</span>
                  </div>
                  <h2 className="font-display text-19 leading-1.3 font-bold text-ink">
                    <Link href={`${prefix}/blog/${post.slug}`} className="hover:text-blue">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="line-clamp-3 text-14 text-muted">{post.excerpt}</p>
                  <Link
                    href={`${prefix}/blog/${post.slug}`}
                    className="mt-auto pt-2 font-display text-13 font-bold text-blue hover:text-orange"
                  >
                    {bMsg.readMore || 'Read the full post →'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PublicPageShell>
  );
}

export function BlogPostPageView({ slug }: { slug: string }) {
  const { locale, messages, siteContent } = useSite();
  const posts = siteContent.posts || [];
  const post = posts.find((p: any) => p.slug === slug) || posts[0];
  const prefix = locale === 'en' ? '/en' : '';

  if (!post) return null;

  return (
    <PublicPageShell pathname={`/blog/${slug}`}>
      <article className="mx-auto flex max-w-narrow flex-col gap-5 px-section-x py-section-y">
        <Link href={`${prefix}/blog`} className="text-14 font-semibold text-blue hover:text-orange">
          {messages.blog?.backToNews || '← All news & guides'}
        </Link>
        <div className="flex items-center gap-2.5">
          <Badge tone="orangeTint">{post.category || 'Guide'}</Badge>
          <span className="text-12.5 text-muted">{post.readingMinutes || 4} min read</span>
        </div>
        <h1 className="font-display text-fluid-30-42 leading-1.18 font-bold">{post.title}</h1>
        {post.coverUrl && (
          <img src={post.coverUrl} alt={post.title} className="max-h-96 w-full rounded-20 object-cover shadow-card" />
        )}
        <div
          className="prose-post text-15.5 leading-1.75 text-ink-body"
          dangerouslySetInnerHTML={{ __html: post.bodyHtml || `<p>${post.excerpt || ''}</p>` }}
        />
      </article>
    </PublicPageShell>
  );
}
