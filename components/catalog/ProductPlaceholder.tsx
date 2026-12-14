import Image from 'next/image';

/**
 * Stand-in for a product without photo (TuPanel allows it): the logo, faded,
 * on the same light tile. Fills its positioned parent, like a `fill` image.
 */
export function ProductPlaceholder({ className = 'w-2/5' }: { className?: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center" role="img" aria-label="Imagen no disponible">
      <Image src="/logo.webp" alt="" width={362} height={284} unoptimized className={`h-auto opacity-20 grayscale ${className}`} />
    </div>
  );
}
