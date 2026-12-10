'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

export type HeroImage = { src: string; alt: string };

/**
 * Hero photo(s) inside the circle. With more than one image they cross-fade
 * every `interval` ms. Only the first one is preloaded (LCP); rotation is off
 * for prefers-reduced-motion and pauses while the tab is hidden.
 */
export function HeroSlides({ images, interval = 5500 }: { images: HeroImage[]; interval?: number }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % images.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [images.length, interval]);

  return images.map((img, i) => (
    <Image
      key={img.src}
      src={img.src}
      alt={img.alt}
      fill
      preload={i === 0}
      fetchPriority={i === 0 ? 'high' : undefined}
      sizes="(min-width: 768px) 520px, 90vw"
      aria-hidden={i !== active}
      className={`animate-ken-burns object-cover transition-opacity duration-[1200ms] ease-in-out ${
        i === active ? 'opacity-100' : 'opacity-0'
      }`}
    />
  ));
}
