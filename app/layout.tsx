import type { Metadata, Viewport } from 'next';
import { Exo_2, Montserrat } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsappFloat } from '@/components/layout/WhatsappFloat';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { JsonLd } from '@/components/seo/JsonLd';
import { site } from '@/data/site';
import { getSiteContact } from '@/lib/cms';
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

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const contact = await getSiteContact();
  return (
    <html lang="es-PY" className={`${montserrat.variable} ${exo.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden font-sans font-light">
        <JsonLd data={siteJsonLd(contact)} />
        <Header contact={contact} />
        <main className="flex-1">{children}</main>
        <Footer contact={contact} />
        <WhatsappFloat contact={contact} />
        <CartDrawer contact={contact} />
      </body>
    </html>
  );
}
