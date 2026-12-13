import type { Metadata, Viewport } from 'next';
import { Exo_2, Montserrat } from 'next/font/google';
import { JsonLd } from '@/components/seo/JsonLd';
import { contact, site } from '@/data/site';
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, DEFAULT_TITLE, LOCALE, siteJsonLd } from '@/lib/seo';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-montserrat',
  display: 'swap',
});

const exo = Exo_2({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-exo',
  display: 'swap',
});

// Site-wide defaults only. No `alternates.canonical` here: each page sets its own
// via buildMetadata (lib/seo.ts), otherwise inner pages would inherit "/".
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${site.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: site.name,
  robots: { index: true, follow: true },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    siteName: site.name,
    locale: LOCALE,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-PY" className={`${montserrat.variable} ${exo.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden font-sans font-light">
        <JsonLd data={siteJsonLd(contact)} />
        {children}
      </body>
    </html>
  );
}
