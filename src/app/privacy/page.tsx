import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { LegalPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function PrivacyBnPage() {
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <LegalPageView kind="privacy" />
    </SiteProvider>
  );
}
