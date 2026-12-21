import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { PackagePageView } from '@/components/SubpageViews';

export const dynamic = 'force-dynamic';

export default async function PackageBnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <PackagePageView slug={slug} />
    </SiteProvider>
  );
}
