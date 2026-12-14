'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { menuItems, type SiteContact } from '@/data/site';
import { PhoneIcon } from '@/components/ui/icons';
import { SocialLinks } from './TopBar';

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

function ActiveState({ href, render }: { href: string; render: (active: boolean) => ReactNode }) {
  return render(isActive(usePathname(), href));
}

/**
 * Renders a menu link with its active state. usePathname() must sit inside
 * <Suspense> with cacheComponents: on routes generated on demand (a product
 * slug not built yet) a bare hook in the layout fails the render (500 on
 * Netlify). The fallback is the same link, inactive, so links stay in the
 * static shell.
 */
function WithActive({ href, render }: { href: string; render: (active: boolean) => ReactNode }) {
  return (
    <Suspense fallback={render(false)}>
      <ActiveState href={href} render={render} />
    </Suspense>
  );
}

export function NavLinks({ contact }: { contact: SiteContact }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      {/* Desktop */}
      <nav aria-label="Principal" className="hidden md:block">
        <ul className="flex items-center gap-9">
          {menuItems.map((item) => (
            <li key={item.href}>
              <WithActive
                href={item.href}
                render={(active) => (
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative py-2 text-[19px] font-light transition-colors ${
                      active ? 'text-brand' : 'text-white hover:text-brand'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-brand transition-transform duration-300 ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                )}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile toggle */}
      <button
        type="button"
        className="relative z-50 order-last flex size-11 items-center justify-center md:hidden"
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="relative block h-4 w-6">
          <span
            className={`absolute left-0 top-0 h-px w-6 bg-white transition-transform duration-300 ${open ? 'translate-y-2 rotate-45' : ''}`}
          />
          <span
            className={`absolute left-0 top-2 h-px w-6 bg-white transition-opacity duration-300 ${open ? 'opacity-0' : ''}`}
          />
          <span
            className={`absolute left-0 top-4 h-px w-6 bg-white transition-transform duration-300 ${open ? '-translate-y-2 -rotate-45' : ''}`}
          />
        </span>
      </button>

      {/* Mobile panel */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-ink/95 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex h-full flex-col items-center justify-center gap-12 px-6 pb-[env(safe-area-inset-bottom)]">
          <nav aria-label="Principal móvil">
            <ul className="flex flex-col items-center gap-7">
              {menuItems.map((item, i) => (
                <li
                  key={item.href}
                  className={`transition duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
                  style={{ transitionDelay: open ? `${80 + i * 60}ms` : '0ms' }}
                >
                  <WithActive
                    href={item.href}
                    render={(active) => (
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        tabIndex={open ? 0 : -1}
                        onClick={() => setOpen(false)}
                        className={`font-display text-3xl ${active ? 'text-brand' : 'text-white'}`}
                      >
                        {item.label}
                      </Link>
                    )}
                  />
                </li>
              ))}
            </ul>
          </nav>

          {/* Contato (no desktop fica na TopBar) */}
          <div
            inert={!open}
            className={`flex flex-col items-center gap-4 border-t border-line pt-8 transition duration-500 ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{ transitionDelay: open ? `${80 + menuItems.length * 60}ms` : '0ms' }}
          >
            <a href={`tel:${contact.phoneE164}`} className="flex items-center gap-2 text-lg text-white">
              <PhoneIcon className="size-5 text-brand" />
              {contact.phoneDisplay}
            </a>
            <SocialLinks contact={contact} className="gap-6" />
          </div>
        </div>
      </div>
    </>
  );
}
