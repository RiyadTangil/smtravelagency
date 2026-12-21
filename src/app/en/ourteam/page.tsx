import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { OurTeamPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function OurTeamEnPage() {
  const { locale, messages, siteContent } = await getSiteData('en');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <OurTeamPageView />
    </SiteProvider>
  );
}
