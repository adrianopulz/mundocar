import { ClockIcon } from '@/components/ui/icons';
import type { SiteContact } from '@/data/site';

/** Opening hours as a contact list item (VisitUs, Contacto). Nothing when empty. */
export function OpeningHoursItem({ hours }: Pick<SiteContact, 'hours'>) {
  if (!hours.length) return null;
  return (
    <li className="flex gap-4">
      <ClockIcon className="mt-0.5 size-6 shrink-0 text-brand" />
      <dl className="grid gap-1">
        {hours.map((h, i) => (
          <div key={i}>
            {h.label && <dt className="inline">{h.label}: </dt>}
            <dd className="inline">{h.text}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
