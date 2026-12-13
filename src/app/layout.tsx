import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Outfit, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageViewTracker from '@/components/PageViewTracker';
import PwaRegister from '@/components/PwaRegister';
import AppSplash from '@/components/AppSplash';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-mono',
});

export const viewport: Viewport = {
  themeColor: '#205961',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'VocaBench — AI Voice Simulator for PhD Vivas, Oral Exams & Interviews',
  description:
    'Practice PhD/Master’s thesis defenses, research vivas, custom job interviews, Goethe B1/B2, PLAB 2 OSCE, German Medical FSP, IHK Fachgespräch, and Spain Oposiciones with an AI examiner panel and official rubric grading.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'VocaBench',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body>
        <PwaRegister />
        <AppSplash />
        <Suspense fallback={<header className="site-header" style={{ height: 68 }} />}>
          <Navbar />
          <PageViewTracker />
        </Suspense>
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
