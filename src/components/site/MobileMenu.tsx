'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function MobileMenu({ items, phone }: { items: { href: string; label: string }[]; phone?: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
        className="grid h-10 w-10 place-items-center rounded-[10px] border border-line bg-white lg:hidden"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-[68px] border-b border-line bg-white px-5 pb-5 pt-2 shadow-lg lg:hidden">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-[17px] font-medium text-ink"
            >
              {item.label}
            </Link>
          ))}
          {phone}
        </div>
      )}
    </>
  );
}
