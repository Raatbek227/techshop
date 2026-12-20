'use client';

import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { RequestStatus, ShopRequest } from '@/lib/types';
import { formatDate, formatTime, whatsappLink } from '@/lib/utils';

const STATUS: Record<RequestStatus, { label: string; cls: string }> = {
  new: { label: 'Жаңы', cls: 'bg-red-50 text-red-600' },
  in_progress: { label: 'Иштелүүдө', cls: 'bg-amber-50 text-amber-700' },
  done: { label: 'Бүттү', cls: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'Жокко чыгарылды', cls: 'bg-soft text-muted' },
};

export default function RequestsPage() {
  const supabase = getSupabaseBrowser();
  const [rows, setRows] = useState<ShopRequest[] | null>(null);
  const [filter, setFilter] = useState<RequestStatus | ''>('');

  async function load() {
    const { data } = await supabase.from('requests').select('*').order('created_at', { ascending: false }).limit(500);
    setRows((data as ShopRequest[]) ?? []);
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(r: ShopRequest, status: RequestStatus) {
    setRows((list) => list?.map((x) => (x.id === r.id ? { ...x, status } : x)) ?? null);
    await supabase.from('requests').update({ status }).eq('id', r.id);
  }

  async function remove(r: ShopRequest) {
    if (!confirm('Заявканы өчүрөсүзбү?')) return;
    await supabase.from('requests').delete().eq('id', r.id);
    load();
  }

  const list = (rows ?? []).filter((r) => !filter || r.status === filter);

  return (
    <div>
      <PageHeader title="Заявкалар" subtitle="Сайттагы формадан келген өтүнүчтөр. Ар 30 секундда жаңырат." />
      <div className="mb-4 flex flex-wrap gap-2">
        {(['', 'new', 'in_progress', 'done', 'cancelled'] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full border px-4 py-2 text-sm font-medium ${filter === s ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
            {s ? STATUS[s].label : 'Баары'}
            <span className="ml-1.5 opacity-60">{(rows ?? []).filter((r) => !s || r.status === s).length}</span>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {rows && list.length === 0 && <div className="card p-8 text-center text-muted">Заявка жок.</div>}
        {list.map((r) => (
          <div key={r.id} className="card p-4 lg:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-lg font-semibold">{r.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[r.status].cls}`}>{STATUS[r.status].label}</span>
              <span className="ml-auto text-sm text-muted">{formatDate(r.created_at, 'ru')}, {formatTime(r.created_at)}</span>
            </div>
            {r.message && <p className="mt-2 whitespace-pre-line text-[15px] text-slate-700">{r.message}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a href={`tel:${r.phone}`} className="btn-outline btn-sm"><Phone size={16} /> {r.phone}</a>
              <a href={whatsappLink(r.phone)} target="_blank" rel="noreferrer" className="btn-outline btn-sm"><MessageCircle size={16} /> WhatsApp</a>
              <select value={r.status} onChange={(e) => setStatus(r, e.target.value as RequestStatus)} className="input h-10 w-auto text-sm">
                {(Object.keys(STATUS) as RequestStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
              </select>
              <button onClick={() => remove(r)} className="ml-auto p-2 text-muted hover:text-red-600" aria-label="Delete"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
