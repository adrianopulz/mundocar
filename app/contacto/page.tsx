import type { Metadata } from 'next';
import { ContactSection } from '@/components/sections/ContactSection';
import { PageHeader } from '@/components/sections/PageHeader';
import { pageMetadata, pages } from '@/data/pages';
import { getSiteContact } from '@/lib/cms';

const page = pages.contacto;
export const metadata: Metadata = pageMetadata(page);

export default async function ContactoPage() {
  const contact = await getSiteContact();
  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]} />
      <ContactSection contact={contact} />
    </>
  );
}
