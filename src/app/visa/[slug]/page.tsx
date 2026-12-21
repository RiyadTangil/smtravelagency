import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { VisaPageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function VisaBnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <VisaPageView slug={slug} />
    </SiteProvider>
  );
}
