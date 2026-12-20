'use client';

import {
  ExternalLink,
  FolderTree,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  MessagesSquare,
  Package,
  Settings,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { getSupabaseBrowser } from '@/lib/supabase/client';

const NAV = [
  { href: '/admin', label: 'Башкы панель', Icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Товарлар', Icon: Package },
  { href: '/admin/categories', label: 'Категориялар', Icon: FolderTree },
  { href: '/admin/posts', label: 'Жаңылыктар / акциялар', Icon: Megaphone },
  { href: '/admin/requests', label: 'Заявкалар', Icon: Inbox, badge: 'requests' as const },
  { href: '/admin/chats', label: 'Чаттар', Icon: MessagesSquare, badge: 'chats' as const },
  { href: '/admin/branches', label: 'Дүкөндөр / карта', Icon: MapPin },
  { href: '/admin/settings', label: 'Жөндөөлөр', Icon: Settings },
];

export default function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = getSupabaseBrowser();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({ requests: 0, chats: 0 });

  useEffect(() => {
    async function load() {
      const [{ count: requests }, { data: convs }] = await Promise.all([
        supabase.from('requests').select('id', { count: 'exact', head: true }).eq('status', 'new'),
        supabase.from('conversations').select('unread_admin').gt('unread_admin', 0),
      ]);
      setCounts({ requests: requests ?? 0, chats: (convs ?? []).length });
    }
    load();
    const channel = supabase
      .channel('admin-badges')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, load)
      .subscribe();
    const timer = setInterval(load, 30000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(timer);
    };
  }, [supabase, pathname]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, Icon, exact, badge }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        const n = badge ? counts[badge] : 0;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition ${
              active ? 'bg-ink text-white' : 'text-slate-600 hover:bg-soft hover:text-ink'
            }`}
          >
            <Icon size={19} strokeWidth={1.8} />
            {label}
            {n > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-[260px] flex-col border-r border-line bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? 'flex' : 'hidden'}`}>
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <Link href="/admin" className="text-lg font-bold">Админ-панель</Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close"><X size={22} /></button>
        </div>
        {nav}
        <div className="mt-auto space-y-1 border-t border-line pt-4">
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-slate-600 hover:bg-soft">
            <ExternalLink size={19} /> Сайтты ачуу
          </a>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-slate-600 hover:bg-soft">
            <LogOut size={19} /> Чыгуу
          </button>
          <p className="truncate px-3.5 pt-2 text-xs text-muted">{email}</p>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Menu"><Menu size={22} /></button>
          <span className="font-semibold">Админ-панель</span>
        </header>
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
