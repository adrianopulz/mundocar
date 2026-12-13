'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ProductPlaceholder } from './ProductPlaceholder';

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-tile">
        {!images.length && <ProductPlaceholder className="w-1/3" />}
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? alt : ''}
            fill
            preload={i === 0}
            sizes="(min-width: 1024px) 560px, 100vw"
            className={`object-cover mix-blend-multiply transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div className="flex gap-3" role="group" aria-label="Imágenes del producto">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-pressed={i === active}
              className={`relative size-20 overflow-hidden rounded-lg bg-tile ring-2 transition ${
                i === active ? 'ring-brand' : 'ring-transparent hover:ring-white/30'
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
