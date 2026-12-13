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

const SITE_URL = 'https://vocabench.vercel.app';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1f5860' },
    { media: '(prefers-color-scheme: dark)', color: '#162325' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'VocaBench — AI Voice Simulator for PhD Vivas, Oral Exams & Interviews',
    template: '%s | VocaBench',
  },
  description:
    'Practice PhD and Master’s thesis defenses, research vivas, custom 1-to-5 panel interviews, Goethe B1/B2, PLAB 2 OSCE, German Medical FSP, IHK Fachgespräch, and Spain Oposiciones with live AI voice examiners and official rubric grading.',
  keywords: [
    'AI viva simulator',
    'PhD thesis defense practice',
    'oral exam AI simulator',
    'PLAB 2 OSCE AI practice',
    'Goethe B1 Sprechen simulator',
    'German Medical FSP practice',
    'IHK Fachgespräch simulator',
    'AI panel interview practice',
    'VocaBench',
  ],
  authors: [{ name: 'VocaBench' }],
  creator: 'VocaBench',
  publisher: 'VocaBench',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'VocaBench',
    title: 'VocaBench — AI Voice Simulator for PhD Vivas, Oral Exams & Interviews',
    description:
      'Upload your thesis, paper, or resume (up to 20 MB) or pick a certification track. Rehearse with a realistic multi-examiner AI voice panel and get official rubric grading.',
    images: [
      {
        url: '/brand/logo-lockup.png',
        width: 1024,
        height: 400,
        alt: 'VocaBench — AI Oral Defense & Examination Simulator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VocaBench — AI Voice Simulator for PhD Vivas & Oral Exams',
    description:
      'Face a realistic multi-examiner AI voice panel for PhD defenses, PLAB 2 OSCE, Goethe B1/B2, FSP, IHK, and custom job interviews. 4 free mocks included.',
    images: ['/brand/logo-lockup.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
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

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('vocabench_theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();
`;

const jsonLdGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'VocaBench',
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo-mark.png`,
      description:
        'Independent AI voice simulator and oral evaluation platform for PhD thesis defenses, certification oral exams, and structured panel interviews.',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@vocabench.com',
        url: `${SITE_URL}/contact`,
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'VocaBench',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'VocaBench',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android PWA, iOS PWA',
      url: SITE_URL,
      description:
        'AI oral examination and interview simulator supporting 20 MB thesis/resume uploads, 1-to-5 custom AI panel personas, live voice examiners, and official-rubric grading.',
      offers: [
        {
          '@type': 'Offer',
          name: 'Free Starter Account (4 Free Mocks)',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
        {
          '@type': 'Offer',
          name: 'One-Time Exam Pass (Global)',
          price: '30',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
        {
          '@type': 'Offer',
          name: 'Monthly Unlimited Subscription (Global)',
          price: '10',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
        {
          '@type': 'Offer',
          name: 'One-Time Exam Pass (India)',
          price: '500',
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
        {
          '@type': 'Offer',
          name: 'Monthly Unlimited Subscription (India)',
          price: '250',
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
      </head>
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
