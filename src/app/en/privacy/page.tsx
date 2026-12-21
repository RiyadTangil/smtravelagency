import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { LegalPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function PrivacyEnPage() {
  const { locale, messages, siteContent } = await getSiteData('en');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <LegalPageView kind="privacy" />
    </SiteProvider>
  );
}
