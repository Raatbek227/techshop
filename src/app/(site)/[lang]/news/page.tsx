import PostCard from '@/components/site/PostCard';
import { getPosts } from '@/lib/data';
import { getDict } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return { title: getDict(lang).news_title };
}

export default async function NewsPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const t = getDict(lang);
  const posts = await getPosts();

  return (
    <section className="section pt-10 lg:pt-14">
      <div className="container-x">
        <h1 className="section-title">{t.news_title}</h1>
        <p className="section-subtitle">{t.news_subtitle}</p>
        {posts.length === 0 ? (
          <p className="mt-16 text-center text-lg text-muted">{t.nothing_found}</p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
