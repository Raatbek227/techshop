import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import '../../globals.css';
import ChatWidget from '@/components/site/ChatWidget';
import Footer from '@/components/site/Footer';
import Header from '@/components/site/Header';
import SetupNotice from '@/components/site/SetupNotice';
import { getSettings } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { isLang, tr } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang) || !isSupabaseConfigured()) return { title: 'TechShop' };
  const settings = await getSettings();
  const t = getDict(lang);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: `${settings.shop_name} — ${t.hero_badge}`, template: `%s · ${settings.shop_name}` },
    description: tr(settings, 'hero_text', lang),
    alternates: { languages: { ru: '/ru', ky: '/ky', en: '/en' } },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  if (!isSupabaseConfigured()) {
    return (
      <html lang={lang}>
        <body className="font-sans">
          <SetupNotice />
        </body>
      </html>
    );
  }

  const settings = await getSettings();
  const t = getDict(lang);

  return (
    <html lang={lang}>
      <body className="font-sans">
        <Header lang={lang} settings={settings} />
        <main>{children}</main>
        <Footer lang={lang} settings={settings} />
        <ChatWidget t={t} shopName={settings.shop_name} whatsapp={settings.whatsapp} />
      </body>
    </html>
  );
}
