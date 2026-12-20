import { Megaphone } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { getDict } from '@/lib/i18n';
import type { Lang, Post } from '@/lib/types';
import { formatDate, tr } from '@/lib/utils';

export function PostTypeBadge({ type, lang }: { type: Post['type']; lang: Lang }) {
  const t = getDict(lang);
  const map = {
    news: { label: t.post_news, cls: 'bg-accent-soft text-accent' },
    promo: { label: t.post_promo, cls: 'bg-red-50 text-red-600' },
    update: { label: t.post_update, cls: 'bg-emerald-50 text-emerald-700' },
  } as const;
  const item = map[type] ?? map.news;
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.cls}`}>{item.label}</span>;
}

export default function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  const t = getDict(lang);
  const title = tr(post, 'title', lang);
  const body = tr(post, 'body', lang);

  return (
    <Link href={`/${lang}/news/${post.slug}`} className="group card flex flex-col overflow-hidden transition hover:shadow-[0_16px_32px_rgba(15,23,42,0.08)]">
      <div className="relative grid aspect-[16/9] place-items-center bg-soft text-slate-400">
        {post.cover ? (
          <Image src={post.cover} alt={title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
        ) : (
          <Megaphone size={44} strokeWidth={1.5} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-xs text-muted">
          <PostTypeBadge type={post.type} lang={lang} />
          {formatDate(post.published_at, lang)}
        </div>
        <h3 className="mt-3 text-lg font-semibold leading-snug">{title}</h3>
        {body && <p className="mt-2 line-clamp-2 text-[15px] text-muted">{body}</p>}
        <span className="mt-4 text-sm font-semibold text-accent">{t.read_more} →</span>
      </div>
    </Link>
  );
}
