'use client';

import { MapPin, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Field, LangFields, PageHeader } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Branch } from '@/lib/types';
import { twoGisLink } from '@/lib/utils';

type Row = Branch & { _new?: boolean };

/** 2GIS шилтемесинен координаталарды алат: .../geo/74.61,42.87 же ?m=74.61,42.87 */
function parseCoords(input: string): { lat: number; lng: number } | null {
  const m = input.match(/(-?\d{2,3}\.\d+)[,%2C\/ ]+(-?\d{2,3}\.\d+)/i);
  if (!m) return null;
  const a = parseFloat(m[1]);
  const b = parseFloat(m[2]);
  // Бишкекте узундук (lng) ~74, кеңдик (lat) ~42
  return a > b ? { lng: a, lat: b } : { lat: a, lng: b };
}

export default function BranchesPage() {
  const supabase = getSupabaseBrowser();
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<Record<string, string>>({});

  async function load() {
    const { data } = await supabase.from('branches').select('*').order('sort');
    setRows((data as Branch[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (id: string, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  async function save(row: Row) {
    const { id, _new, ...rest } = row;
    const payload = { ...rest, lat: rest.lat != null && String(rest.lat) !== '' ? Number(rest.lat) : null, lng: rest.lng != null && String(rest.lng) !== '' ? Number(rest.lng) : null };
    const { error } = _new ? await supabase.from('branches').insert(payload) : await supabase.from('branches').update(payload).eq('id', id);
    setStatus((s) => ({ ...s, [id]: error ? error.message : 'Сакталды ✓' }));
    if (!error) load();
  }

  async function remove(row: Row) {
    if (row._new) return setRows((r) => r.filter((x) => x.id !== row.id));
    if (!confirm(`«${row.name_ru}» дүкөнүн өчүрөсүзбү?`)) return;
    await supabase.from('branches').delete().eq('id', row.id);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Дүкөндөр жана карта"
        subtitle="Бул даректер сайттагы 2GIS картасында жана товардын «Кайдан алса болот» бөлүгүндө көрүнөт."
        action={
          <button
            className="btn-primary"
            onClick={() =>
              setRows((r) => [
                ...r,
                { id: crypto.randomUUID(), name_ru: '', name_ky: '', name_en: '', address_ru: '', address_ky: '', address_en: '', phone: '', hours: '10:00–20:00', lat: null, lng: null, sort: r.length + 1, _new: true },
              ])
            }
          >
            <Plus size={18} /> Дүкөн кошуу
          </button>
        }
      />

      <div className="mb-5 rounded-xl2 border border-accent/20 bg-accent-soft p-4 text-sm text-ink">
        <b>Координатаны кантип алам?</b> 2gis.kg'ден дүкөндү таап, шилтемесин көчүрүп, төмөнкү «2GIS шилтемеси» талаасына коюңуз — координаталар өзү толот.
      </div>

      <div className="space-y-5">
        {rows.map((row) => (
          <form
            key={row.id}
            onSubmit={(e) => {
              e.preventDefault();
              save(row);
            }}
            className="card space-y-4 p-5 lg:p-6"
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <LangFields label="Аталышы" base="name" values={row as unknown as Record<string, unknown>} onChange={(k, v) => update(row.id, { [k]: v } as Partial<Row>)} required />
              <LangFields label="Дареги" base="address" values={row as unknown as Record<string, unknown>} onChange={(k, v) => update(row.id, { [k]: v } as Partial<Row>)} required />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Телефон"><input value={row.phone ?? ''} onChange={(e) => update(row.id, { phone: e.target.value })} className="input" /></Field>
              <Field label="Иш убактысы"><input value={row.hours ?? ''} onChange={(e) => update(row.id, { hours: e.target.value })} className="input" /></Field>
              <Field label="Ирет"><input type="number" value={row.sort} onChange={(e) => update(row.id, { sort: Number(e.target.value) })} className="input" /></Field>
            </div>
            <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
              <Field label="2GIS шилтемеси (координата үчүн)">
                <input
                  placeholder="https://2gis.kg/bishkek/geo/74.6122,42.8746"
                  onChange={(e) => {
                    const c = parseCoords(e.target.value);
                    if (c) update(row.id, c);
                  }}
                  className="input"
                />
              </Field>
              <Field label="Кеңдик (lat)"><input type="number" step="any" value={row.lat ?? ''} onChange={(e) => update(row.id, { lat: e.target.value as unknown as number })} className="input" /></Field>
              <Field label="Узундук (lng)"><input type="number" step="any" value={row.lng ?? ''} onChange={(e) => update(row.id, { lng: e.target.value as unknown as number })} className="input" /></Field>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn-dark">Сактоо</button>
              {row.lat != null && row.lng != null && (
                <a href={twoGisLink(Number(row.lat), Number(row.lng))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  <MapPin size={16} /> 2GIS'те текшерүү
                </a>
              )}
              {status[row.id] && <span className="text-sm font-medium text-emerald-600">{status[row.id]}</span>}
              <button type="button" onClick={() => remove(row)} className="ml-auto inline-flex items-center gap-1.5 text-sm text-red-600"><Trash2 size={16} /> Өчүрүү</button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
