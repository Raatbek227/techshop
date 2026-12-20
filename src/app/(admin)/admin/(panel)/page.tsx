import { Inbox, Megaphone, MessagesSquare, Package } from 'lucide-react';
import Link from 'next/link';

import { getSupabaseServer } from '@/lib/supabase/server';
import type { ShopRequest } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export default async function Dashboard() {
  const supabase = await getSupabaseServer();
  const [products, newRequests, unreadChats, posts, recent] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('requests').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('conversations').select('id', { count: 'exact', head: true }).gt('unread_admin', 0),
    supabase.from('posts').select('id', { count: 'exact', head: true }),
    supabase.from('requests').select('*').order('created_at', { ascending: false }).limit(5),
  ]);

  const cards = [
    { href: '/admin/products', label: 'Товарлар', value: products.count ?? 0, Icon: Package },
    { href: '/admin/requests', label: 'Жаңы заявкалар', value: newRequests.count ?? 0, Icon: Inbox, alert: true },
    { href: '/admin/chats', label: 'Жооп күткөн чаттар', value: unreadChats.count ?? 0, Icon: MessagesSquare, alert: true },
    { href: '/admin/posts', label: 'Жаңылыктар', value: posts.count ?? 0, Icon: Megaphone },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Кош келиңиз 👋</h1>
      <p className="mt-1 text-muted">Дүкөндүн абалы бир карашта.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ href, label, value, Icon, alert }) => (
          <Link key={href} href={href} className="card flex items-center gap-4 p-5 transition hover:border-accent">
            <span className={`grid h-12 w-12 place-items-center rounded-xl ${alert && value > 0 ? 'bg-red-50 text-red-600' : 'bg-accent-soft text-accent'}`}>
              <Icon size={22} />
            </span>
            <div>
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-sm text-muted">{label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="card mt-6 p-5 lg:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Акыркы заявкалар</h2>
          <Link href="/admin/requests" className="text-sm font-semibold text-accent">Баары →</Link>
        </div>
        {(recent.data as ShopRequest[] | null)?.length ? (
          <div className="divide-y divide-line">
            {(recent.data as ShopRequest[]).map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-[15px]">
                <span className="font-semibold">{r.name}</span>
                <a href={`tel:${r.phone}`} className="text-accent">{r.phone}</a>
                <span className="min-w-0 flex-1 truncate text-muted">{r.message}</span>
                <span className="text-xs text-muted">{formatDate(r.created_at, 'ru')}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">Азырынча заявка жок.</p>
        )}
      </div>
    </div>
  );
}
