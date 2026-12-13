'use client';

// Local-only cart (localStorage). No checkout: it just collects products and
// turns them into a WhatsApp message.
import { useSyncExternalStore } from 'react';
import { whatsappLink, type SiteContact } from '@/data/site';
import { formatGs } from './format';

export type CartItem = {
  slug: string;
  name: string;
  price?: number;
  /** Missing when the product has no photo. */
  image?: string;
  qty: number;
};

type State = { items: CartItem[]; open: boolean };

const STORAGE_KEY = 'mundocar:cart:v1';
const EMPTY: State = { items: [], open: false };

let state: State = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function load() {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    if (Array.isArray(items)) state = { ...state, items };
  } catch {
    // corrupted storage: start empty
  }
}

function emit(next: State, persist = true) {
  state = next;
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // storage full / disabled: cart still works for this visit
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    try {
      state = { ...state, items: e.newValue ? JSON.parse(e.newValue) : [] };
    } catch {
      state = { ...state, items: [] };
    }
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => EMPTY;

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const cart = {
  add(item: Omit<CartItem, 'qty'>, qty = 1) {
    load();
    const existing = state.items.find((i) => i.slug === item.slug);
    const items = existing
      ? state.items.map((i) => (i.slug === item.slug ? { ...i, qty: i.qty + qty } : i))
      : [...state.items, { ...item, qty }];
    emit({ items, open: true });
  },
  setQty(slug: string, qty: number) {
    const items =
      qty <= 0 ? state.items.filter((i) => i.slug !== slug) : state.items.map((i) => (i.slug === slug ? { ...i, qty } : i));
    emit({ ...state, items });
  },
  remove(slug: string) {
    emit({ ...state, items: state.items.filter((i) => i.slug !== slug) });
  },
  clear() {
    emit({ ...state, items: [] });
  },
  setOpen(open: boolean) {
    emit({ ...state, open }, false);
  },
};

export function cartCount(items: CartItem[]) {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, i) => sum + (i.price ?? 0) * i.qty, 0);
}

export function cartWhatsappLink(contact: Pick<SiteContact, 'whatsapp'>, items: CartItem[]) {
  const lines = items.map(
    (i) => `• ${i.qty} × ${i.name}${i.price ? ` — ${formatGs(i.price * i.qty)}` : ' — consultar precio'}`,
  );
  const total = cartTotal(items);
  const someWithoutPrice = items.some((i) => !i.price);
  const message = [
    '¡Hola Mundo Car! Quiero consultar por estos productos:',
    '',
    ...lines,
    '',
    total > 0 ? `Total estimado: ${formatGs(total)}${someWithoutPrice ? ' (+ productos a consultar)' : ''}` : '',
    '¿Tienen disponibilidad?',
  ]
    .filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''))
    .join('\n');
  return whatsappLink(contact, message);
}
