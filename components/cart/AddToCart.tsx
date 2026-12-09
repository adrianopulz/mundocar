'use client';

import { useState } from 'react';
import { cart, type CartItem } from '@/lib/cart';
import { buttonVariants } from '@/components/ui/Button';
import { CartIcon, PlusIcon } from '@/components/ui/icons';
import { QtyStepper } from './QtyStepper';

type Item = Omit<CartItem, 'qty'>;

/** Quantity + "Agregar al carrito", used on the product page. */
export function AddToCart({ item }: { item: Item }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <QtyStepper value={qty} onChange={setQty} />
      <button
        type="button"
        className={buttonVariants.primary}
        onClick={() => {
          cart.add(item, qty);
          setQty(1);
        }}
      >
        <CartIcon className="size-5" /> Agregar al carrito
      </button>
    </div>
  );
}

/** Small round "+" on product cards. */
export function QuickAdd({ item }: { item: Item }) {
  return (
    <button
      type="button"
      onClick={() => cart.add(item)}
      className="flex size-10 items-center justify-center rounded-full bg-black/80 text-white shadow-lg backdrop-blur transition hover:scale-110 hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
      aria-label={`Agregar ${item.name} al carrito`}
    >
      <PlusIcon className="size-5" />
    </button>
  );
}
