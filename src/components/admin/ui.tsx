'use client';

import { FileText, ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { DocFile, Lang } from '@/lib/types';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[15px] font-medium">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-accent' : 'bg-slate-300'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
      {label}
    </label>
  );
}

const LANG_LABELS: Record<Lang, string> = { ru: 'Орусча', ky: 'Кыргызча', en: 'English' };

/** Бир талааны үч тилде жазуу үчүн өтмөктөр */
export function LangFields({
  label,
  base,
  values,
  onChange,
  multiline,
  required,
}: {
  label: string;
  base: string;
  values: Record<string, unknown>;
  onChange: (key: string, value: string) => void;
  multiline?: boolean;
  required?: boolean;
}) {
  const [lang, setLang] = useState<Lang>('ru');
  const key = `${base}_${lang}`;
  const value = (values[key] as string | null) ?? '';

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </span>
        <div className="flex rounded-lg bg-soft p-0.5">
          {(Object.keys(LANG_LABELS) as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${l === lang ? 'bg-white shadow-sm' : 'text-muted'}`}
            >
              {LANG_LABELS[l]}
              {!values[`${base}_${l}`] && l !== 'ru' && <span className="ml-1 text-slate-400">·</span>}
            </button>
          ))}
        </div>
      </div>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(key, e.target.value)}
          required={required && lang === 'ru'}
          className="textarea min-h-[140px]"
          placeholder={lang === 'ru' ? '' : 'Бош калса, орусча текст көрсөтүлөт'}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(key, e.target.value)}
          required={required && lang === 'ru'}
          className="input"
          placeholder={lang === 'ru' ? '' : 'Бош калса, орусча текст көрсөтүлөт'}
        />
      )}
    </div>
  );
}

export async function uploadToStorage(file: File, folder: string) {
  const supabase = getSupabaseBrowser();
  const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'bin';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

export function ImagesInput({ value, onChange, folder, multiple = true }: { value: string[]; onChange: (v: string[]) => void; folder: string; multiple?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        if (file.size > 8 * 1024 * 1024) throw new Error('Сүрөт 8 МБдан чоң болбосун');
        urls.push(await uploadToStorage(file, folder));
      }
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Жүктөлгөн жок');
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }

  const move = (i: number, dir: -1 | 1) => {
    const next = [...value];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {value.map((src, i) => (
          <div key={src} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-white">
            <Image src={src} alt="" fill sizes="160px" className="object-contain p-1" />
            {i === 0 && multiple && <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-white">Башкы</span>}
            <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100">
              {multiple && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} className="rounded bg-white/90 px-1.5 text-sm shadow">←</button>
                  <button type="button" onClick={() => move(i, 1)} className="rounded bg-white/90 px-1.5 text-sm shadow">→</button>
                </div>
              )}
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="ml-auto rounded bg-red-500 p-1 text-white shadow" aria-label="Delete">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {(multiple || value.length === 0) && (
          <button
            type="button"
            onClick={() => ref.current?.click()}
            disabled={busy}
            className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line bg-white text-muted transition hover:border-accent hover:text-accent"
          >
            {busy ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus size={24} />Сүрөт кошуу</span>}
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => onFiles(e.target.files)} />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function DocumentsInput({ value, onChange, folder }: { value: DocFile[]; onChange: (v: DocFile[]) => void; folder: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    try {
      const added: DocFile[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 20 * 1024 * 1024) throw new Error('Файл 20 МБдан чоң болбосун');
        added.push({ name: file.name, url: await uploadToStorage(file, folder) });
      }
      onChange([...value, ...added]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Жүктөлгөн жок');
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }

  return (
    <div className="grid gap-2">
      {value.map((d, i) => (
        <div key={d.url} className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2">
          <FileText size={18} className="shrink-0 text-accent" />
          <input
            value={d.name}
            onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Delete" className="text-muted hover:text-red-600">
            <X size={18} />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="btn-outline btn-sm w-fit">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Файл жүктөө (PDF, DOC…)
      </button>
      <input ref={ref} type="file" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function SaveBar({ busy, message, onDelete }: { busy: boolean; message?: { ok: boolean; text: string } | null; onDelete?: () => void }) {
  return (
    <div className="sticky bottom-0 -mx-4 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:-mx-8 lg:px-8">
      <button type="submit" className="btn-primary" disabled={busy}>
        {busy ? 'Сакталууда…' : 'Сактоо'}
      </button>
      {message && <span className={`text-sm font-medium ${message.ok ? 'text-emerald-600' : 'text-red-600'}`}>{message.text}</span>}
      {onDelete && (
        <button type="button" onClick={onDelete} className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:underline">
          <Trash2 size={16} /> Өчүрүү
        </button>
      )}
    </div>
  );
}
