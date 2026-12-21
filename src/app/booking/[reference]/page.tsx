import { Suspense } from 'react';
import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { BookingStatusPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function BookingStatusBnPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <Suspense fallback={null}>
        <BookingStatusPageView reference={reference} />
      </Suspense>
    </SiteProvider>
  );
}
