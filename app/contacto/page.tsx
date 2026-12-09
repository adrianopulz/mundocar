import type { Metadata } from 'next';
import { ContactSection } from '@/components/sections/ContactSection';
import { PageHeader } from '@/components/sections/PageHeader';
import { pageMetadata, pages } from '@/data/pages';

const page = pages.contacto;
export const metadata: Metadata = pageMetadata(page);

export default function ContactoPage() {
  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]} />
      <ContactSection />
    </>
  );
}
