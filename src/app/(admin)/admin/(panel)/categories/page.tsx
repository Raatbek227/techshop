'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/admin/ui';
import CategoryIcon, { CATEGORY_ICONS } from '@/components/site/CategoryIcon';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Category } from '@/lib/types';
import { slugify } from '@/lib/utils';

type Row = Category & { _dirty?: boolean; _new?: boolean };

export default function CategoriesPage() {
  const supabase = getSupabaseBrowser();
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState('');

  async function load() {
    const { data } = await supabase.from('categories').select('*').order('sort');
    setRows((data as Category[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...patch, _dirty: true } : x)));

  async function save(row: Row) {
    if (!row.name_ru.trim()) return setStatus('Орусча аталышы милдеттүү');
    const payload = {
      slug: row.slug || slugify(row.name_ru),
      name_ru: row.name_ru,
      name_ky: row.name_ky || null,
      name_en: row.name_en || null,
      icon: row.icon,
      sort: Number(row.sort) || 0,
    };
    const { error } = row._new
      ? await supabase.from('categories').insert(payload)
      : await supabase.from('categories').update(payload).eq('id', row.id);
    setStatus(error ? (error.code === '23505' ? 'Мындай slug мурунтан бар' : error.message) : 'Сакталды ✓');
    if (!error) load();
  }

  async function remove(row: Row) {
    if (row._new) return setRows((r) => r.filter((x) => x !== row));
    if (!confirm(`«${row.name_ru}» категориясын өчүрөсүзбү? Андагы товарлар категориясыз калат.`)) return;
    await supabase.from('categories').delete().eq('id', row.id);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Категориялар"
        subtitle="Каталогдогу бөлүмдөр. Иконканы тизмеден тандаңыз."
        action={
          <button
            className="btn-primary"
            onClick={() => setRows((r) => [...r, { id: crypto.randomUUID(), slug: '', name_ru: '', name_ky: '', name_en: '', icon: 'other', sort: r.length + 1, _new: true, _dirty: true }])}
          >
            <Plus size={18} /> Категория кошуу
          </button>
        }
      />
      {status && <p className="mb-3 text-sm font-medium text-accent">{status}</p>}
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={row.id} className="card grid items-end gap-3 p-4 md:grid-cols-[auto_1fr_1fr_1fr_140px_80px_auto]">
            <div>
              <span className="label">Иконка</span>
              <div className="flex items-center gap-2">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-soft"><CategoryIcon name={row.icon} className="h-6 w-6" /></span>
                <select value={row.icon} onChange={(e) => update(i, { icon: e.target.value })} className="input w-auto">
                  {Object.keys(CATEGORY_ICONS).map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            </div>
            <div><span className="label">Орусча *</span><input value={row.name_ru} onChange={(e) => update(i, { name_ru: e.target.value, ...(row._new ? { slug: slugify(e.target.value) } : {}) })} className="input" /></div>
            <div><span className="label">Кыргызча</span><input value={row.name_ky ?? ''} onChange={(e) => update(i, { name_ky: e.target.value })} className="input" /></div>
            <div><span className="label">English</span><input value={row.name_en ?? ''} onChange={(e) => update(i, { name_en: e.target.value })} className="input" /></div>
            <div><span className="label">Slug</span><input value={row.slug} onChange={(e) => update(i, { slug: slugify(e.target.value) })} className="input" /></div>
            <div><span className="label">Ирет</span><input type="number" value={row.sort} onChange={(e) => update(i, { sort: Number(e.target.value) })} className="input" /></div>
            <div className="flex gap-2">
              <button className="btn-dark h-12" disabled={!row._dirty} onClick={() => save(row)}>Сактоо</button>
              <button className="grid h-12 w-12 place-items-center rounded-xl border border-line text-muted hover:text-red-600" onClick={() => remove(row)} aria-label="Delete"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
