import type { Metadata, Viewport } from 'next';
import { Libre_Baskerville, Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { VaultProvider } from '@/context/VaultContext';
import { Header } from '@/components/Header';
import { MemeLightbox } from '@/components/MemeLightbox';
import { SmoothScroll } from '@/components/SmoothScroll';
import { ElasticPull } from '@/components/ElasticPull';
import { VaultIntro } from '@/components/VaultIntro';
import { Analytics } from '@vercel/analytics/next';

const libreBaskerville = Libre_Baskerville({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-libre-baskerville',
  display: 'swap',
});

const inter = Inter({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://memesvault-ashen.vercel.app'),
  title: 'memesvault — The internet’s best bits, kept.',
  description: 'A living archive of things that made us laugh. Share, collect, and discover memes.',
  openGraph: {
    title: 'memesvault — The internet’s best bits, kept.',
    description: 'A living archive of things that made us laugh.',
    url: 'https://memesvault-ashen.vercel.app',
    siteName: 'memesvault',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
    },
  },
  verification: {
    google: 'd7cOf1IacKwVu4ceTrTjLP1lj9NS73x_147isdYf_Pk',
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k='memesvault-mode';var s=localStorage.getItem(k);var m=(s==='dark'||s==='light')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.mode=m;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${libreBaskerville.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <ThemeProvider>
          <VaultProvider>
            <SmoothScroll />
            <VaultIntro />
            <Header />
            <ElasticPull>{children}</ElasticPull>
            <MemeLightbox />
          </VaultProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
