import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { BlogPostPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function BlogPostEnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale, messages, siteContent } = await getSiteData('en');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <BlogPostPageView slug={slug} />
    </SiteProvider>
  );
}
