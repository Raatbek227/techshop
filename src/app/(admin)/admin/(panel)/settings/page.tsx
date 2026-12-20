'use client';

import { useEffect, useState } from 'react';

import { Field, ImagesInput, LangFields, PageHeader, SaveBar } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Settings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/utils';

export default function SettingsPage() {
  const supabase = getSupabaseBrowser();
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabase.from('settings').select('data').eq('id', 1).maybeSingle().then(({ data }: { data: { data: Partial<Settings> } | null }) => {
      setS({ ...DEFAULT_SETTINGS, ...(data?.data ?? {}) });
    });
  }, [supabase]);

  const set = (key: string, value: string) => setS((prev) => ({ ...prev, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from('settings').upsert({ id: 1, data: s, updated_at: new Date().toISOString() });
    setBusy(false);
    setMessage(error ? { ok: false, text: error.message } : { ok: true, text: 'Сакталды ✓ Сайтта дароо жаңырат.' });
  }

  const v = s as unknown as Record<string, unknown>;

  return (
    <form onSubmit={onSubmit}>
      <PageHeader title="Жөндөөлөр" subtitle="Дүкөндүн аты, байланыштары жана башкы беттин тексттери." />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card space-y-4 p-5 lg:p-6">
          <h2 className="font-semibold">Негизги</h2>
          <Field label="Дүкөндүн аты"><input value={s.shop_name} onChange={(e) => set('shop_name', e.target.value)} required className="input" /></Field>
          <Field label="Телефон" hint="Сайтта көрүнөт, чалуу баскычы ушул номерге"><input value={s.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+996 555 00 00 00" className="input" /></Field>
          <Field label="WhatsApp номери" hint="Өлкө кодун кошо, боштуксуз: 996555000000"><input value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/\D/g, ''))} className="input" /></Field>
          <Field label="Instagram (@ белгисиз)"><input value={s.instagram} onChange={(e) => set('instagram', e.target.value.replace('@', ''))} className="input" /></Field>
          <Field label="Telegram"><input value={s.telegram} onChange={(e) => set('telegram', e.target.value)} placeholder="@username" className="input" /></Field>
          <Field label="Email"><input type="email" value={s.email} onChange={(e) => set('email', e.target.value)} className="input" /></Field>
        </section>

        <section className="card space-y-5 p-5 lg:p-6">
          <h2 className="font-semibold">Башкы беттин тексттери</h2>
          <LangFields label="Чоң аталыш" base="hero_title" values={v} onChange={set} required />
          <LangFields label="Аталыштын астындагы текст" base="hero_text" values={v} onChange={set} multiline required />
          <LangFields label="«Биз жөнүндө» тексти" base="about" values={v} onChange={set} multiline />
        </section>

        <section className="card p-5 lg:p-6">
          <h2 className="mb-1 font-semibold">Логотип</h2>
          <p className="mb-4 text-sm text-muted">Жок болсо, дүкөндүн атынын биринчи тамгасы көрүнөт.</p>
          <ImagesInput value={s.logo ? [s.logo] : []} onChange={(x) => set('logo', x[0] ?? '')} folder="brand" multiple={false} />
        </section>

        <section className="card p-5 lg:p-6">
          <h2 className="mb-1 font-semibold">Башкы беттин сүрөтү</h2>
          <p className="mb-4 text-sm text-muted">Дүкөндүн же товарлардын сапаттуу сүрөтү (горизонталдуу, 1600px+).</p>
          <ImagesInput value={s.hero_image ? [s.hero_image] : []} onChange={(x) => set('hero_image', x[0] ?? '')} folder="brand" multiple={false} />
        </section>
      </div>
      <SaveBar busy={busy} message={message} />
    </form>
  );
}
