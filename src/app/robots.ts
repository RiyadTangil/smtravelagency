import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bhabaghure.com.bd';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/portal', '/en/portal', '/booking/', '/en/booking/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
