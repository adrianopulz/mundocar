'use client';

import { MinusIcon, PlusIcon } from '@/components/ui/icons';

export function QtyStepper({
  value,
  onChange,
  min = 1,
  size = 'md',
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  size?: 'sm' | 'md';
}) {
  const btn = size === 'sm' ? 'size-8' : 'size-11';
  return (
    <div className="inline-flex items-center rounded-md border border-line">
      <button
        type="button"
        className={`${btn} flex items-center justify-center text-white/80 hover:text-brand disabled:opacity-30`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Quitar uno"
      >
        <MinusIcon className="size-4" />
      </button>
      <span className="min-w-8 text-center font-display font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${btn} flex items-center justify-center text-white/80 hover:text-brand`}
        onClick={() => onChange(value + 1)}
        aria-label="Agregar uno"
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
