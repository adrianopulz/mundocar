'use client';

import { cart, cartCount, useCart } from '@/lib/cart';
import { CartIcon } from '@/components/ui/icons';

export function CartButton() {
  const { items } = useCart();
  const count = cartCount(items);
  return (
    <button
      type="button"
      onClick={() => cart.setOpen(true)}
      className="relative flex size-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 hover:text-brand focus-visible:bg-white/10"
      aria-label={count ? `Abrir carrito (${count} productos)` : 'Abrir carrito'}
    >
      <CartIcon className="size-6" />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-brand-strong px-1 font-display text-[11px] font-semibold leading-5 text-white">
          {count}
        </span>
      )}
    </button>
  );
}
