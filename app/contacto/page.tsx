import type { Metadata } from 'next';
import { ContactSection } from '@/components/sections/ContactSection';
import { PageHeader } from '@/components/sections/PageHeader';
import { pageMetadata } from '@/data/pages';
import { getPage, getSiteContact } from '@/lib/cms';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage('contacto'));
}

export default async function ContactoPage() {
  const [page, contact] = await Promise.all([getPage('contacto'), getSiteContact()]);
  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]} />
      <ContactSection contact={contact} />
    </>
  );
}
