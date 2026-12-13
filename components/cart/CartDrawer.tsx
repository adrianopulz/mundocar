'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { cart, cartCount, cartTotal, cartWhatsappLink, useCart } from '@/lib/cart';
import { formatGs } from '@/lib/format';
import { buttonVariants } from '@/components/ui/Button';
import { CartIcon, CloseIcon, TrashIcon, WhatsappIcon } from '@/components/ui/icons';
import { ProductPlaceholder } from '@/components/catalog/ProductPlaceholder';
import type { SiteContact } from '@/data/site';
import { QtyStepper } from './QtyStepper';

export function CartDrawer({ contact }: { contact: SiteContact }) {
  const { items, open } = useCart();
  const count = cartCount(items);
  const total = cartTotal(items);
  const someWithoutPrice = items.some((i) => !i.price);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => cart.setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-surface transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="text-2xl font-medium">
            Tu carrito {count > 0 && <span className="text-muted">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={() => cart.setOpen(false)}
            className="flex size-10 items-center justify-center rounded-full hover:bg-white/10"
            aria-label="Cerrar carrito"
          >
            <CloseIcon className="size-6" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <CartIcon className="size-12 text-muted" />
            <p className="text-lg">Tu carrito está vacío.</p>
            <p className="text-sm font-normal text-muted">
              Agregá productos y te los enviamos como consulta por WhatsApp.
            </p>
            <Link href="/productos" className={buttonVariants.primary} onClick={() => cart.setOpen(false)}>
              Ver productos
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.slug} className="flex gap-4 py-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-tile">
                    {i.image ? (
                      <Image src={i.image} alt="" fill sizes="80px" className="object-cover mix-blend-multiply" />
                    ) : (
                      <ProductPlaceholder className="w-3/5" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Link
                      href={`/productos/${i.slug}`}
                      onClick={() => cart.setOpen(false)}
                      className="font-normal leading-snug hover:text-brand"
                    >
                      {i.name}
                    </Link>
                    <p className="font-display text-sm text-brand">
                      {i.price ? formatGs(i.price * i.qty) : 'Consultar precio'}
                    </p>
                    <div className="flex items-center justify-between">
                      <QtyStepper size="sm" value={i.qty} onChange={(q) => cart.setQty(i.slug, q)} />
                      <button
                        type="button"
                        onClick={() => cart.remove(i.slug)}
                        className="flex size-8 items-center justify-center text-muted hover:text-red-400"
                        aria-label={`Quitar ${i.name}`}
                      >
                        <TrashIcon className="size-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="space-y-4 border-t border-line px-6 py-6">
              {total > 0 && (
                <div className="flex items-baseline justify-between">
                  <span className="text-muted">Total estimado</span>
                  <span className="font-display text-2xl font-medium">{formatGs(total)}</span>
                </div>
              )}
              {someWithoutPrice && (
                <p className="text-sm font-normal text-muted">Algunos productos tienen precio a consultar.</p>
              )}
              <a
                href={cartWhatsappLink(contact, items)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonVariants.cta} w-full`}
              >
                <WhatsappIcon className="size-5" /> Enviar pedido por WhatsApp
              </a>
              <p className="text-center text-xs font-normal text-muted">
                Te respondemos con disponibilidad y precio final. No se cobra nada online.
              </p>
              <button
                type="button"
                onClick={() => cart.clear()}
                className="mx-auto block text-sm font-normal text-muted underline-offset-4 hover:text-white hover:underline"
              >
                Vaciar carrito
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
