'use client';

import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Dict } from '@/lib/i18n';

export default function RequestForm({ t, productId, productName }: { t: Dict; productId?: string; productName?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get('name') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const message = String(form.get('message') || '').trim();
    if (!name || phone.length < 5) return;

    setStatus('sending');
    const supabase = getSupabaseBrowser();
    const { error } = await supabase.from('requests').insert({
      name: name.slice(0, 100),
      phone: phone.slice(0, 30),
      message: (productName ? `[${productName}] ` : '') + message.slice(0, 1800) || null,
      product_id: productId ?? null,
    });
    setStatus(error ? 'error' : 'ok');
  }

  if (status === 'ok') {
    return (
      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-5 text-emerald-800">
        <CheckCircle2 className="mt-0.5 shrink-0" size={22} />
        <p className="font-medium">{t.request_ok}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="req-name">{t.your_name}</label>
          <input id="req-name" name="name" required maxLength={100} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="req-phone">{t.your_phone}</label>
          <input id="req-phone" name="phone" type="tel" required minLength={5} maxLength={30} placeholder="+996" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="req-message">{t.your_message}</label>
        <textarea id="req-message" name="message" maxLength={1800} className="textarea" />
      </div>
      {status === 'error' && <p className="text-sm text-red-600">{t.request_error}</p>}
      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? t.sending : t.send}
      </button>
    </form>
  );
}
