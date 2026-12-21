import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ভবঘুরে হলিডেজ — ট্যুর প্যাকেজ, এয়ার টিকিট ও ভিসা | Bhabaghure Holidays',
  description:
    'নেপাল ও থাইল্যান্ড ট্যুর প্যাকেজ, এয়ার টিকিট, হোটেল বুকিং ও ভিসা সহায়তা — আগারগাঁও, ঢাকা।',
  icons: {
    icon: '/brand/icon.png',
    apple: '/brand/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      className="scroll-pt-header-mobile motion-safe:scroll-smooth md:scroll-pt-header"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Hind+Siliguri:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
