import { Search } from 'lucide-react';
import Link from 'next/link';

import ProductCard from '@/components/site/ProductCard';
import { getCategories, getProducts } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { tr } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return { title: getDict(lang).catalog_title };
}

export default async function CatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { lang } = await params;
  const { category, q } = await searchParams;
  const t = getDict(lang);
  const categories = await getCategories();
  const active = categories.find((c) => c.slug === category);
  const products = await getProducts({ categoryId: active?.id, search: q });
  const catById = new Map(categories.map((c) => [c.id, c]));

  const chip = (href: string, label: string, isActive: boolean) => (
    <Link
      key={href}
      href={href}
      className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
        isActive ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <section className="section pt-10 lg:pt-14">
      <div className="container-x">
        <h1 className="section-title">{active ? tr(active, 'name', lang) : t.catalog_title}</h1>
        <p className="section-subtitle">{t.catalog_subtitle}</p>

        <form className="mt-8 flex max-w-xl gap-2" action={`/${lang}/catalog`}>
          {active && <input type="hidden" name="category" value={active.slug} />}
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder={t.search_placeholder} className="input pl-11" />
          </div>
          <button className="btn-dark">{t.search}</button>
        </form>

        <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2">
          {chip(`/${lang}/catalog${q ? `?q=${encodeURIComponent(q)}` : ''}`, t.all_categories, !active)}
          {categories.map((c) =>
            chip(`/${lang}/catalog?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ''}`, tr(c, 'name', lang), active?.id === c.id),
          )}
        </div>

        {products.length === 0 ? (
          <p className="mt-16 text-center text-lg text-muted">{t.nothing_found}</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} category={p.category_id ? catById.get(p.category_id) : undefined} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
