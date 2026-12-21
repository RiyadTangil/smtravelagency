import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { HomePageView } from '@/components/HomePageView';

export const dynamic = 'force-dynamic';

export default async function HomePageBn() {
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <HomePageView />
    </SiteProvider>
  );
}
