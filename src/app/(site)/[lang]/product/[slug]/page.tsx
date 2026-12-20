import { ChevronLeft, Clock, FileText, MapPin, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import CategoryIcon from '@/components/site/CategoryIcon';
import Gallery from '@/components/site/Gallery';
import Map2GIS from '@/components/site/Map2GIS';
import OpenChatButton from '@/components/site/OpenChatButton';
import RequestForm from '@/components/site/RequestForm';
import { getBranches, getCategories, getProduct, getSettings } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { formatPrice, phoneHref, tr, twoGisLink, whatsappLink } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: tr(product, 'name', lang),
    description: tr(product, 'description', lang).slice(0, 160),
    openGraph: product.images[0] ? { images: [product.images[0]] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const t = getDict(lang);
  const product = await getProduct(slug);
  if (!product) notFound();

  const [settings, categories, allBranches] = await Promise.all([getSettings(), getCategories(), getBranches()]);
  const category = categories.find((c) => c.id === product.category_id);
  const name = tr(product, 'name', lang);
  const description = tr(product, 'description', lang);
  const branches = product.branch_ids.length ? allBranches.filter((b) => product.branch_ids.includes(b.id)) : allBranches;
  const points = branches
    .filter((b) => b.lat != null && b.lng != null)
    .map((b) => ({ lat: b.lat!, lng: b.lng!, title: tr(b, 'name', lang), subtitle: tr(b, 'address', lang) }));

  return (
    <div className="container-x py-8 lg:py-12">
      <Link href={`/${lang}/catalog${category ? `?category=${category.slug}` : ''}`} className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft size={16} /> {category ? tr(category, 'name', lang) : t.nav_catalog}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {product.images.length > 0 ? (
          <Gallery images={product.images} alt={name} />
        ) : (
          <div className="grid aspect-square place-items-center rounded-xl2 bg-gradient-to-br from-slate-100 to-slate-200">
            <CategoryIcon name={category?.icon ?? 'other'} className="h-32 w-32" />
          </div>
        )}

        <div>
          <div className="flex flex-wrap gap-2">
            {product.is_new && <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">{t.new}</span>}
            {product.old_price && <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">{t.sale}</span>}
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.in_stock ? 'bg-emerald-50 text-emerald-700' : 'bg-soft text-muted'}`}>
              {product.in_stock ? t.in_stock : t.out_of_stock}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight lg:text-4xl">{name}</h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
            {product.old_price && <span className="text-lg text-muted line-through">{formatPrice(product.old_price)}</span>}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <OpenChatButton label={t.ask_in_chat} productId={product.id} productName={name} className="btn-primary" />
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp, `${t.wa_product} ${name}`)} target="_blank" rel="noreferrer" className="btn border border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600">
                <MessageCircle size={18} /> {t.whatsapp}
              </a>
            )}
            {settings.phone && (
              <a href={phoneHref(settings.phone)} className="btn-outline">
                <Phone size={18} /> {t.call}
              </a>
            )}
            <a href="#request" className="btn-outline">{t.leave_request}</a>
          </div>

          {description && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">{t.description}</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{description}</p>
            </div>
          )}

          {product.specs.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">{t.specs}</h2>
              <dl className="mt-4 divide-y divide-line rounded-xl2 border border-line">
                {product.specs.map((s, i) => (
                  <div key={i} className="flex justify-between gap-6 px-5 py-3.5 text-[15px]">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="text-right font-medium">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {product.documents.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">{t.documents}</h2>
              <div className="mt-4 grid gap-2">
                {product.documents.map((d) => (
                  <a key={d.url} href={d.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 font-medium hover:border-accent">
                    <FileText size={20} className="text-accent" /> {d.name}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {branches.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title text-2xl lg:text-3xl">{t.where_to_buy}</h2>
          <p className="section-subtitle">{t.where_to_buy_hint}</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
            <div className="flex flex-col gap-4">
              {branches.map((b) => (
                <div key={b.id} className="card p-5">
                  <h3 className="font-semibold">{tr(b, 'name', lang)}</h3>
                  <p className="mt-2 flex gap-2 text-[15px] text-muted"><MapPin size={18} className="mt-0.5 shrink-0 text-accent" />{tr(b, 'address', lang)}</p>
                  {b.hours && <p className="mt-1.5 flex gap-2 text-[15px] text-muted"><Clock size={18} className="mt-0.5 shrink-0 text-accent" />{b.hours}</p>}
                  {b.lat != null && b.lng != null && (
                    <a href={twoGisLink(b.lat, b.lng)} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-semibold text-accent">{t.open_2gis} →</a>
                  )}
                </div>
              ))}
            </div>
            <Map2GIS points={points} className="h-[340px]" />
          </div>
        </section>
      )}

      <section id="request" className="mt-16 rounded-xl2 bg-slate-50 p-6 lg:p-10">
        <h2 className="text-2xl font-bold">{t.request_title}</h2>
        <p className="mb-6 mt-1 text-muted">{t.request_subtitle}</p>
        <RequestForm t={t} productId={product.id} productName={name} />
      </section>
    </div>
  );
}
