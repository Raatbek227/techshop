'use client';

import { Eye, EyeOff, Plus, Search, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { PageHeader } from '@/components/admin/ui';
import CategoryIcon from '@/components/site/CategoryIcon';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Category, Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

export default function ProductsPage() {
  const supabase = getSupabaseBrowser();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  useEffect(() => {
    (async () => {
      const [{ data: p }, { data: c }] = await Promise.all([
        supabase.from('products').select('*').order('sort').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('sort'),
      ]);
      setProducts((p as Product[]) ?? []);
      setCategories((c as Category[]) ?? []);
    })();
  }, [supabase]);

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const filtered = (products ?? []).filter(
    (p) => (!cat || p.category_id === cat) && (!q || p.name_ru.toLowerCase().includes(q.toLowerCase())),
  );

  async function toggle(p: Product, field: 'published' | 'is_featured') {
    const value = !p[field];
    setProducts((list) => list?.map((x) => (x.id === p.id ? { ...x, [field]: value } : x)) ?? null);
    await supabase.from('products').update({ [field]: value }).eq('id', p.id);
  }

  return (
    <div>
      <PageHeader
        title="Товарлар"
        subtitle={products ? `${products.length} товар` : 'Жүктөлүүдө…'}
        action={<Link href="/admin/products/new" className="btn-primary"><Plus size={18} /> Товар кошуу</Link>}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Аты боюнча издөө" className="input pl-11" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="input w-auto min-w-[200px]">
          <option value="">Бардык категориялар</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ru}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {filtered.length === 0 && products && <p className="p-8 text-center text-muted">Товар табылган жок.</p>}
        <div className="divide-y divide-line">
          {filtered.map((p) => {
            const c = p.category_id ? catById.get(p.category_id) : undefined;
            return (
              <div key={p.id} className="flex items-center gap-4 p-3 sm:p-4">
                <Link href={`/admin/products/${p.id}`} className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-soft">
                  {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="64px" className="object-contain p-1" /> : <CategoryIcon name={c?.icon ?? 'other'} className="h-7 w-7 text-slate-400" />}
                </Link>
                <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{p.name_ru}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
                    <span className="font-medium text-ink">{formatPrice(p.price)}</span>
                    {c && <span>{c.name_ru}</span>}
                    {!p.in_stock && <span className="text-amber-600">Жок</span>}
                  </div>
                </Link>
                <button onClick={() => toggle(p, 'is_featured')} title="Хит" className={`rounded-lg p-2 ${p.is_featured ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'}`}>
                  <Star size={19} fill={p.is_featured ? 'currentColor' : 'none'} />
                </button>
                <button onClick={() => toggle(p, 'published')} title={p.published ? 'Сайтта көрүнөт' : 'Жашырылган'} className={`rounded-lg p-2 ${p.published ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {p.published ? <Eye size={19} /> : <EyeOff size={19} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
