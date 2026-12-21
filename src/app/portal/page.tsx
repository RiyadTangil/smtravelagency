import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { PortalShell } from '@/components/portal/PortalShell';

export const dynamic = 'force-dynamic';

export default async function PortalBnPage() {
  const { locale, messages, siteContent } = await getSiteData('bn');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <PortalShell />
    </SiteProvider>
  );
}
