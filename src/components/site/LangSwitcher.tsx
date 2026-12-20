'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { Lang } from '@/lib/types';

const LABELS: Record<Lang, string> = { ru: 'RU', ky: 'KG', en: 'EN' };

export default function LangSwitcher({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;
  const rest = pathname.split('/').slice(2).join('/');

  return (
    <div className="flex rounded-[10px] bg-soft p-[3px]">
      {(Object.keys(LABELS) as Lang[]).map((l) => (
        <Link
          key={l}
          href={`/${l}${rest ? `/${rest}` : ''}`}
          className={`rounded-lg px-2.5 py-1 text-[13px] font-semibold transition ${
            l === lang ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {LABELS[l]}
        </Link>
      ))}
    </div>
  );
}
