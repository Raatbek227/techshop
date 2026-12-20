import { Instagram, MessageCircle, Phone, Send } from 'lucide-react';
import Link from 'next/link';

import { getDict } from '@/lib/i18n';
import type { Lang, Settings } from '@/lib/types';
import { phoneHref, whatsappLink } from '@/lib/utils';

export default function Footer({ lang, settings }: { lang: Lang; settings: Settings }) {
  const t = getDict(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink pb-7 pt-16 text-slate-300">
      <div className="container-x">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5 text-xl font-bold text-white">
              <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-accent text-[17px]">
                {settings.shop_name.charAt(0)}
              </span>
              {settings.shop_name}
            </div>
            <p className="mt-4 max-w-sm text-slate-400">{t.hero_badge}</p>
          </div>

          <nav className="flex flex-col gap-3">
            <h4 className="mb-1 font-semibold text-white">{t.menu}</h4>
            <Link href={`/${lang}/catalog`} className="hover:text-white">{t.nav_catalog}</Link>
            <Link href={`/${lang}/news`} className="hover:text-white">{t.nav_news}</Link>
            <Link href={`/${lang}#about`} className="hover:text-white">{t.nav_about}</Link>
            <Link href={`/${lang}#contacts`} className="hover:text-white">{t.nav_contacts}</Link>
          </nav>

          <div className="flex flex-col gap-3">
            <h4 className="mb-1 font-semibold text-white">{t.nav_contacts}</h4>
            {settings.phone && (
              <a href={phoneHref(settings.phone)} className="flex items-center gap-2 hover:text-white">
                <Phone size={17} /> {settings.phone}
              </a>
            )}
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                <MessageCircle size={17} /> WhatsApp
              </a>
            )}
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                <Instagram size={17} /> @{settings.instagram}
              </a>
            )}
            {settings.telegram && (
              <a href={`https://t.me/${settings.telegram.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                <Send size={17} /> Telegram
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-slate-800 pt-6 text-sm text-slate-500">
          <span>© {year} {settings.shop_name}. {t.footer_rights}</span>
          <span>Бишкек, Кыргызстан</span>
        </div>
      </div>
    </footer>
  );
}
