'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Field, ImagesInput, LangFields, SaveBar, Toggle } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Post } from '@/lib/types';
import { slugify } from '@/lib/utils';

type Draft = Omit<Post, 'id'>;

const EMPTY: Draft = {
  slug: '',
  type: 'news',
  title_ru: '',
  title_ky: '',
  title_en: '',
  body_ru: '',
  body_ky: '',
  body_en: '',
  cover: null,
  published: true,
  published_at: new Date().toISOString(),
};

export default function PostEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const router = useRouter();
  const supabase = getSupabaseBrowser();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (isNew) return;
    supabase.from('posts').select('*').eq('id', id).single().then(({ data }: { data: Post | null }) => {
      if (data) {
        const { id: _id, ...rest } = data;
        setDraft(rest);
      }
    });
  }, [id, isNew, supabase]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const payload = { ...draft, slug: draft.slug || slugify(draft.title_ru) || `post-${Date.now()}` };
    const res = isNew
      ? await supabase.from('posts').insert(payload).select('id').single()
      : await supabase.from('posts').update(payload).eq('id', id).select('id').single();
    setBusy(false);
    if (res.error) return setMessage({ ok: false, text: res.error.code === '23505' ? 'Мындай slug мурунтан бар' : res.error.message });
    setMessage({ ok: true, text: 'Сакталды ✓' });
    if (isNew) router.replace(`/admin/posts/${res.data.id}`);
  }

  async function onDelete() {
    if (!confirm('Бул жазууну биротоло өчүрөсүзбү?')) return;
    await supabase.from('posts').delete().eq('id', id);
    router.replace('/admin/posts');
  }

  return (
    <form onSubmit={onSubmit}>
      <Link href="/admin/posts" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft size={16} /> Жаңылыктар
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold lg:text-3xl">{isNew ? 'Жаңы жазуу' : draft.title_ru}</h1>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="card space-y-5 p-5 lg:p-6">
          <LangFields
            label="Аталышы"
            base="title"
            values={draft as unknown as Record<string, unknown>}
            onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v, ...(k === 'title_ru' && isNew ? { slug: slugify(v) } : {}) }))}
            required
          />
          <LangFields label="Текст" base="body" values={draft as unknown as Record<string, unknown>} onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))} multiline />
        </section>

        <div className="space-y-6">
          <section className="card space-y-4 p-5 lg:p-6">
            <Field label="Түрү">
              <select value={draft.type} onChange={(e) => set('type', e.target.value as Draft['type'])} className="input">
                <option value="news">Жаңылык</option>
                <option value="promo">Акция</option>
                <option value="update">Жаңыртуу (жаңы товар келди ж.б.)</option>
              </select>
            </Field>
            <Field label="Жарыяланган күнү">
              <input type="date" value={draft.published_at.slice(0, 10)} onChange={(e) => set('published_at', new Date(e.target.value).toISOString())} className="input" />
            </Field>
            <Toggle checked={draft.published} onChange={(v) => set('published', v)} label="Сайтта көрсөтүү" />
          </section>
          <section className="card p-5 lg:p-6">
            <h2 className="mb-4 font-semibold">Мукаба сүрөтү</h2>
            <ImagesInput value={draft.cover ? [draft.cover] : []} onChange={(v) => set('cover', v[0] ?? null)} folder="posts" multiple={false} />
          </section>
          <section className="card p-5 lg:p-6">
            <Field label="URL (slug)">
              <input value={draft.slug} onChange={(e) => set('slug', slugify(e.target.value))} className="input" />
            </Field>
          </section>
        </div>
      </div>
      <SaveBar busy={busy} message={message} onDelete={isNew ? undefined : onDelete} />
    </form>
  );
}
