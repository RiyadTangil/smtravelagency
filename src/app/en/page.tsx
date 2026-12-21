import type { Metadata } from 'next';
import { getSiteData } from '@/lib/site-data';
import { SiteProvider } from '@/context/SiteContext';
import { HomePageView } from '@/components/HomePageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Bhabaghure Holidays — tour packages, air tickets and visas',
  description: 'Tour packages to Nepal and Thailand, air tickets, hotels and visa support — Agargaon, Dhaka.',
};

export default async function HomePageEn() {
  const { locale, messages, siteContent } = await getSiteData('en');
  return (
    <SiteProvider locale={locale} messages={messages} siteContent={siteContent}>
      <HomePageView />
    </SiteProvider>
  );
}
