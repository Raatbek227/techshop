import { ArrowRight, Clock, CreditCard, MapPin, Phone, ShieldCheck, Truck, Wrench } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import CategoryIcon from '@/components/site/CategoryIcon';
import Map2GIS from '@/components/site/Map2GIS';
import OpenChatButton from '@/components/site/OpenChatButton';
import PostCard from '@/components/site/PostCard';
import ProductCard from '@/components/site/ProductCard';
import RequestForm from '@/components/site/RequestForm';
import { getBranches, getCategories, getPosts, getProducts, getSettings } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { phoneHref, tr, twoGisLink } from '@/lib/utils';

export default async function HomePage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const t = getDict(lang);
  const [settings, categories, featured, posts, branches] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ featured: true, limit: 8 }),
    getPosts(3),
    getBranches(),
  ]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const points = branches
    .filter((b) => b.lat != null && b.lng != null)
    .map((b) => ({ lat: b.lat!, lng: b.lng!, title: tr(b, 'name', lang), subtitle: tr(b, 'address', lang) }));

  const services = [
    { Icon: ShieldCheck, title: t.service_warranty, text: t.service_warranty_text },
    { Icon: Truck, title: t.service_delivery, text: t.service_delivery_text },
    { Icon: CreditCard, title: t.service_installment, text: t.service_installment_text },
    { Icon: Wrench, title: t.service_setup, text: t.service_setup_text },
  ];

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-50 to-white pb-16 pt-12 lg:pb-24 lg:pt-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <span className="badge">{t.hero_badge}</span>
            <h1 className="mt-5 text-[38px] font-bold leading-[1.08] tracking-[-0.04em] lg:text-[60px]">
              {tr(settings, 'hero_title', lang)}
            </h1>
            <p className="mt-5 max-w-[520px] text-lg text-muted">{tr(settings, 'hero_text', lang)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${lang}/catalog`} className="btn-primary">
                {t.hero_btn_catalog} <ArrowRight size={18} />
              </Link>
              <OpenChatButton label={t.hero_btn_chat} className="btn-outline" />
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
              {[t.point_warranty, t.point_delivery, t.point_installment].map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {settings.hero_image ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl2 bg-soft">
              <Image src={settings.hero_image} alt={settings.shop_name} fill priority sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
            </div>
          ) : (
            <div className="grid grid-cols-2 grid-rows-[110px_110px_76px] gap-3 lg:grid-rows-[190px_190px_110px] lg:gap-4" aria-hidden>
              <div className="row-span-2 grid place-items-center rounded-xl2 bg-ink text-white">
                <CategoryIcon name="laptop" className="h-14 w-14 lg:h-24 lg:w-24" />
              </div>
              <div className="grid place-items-center rounded-xl2 bg-soft">
                <CategoryIcon name="smartphone" className="h-10 w-10 lg:h-14 lg:w-14" />
              </div>
              <div className="grid place-items-center rounded-xl2 bg-accent text-white">
                <CategoryIcon name="headphones" className="h-10 w-10 lg:h-14 lg:w-14" />
              </div>
              <div className="col-span-2 flex items-center justify-center gap-3 rounded-xl2 border border-line font-semibold">
                <CategoryIcon name="watch" className="h-8 w-8" />
                {t.point_warranty}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="section pt-4 lg:pt-8">
          <div className="container-x">
            <div className="mb-10 max-w-2xl">
              <h2 className="section-title">{t.catalog_title}</h2>
              <p className="section-subtitle">{t.catalog_subtitle}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/${lang}/catalog?category=${c.slug}`}
                  className="group relative flex items-center gap-5 rounded-xl2 border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_16px_32px_rgba(37,99,235,0.08)]"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-soft">
                    <CategoryIcon name={c.icon} className="h-7 w-7" />
                  </span>
                  <span className="text-lg font-semibold">{tr(c, 'name', lang)}</span>
                  <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-soft transition group-hover:bg-accent group-hover:text-white">
                    <ArrowRight size={17} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="section bg-slate-50">
          <div className="container-x">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="section-title">{t.featured_title}</h2>
                <p className="section-subtitle">{t.featured_subtitle}</p>
              </div>
              <Link href={`/${lang}/catalog`} className="btn-outline btn-sm">
                {t.see_all} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} category={p.category_id ? catById.get(p.category_id) : undefined} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* News */}
      {posts.length > 0 && (
        <section className="section">
          <div className="container-x">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="section-title">{t.news_title}</h2>
                <p className="section-subtitle">{t.news_subtitle}</p>
              </div>
              <Link href={`/${lang}/news`} className="btn-outline btn-sm">
                {t.see_all} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About + services */}
      <section id="about" className="section bg-slate-50">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <span className="badge">{t.nav_about}</span>
              <h2 className="section-title mt-4">{t.about_title}</h2>
              {tr(settings, 'about', lang) && (
                <p className="mt-4 whitespace-pre-line text-[17px] leading-relaxed text-muted">{tr(settings, 'about', lang)}</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {services.map(({ Icon, title, text }) => (
                <div key={title} className="card p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon size={24} strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-[15px] text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contacts */}
      <section id="contacts" className="section">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <h2 className="section-title">{t.contacts_title}</h2>
            <p className="section-subtitle">{t.contacts_subtitle}</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
            <div className="flex flex-col gap-4">
              {branches.map((b) => (
                <div key={b.id} className="card p-6">
                  <h3 className="text-lg font-semibold">{tr(b, 'name', lang)}</h3>
                  <ul className="mt-4 space-y-3 text-[15px]">
                    <li className="flex gap-3"><MapPin size={19} className="mt-0.5 shrink-0 text-accent" />{tr(b, 'address', lang)}</li>
                    {b.phone && (
                      <li className="flex gap-3"><Phone size={19} className="mt-0.5 shrink-0 text-accent" /><a href={phoneHref(b.phone)} className="font-medium">{b.phone}</a></li>
                    )}
                    {b.hours && <li className="flex gap-3"><Clock size={19} className="mt-0.5 shrink-0 text-accent" />{b.hours}</li>}
                  </ul>
                  {b.lat != null && b.lng != null && (
                    <a href={twoGisLink(b.lat, b.lng)} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-semibold text-accent">
                      {t.open_2gis} →
                    </a>
                  )}
                </div>
              ))}
              <div className="card p-6">
                <h3 className="text-lg font-semibold">{t.request_title}</h3>
                <p className="mb-5 mt-1 text-sm text-muted">{t.request_subtitle}</p>
                <RequestForm t={t} />
              </div>
            </div>
            <Map2GIS points={points} className="h-[360px] lg:h-full lg:min-h-[520px]" />
          </div>
        </div>
      </section>
    </>
  );
}
