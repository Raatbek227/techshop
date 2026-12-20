'use client';

import { Megaphone, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/admin/ui';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Post } from '@/lib/types';
import { formatDate } from '@/lib/utils';

const TYPE_LABELS = { news: 'Жаңылык', promo: 'Акция', update: 'Жаңыртуу' } as const;

export default function PostsPage() {
  const supabase = getSupabaseBrowser();
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    supabase.from('posts').select('*').order('published_at', { ascending: false }).then(({ data }: { data: Post[] | null }) => setPosts(data ?? []));
  }, [supabase]);

  return (
    <div>
      <PageHeader
        title="Жаңылыктар, акциялар, жаңыртуулар"
        subtitle="Сайттын «Жаңылыктар» бөлүмүндө жана башкы бетте чыгат."
        action={<Link href="/admin/posts/new" className="btn-primary"><Plus size={18} /> Жазуу кошуу</Link>}
      />
      <div className="card divide-y divide-line">
        {posts?.length === 0 && <p className="p-8 text-center text-muted">Азырынча жазуу жок.</p>}
        {posts?.map((p) => (
          <Link key={p.id} href={`/admin/posts/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-soft/50">
            <span className="relative grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-soft text-slate-400">
              {p.cover ? <Image src={p.cover} alt="" fill sizes="80px" className="object-cover" /> : <Megaphone size={22} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{p.title_ru}</div>
              <div className="mt-0.5 text-sm text-muted">{TYPE_LABELS[p.type]} · {formatDate(p.published_at, 'ru')}</div>
            </div>
            {!p.published && <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-medium text-muted">Жашырылган</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
