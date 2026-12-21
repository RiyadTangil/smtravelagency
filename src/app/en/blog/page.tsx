import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { BlogListPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function BlogEnPage() {
  const { locale, messages, siteContent } = await getSiteData('en');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <BlogListPageView />
    </SiteProvider>
  );
}
