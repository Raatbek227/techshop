import { ChevronLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PostTypeBadge } from '@/components/site/PostCard';
import { getPost } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { formatDate, tr } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return { title: tr(post, 'title', lang), description: tr(post, 'body', lang).slice(0, 160) };
}

export default async function PostPage({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const t = getDict(lang);
  const post = await getPost(slug);
  if (!post) notFound();
  const title = tr(post, 'title', lang);

  return (
    <article className="container-x max-w-3xl py-10 lg:py-14">
      <Link href={`/${lang}/news`} className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft size={16} /> {t.news_title}
      </Link>
      <div className="mt-6 flex items-center gap-3 text-sm text-muted">
        <PostTypeBadge type={post.type} lang={lang} />
        {formatDate(post.published_at, lang)}
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight lg:text-[42px] lg:leading-tight">{title}</h1>
      {post.cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl2 bg-soft">
          <Image src={post.cover} alt={title} fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
        </div>
      )}
      <div className="mt-8 whitespace-pre-line text-[17px] leading-relaxed text-slate-700">{tr(post, 'body', lang)}</div>
    </article>
  );
}
