import { Phone } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { getDict } from '@/lib/i18n';
import type { Lang, Settings } from '@/lib/types';
import { phoneHref } from '@/lib/utils';
import LangSwitcher from './LangSwitcher';
import MobileMenu from './MobileMenu';

export default function Header({ lang, settings }: { lang: Lang; settings: Settings }) {
  const t = getDict(lang);
  const items = [
    { href: `/${lang}/catalog`, label: t.nav_catalog },
    { href: `/${lang}/news`, label: t.nav_news },
    { href: `/${lang}#about`, label: t.nav_about },
    { href: `/${lang}#contacts`, label: t.nav_contacts },
  ];

  const phoneLink = settings.phone ? (
    <a href={phoneHref(settings.phone)} className="flex items-center gap-2 whitespace-nowrap font-semibold text-ink">
      <Phone size={17} />
      {settings.phone}
    </a>
  ) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="container-x flex h-[68px] items-center justify-between gap-6">
        <Link href={`/${lang}`} className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
          {settings.logo ? (
            <Image src={settings.logo} alt={settings.shop_name} width={34} height={34} className="h-[34px] w-auto" />
          ) : (
            <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-accent text-[17px] text-white">
              {settings.shop_name.charAt(0)}
            </span>
          )}
          {settings.shop_name}
        </Link>

        <nav className="hidden gap-7 lg:flex">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="font-medium text-muted transition hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <LangSwitcher lang={lang} />
          <div className="hidden lg:block">{phoneLink}</div>
          <MobileMenu items={items} phone={phoneLink && <div className="mt-2">{phoneLink}</div>} />
        </div>
      </div>
    </header>
  );
}
