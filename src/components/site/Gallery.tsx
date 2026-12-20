'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl2 border border-line bg-white">
        <Image src={images[active]} alt={alt} fill priority sizes="(max-width: 1024px) 100vw, 600px" className="object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-white ${i === active ? 'border-accent ring-2 ring-accent/20' : 'border-line'}`}
            >
              <Image src={src} alt="" fill sizes="100px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
