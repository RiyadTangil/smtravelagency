import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { TourLandingPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function TourBnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <TourLandingPageView slug={slug} />
    </SiteProvider>
  );
}
