import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/site-data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bhabaghure.com.bd';
  const { siteContent } = await getSiteData('en');

  const paths = ['/', '/ourteam', '/privacy', '/terms', '/blog'];
  for (const p of siteContent.packages || []) paths.push(`/packages/${p.slug}`);
  for (const t of siteContent.tourPages || []) paths.push(`/tours/${t.slug}`);
  for (const v of siteContent.visas || []) paths.push(`/visa/${v.slug}`);
  for (const b of siteContent.posts || []) paths.push(`/blog/${b.slug}`);

  return paths.flatMap((p) => {
    const bnUrl = p === '/' ? baseUrl : `${baseUrl}${p}`;
    const enUrl = p === '/' ? `${baseUrl}/en` : `${baseUrl}/en${p}`;
    return [
      { url: bnUrl, lastModified: new Date() },
      { url: enUrl, lastModified: new Date() },
    ];
  });
}
