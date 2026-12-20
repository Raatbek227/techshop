'use client';

import { ChevronLeft, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { DocumentsInput, Field, ImagesInput, LangFields, SaveBar, Toggle } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Branch, Category, Product } from '@/lib/types';
import { slugify } from '@/lib/utils';

type Draft = Omit<Product, 'id' | 'created_at' | 'updated_at'>;

const EMPTY: Draft = {
  slug: '',
  category_id: null,
  name_ru: '',
  name_ky: '',
  name_en: '',
  description_ru: '',
  description_ky: '',
  description_en: '',
  price: 0,
  old_price: null,
  in_stock: true,
  is_featured: false,
  is_new: false,
  images: [],
  documents: [],
  specs: [],
  branch_ids: [],
  published: true,
  sort: 0,
};

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const router = useRouter();
  const supabase = getSupabaseBrowser();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [categories, setCategories] = useState<Category[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    (async () => {
      const [{ data: c }, { data: b }] = await Promise.all([
        supabase.from('categories').select('*').order('sort'),
        supabase.from('branches').select('*').order('sort'),
      ]);
      setCategories((c as Category[]) ?? []);
      setBranches((b as Branch[]) ?? []);
      if (!isNew) {
        const { data } = await supabase.from('products').select('*').eq('id', id).single();
        if (data) {
          const { id: _id, created_at: _c, updated_at: _u, ...rest } = data as Product;
          setDraft({ ...EMPTY, ...rest });
        }
      }
    })();
  }, [id, isNew, supabase]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const setLang = (key: string, value: string) => {
    setDraft((d) => {
      const next = { ...d, [key]: value } as Draft;
      if (key === 'name_ru' && !slugTouched) next.slug = slugify(value);
      return next;
    });
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const payload = {
      ...draft,
      slug: draft.slug || slugify(draft.name_ru) || `product-${Date.now()}`,
      price: Number(draft.price) || 0,
      old_price: draft.old_price ? Number(draft.old_price) : null,
      specs: draft.specs.filter((s) => s.label.trim() && s.value.trim()),
    };
    const res = isNew
      ? await supabase.from('products').insert(payload).select('id').single()
      : await supabase.from('products').update(payload).eq('id', id).select('id').single();
    setBusy(false);
    if (res.error) {
      setMessage({ ok: false, text: res.error.code === '23505' ? 'Мындай URL (slug) мурунтан бар — башкасын жазыңыз.' : res.error.message });
      return;
    }
    setMessage({ ok: true, text: 'Сакталды ✓' });
    if (isNew) router.replace(`/admin/products/${res.data.id}`);
  }

  async function onDelete() {
    if (!confirm('Бул товарды биротоло өчүрөсүзбү? Аны кайра калыбына келтирүүгө болбойт.')) return;
    await supabase.from('products').delete().eq('id', id);
    router.replace('/admin/products');
  }

  return (
    <form onSubmit={onSubmit}>
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft size={16} /> Товарлар
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold lg:text-3xl">{isNew ? 'Жаңы товар' : draft.name_ru || 'Товар'}</h1>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card space-y-5 p-5 lg:p-6">
            <LangFields label="Аталышы" base="name" values={draft as unknown as Record<string, unknown>} onChange={setLang} required />
            <LangFields label="Сүрөттөмө" base="description" values={draft as unknown as Record<string, unknown>} onChange={setLang} multiline />
          </section>

          <section className="card p-5 lg:p-6">
            <h2 className="mb-4 font-semibold">Сүрөттөр</h2>
            <ImagesInput value={draft.images} onChange={(v) => set('images', v)} folder="products" />
            <p className="mt-2 text-xs text-muted">Биринчи сүрөт каталогдо көрүнөт. Ак же тунук фондогу сүрөттөр жакшы көрүнөт.</p>
          </section>

          <section className="card p-5 lg:p-6">
            <h2 className="mb-4 font-semibold">Мүнөздөмөлөр</h2>
            <div className="grid gap-2">
              {draft.specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.label} onChange={(e) => set('specs', draft.specs.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} placeholder="Мисалы: Эс тутум" className="input" />
                  <input value={s.value} onChange={(e) => set('specs', draft.specs.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} placeholder="128 ГБ" className="input" />
                  <button type="button" onClick={() => set('specs', draft.specs.filter((_, k) => k !== i))} className="px-2 text-muted hover:text-red-600" aria-label="Delete">
                    <X size={18} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => set('specs', [...draft.specs, { label: '', value: '' }])} className="btn-outline btn-sm w-fit">
                <Plus size={16} /> Сап кошуу
              </button>
            </div>
          </section>

          <section className="card p-5 lg:p-6">
            <h2 className="mb-4 font-semibold">Файлдар (нускама, сертификат, прайс)</h2>
            <DocumentsInput value={draft.documents} onChange={(v) => set('documents', v)} folder="documents" />
          </section>
        </div>

        <div className="space-y-6">
          <section className="card space-y-4 p-5 lg:p-6">
            <Field label="Баасы (сом)">
              <input type="number" min={0} step="1" required value={draft.price} onChange={(e) => set('price', e.target.value as unknown as number)} className="input" />
            </Field>
            <Field label="Эски баасы (арзандатуу болсо)" hint="Толтурулса, «Арзандатуу» белгиси чыгат">
              <input type="number" min={0} step="1" value={draft.old_price ?? ''} onChange={(e) => set('old_price', (e.target.value || null) as unknown as number | null)} className="input" />
            </Field>
            <Field label="Категория">
              <select value={draft.category_id ?? ''} onChange={(e) => set('category_id', e.target.value || null)} className="input">
                <option value="">— Тандалган жок —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ru}</option>)}
              </select>
            </Field>
            <div className="space-y-3 pt-1">
              <Toggle checked={draft.published} onChange={(v) => set('published', v)} label="Сайтта көрсөтүү" />
              <Toggle checked={draft.in_stock} onChange={(v) => set('in_stock', v)} label="Сатууда бар" />
              <Toggle checked={draft.is_featured} onChange={(v) => set('is_featured', v)} label="Башкы беттеги хиттерде" />
              <Toggle checked={draft.is_new} onChange={(v) => set('is_new', v)} label="«Жаңы» белгиси" />
            </div>
          </section>

          <section className="card p-5 lg:p-6">
            <h2 className="font-semibold">Кайдан алса болот</h2>
            <p className="mb-3 mt-1 text-xs text-muted">Эч бири белгиленбесе, бардык дүкөндөр көрсөтүлөт.</p>
            {branches.length === 0 && <p className="text-sm text-muted">Адегенде «Дүкөндөр / карта» бөлүмүнө дүкөн кошуңуз.</p>}
            <div className="space-y-2">
              {branches.map((b) => (
                <label key={b.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-accent"
                    checked={draft.branch_ids.includes(b.id)}
                    onChange={(e) => set('branch_ids', e.target.checked ? [...draft.branch_ids, b.id] : draft.branch_ids.filter((x) => x !== b.id))}
                  />
                  <span><b className="block">{b.name_ru}</b><span className="text-muted">{b.address_ru}</span></span>
                </label>
              ))}
            </div>
          </section>

          <section className="card space-y-4 p-5 lg:p-6">
            <Field label="URL (slug)" hint={`Сайттагы дареги: /ru/product/${draft.slug || '…'}`}>
              <input
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set('slug', slugify(e.target.value));
                }}
                className="input"
              />
            </Field>
            <Field label="Иреттик номер" hint="Кичине сан тизмеде жогору турат">
              <input type="number" value={draft.sort} onChange={(e) => set('sort', Number(e.target.value))} className="input" />
            </Field>
          </section>
        </div>
      </div>

      <SaveBar busy={busy} message={message} onDelete={isNew ? undefined : onDelete} />
    </form>
  );
}
