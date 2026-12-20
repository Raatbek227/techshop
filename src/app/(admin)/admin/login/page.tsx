'use client';

import { Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { getSupabaseBrowser } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const supabase = getSupabaseBrowser();
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        const invalid = /invalid login credentials/i.test(signInError.message);
        setError(
          invalid
            ? 'Email же сырсөз туура эмес. Клавиатура тили (EN/RU) жана Caps Lock туура экенин текшериңиз.'
            : `Ката: ${signInError.message}`,
        );
        setBusy(false);
        return;
      }
    } catch (err) {
      setError(`Supabase'ке туташкан жок: ${err instanceof Error ? err.message : String(err)}`);
      setBusy(false);
      return;
    }
    router.replace('/admin');
    router.refresh();
  }

  return (
    <div className="grid min-h-screen place-items-center p-5">
      <form onSubmit={onSubmit} className="card w-full max-w-sm p-8">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-white">
          <Lock size={22} />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Админ-панелге кирүү</h1>
        <p className="mt-1 text-sm text-muted">Дүкөндүн ээси үчүн гана</p>
        <div className="mt-6 grid gap-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Сырсөз</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Кирүүдө…' : 'Кирүү'}</button>
        </div>
      </form>
    </div>
  );
}
