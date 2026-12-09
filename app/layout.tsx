import type { Metadata, Viewport } from 'next';
import { Exo_2, Montserrat } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsappFloat } from '@/components/layout/WhatsappFloat';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { site } from '@/data/site';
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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Mundo Car | Accesorios y equipamientos para tu auto en Encarnación',
    template: '%s | Mundo Car',
  },
  description:
    'Accesorios, multimedia, iluminación LED y estética automotriz en Encarnación, Paraguay. Transforma tu auto con Mundo Car.',
  openGraph: {
    siteName: site.name,
    locale: 'es_PY',
    type: 'website',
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
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsappFloat />
        <CartDrawer />
      </body>
    </html>
  );
}
