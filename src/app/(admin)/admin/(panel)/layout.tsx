import { redirect } from 'next/navigation';

import AdminShell from '@/components/admin/AdminShell';
import { getSupabaseServer, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <div className="p-10">Supabase туташа элек. README.md файлын караңыз.</div>;
  }

  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.is_anonymous) redirect('/admin/login');

  const { data: admin } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!admin) {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="card max-w-md p-8">
          <h1 className="text-xl font-bold">Уруксат жок</h1>
          <p className="mt-2 text-muted">
            <b>{user.email}</b> аккаунту администратор эмес. README.md'деги «Администратор кошуу» кадамын аткарыңыз.
          </p>
        </div>
      </div>
    );
  }

  return <AdminShell email={user.email ?? ''}>{children}</AdminShell>;
}
