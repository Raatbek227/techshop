import Image from 'next/image';
import Link from 'next/link';

import { getDict } from '@/lib/i18n';
import type { Category, Lang, Product } from '@/lib/types';
import { formatPrice, tr } from '@/lib/utils';
import CategoryIcon from './CategoryIcon';

export default function ProductCard({ product, category, lang }: { product: Product; category?: Category; lang: Lang }) {
  const t = getDict(lang);
  const name = tr(product, 'name', lang);
  const image = product.images?.[0];

  return (
    <Link
      href={`/${lang}/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl2 border border-line bg-white transition hover:shadow-[0_16px_32px_rgba(15,23,42,0.08)]"
    >
      <div className="relative grid aspect-[4/3] place-items-center bg-gradient-to-br from-slate-100 to-slate-200 text-ink">
        {image ? (
          <Image src={image} alt={name} fill sizes="(max-width: 768px) 100vw, 300px" className="object-contain p-4 transition group-hover:scale-[1.03]" />
        ) : (
          <CategoryIcon name={category?.icon ?? 'other'} className="h-20 w-20" />
        )}
        <div className="absolute left-3.5 top-3.5 flex gap-1.5">
          {product.is_new && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">{t.new}</span>}
          {product.old_price && <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-semibold text-white">{t.sale}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {category && <span className="text-[13px] text-muted">{tr(category, 'name', lang)}</span>}
        <h3 className="mt-1 text-[17px] font-semibold leading-snug">{name}</h3>
        <div className="mb-4 mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-xl font-bold">{formatPrice(product.price)}</span>
          {product.old_price && <span className="text-sm text-muted line-through">{formatPrice(product.old_price)}</span>}
        </div>
        <div className="mt-auto flex items-center justify-between text-sm">
          <span className={product.in_stock ? 'font-medium text-emerald-600' : 'text-muted'}>
            {product.in_stock ? t.in_stock : t.out_of_stock}
          </span>
          <span className="font-semibold text-accent">{t.details} →</span>
        </div>
      </div>
    </Link>
  );
}
