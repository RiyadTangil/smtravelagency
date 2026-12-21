import { Suspense } from 'react';
import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { UnsubscribePageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function UnsubscribeBnPage() {
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <Suspense fallback={null}>
        <UnsubscribePageView />
      </Suspense>
    </SiteProvider>
  );
}
