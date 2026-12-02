import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, PenSquare } from 'lucide-react';
import type { Post } from '@/domain/entities/post';
import { getRepositories } from '@/infrastructure/container';
import { useAuth } from '@/application/auth/AuthContext';
import { estimateReadingTime, formatDate, getInitials } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { MarkdownContent } from '@/presentation/components/ui/MarkdownContent';
import { Skeleton } from '@/presentation/components/ui/Skeleton';
import { PostCard } from '@/presentation/components/blog/PostCard';

export function ArticlePage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getRepositories()
      .posts.getBySlug(slug)
      .then((found) => {
        if (cancelled) return;
        setPost(found);
        return getRepositories()
          .posts.listPublished({
            limit: 4,
            category: found.category?.slug,
          })
          .then((list) => {
            if (!cancelled) {
              setRelated(list.items.filter((item) => item.id !== found.id).slice(0, 3));
            }
          });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Article not found');
          setPost(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.round((window.scrollY / scrollable) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <EmptyState
          title="Article unavailable"
          description={error || 'This article may have been removed or is still a draft.'}
          action={
            <Link to="/">
              <Button variant="secondary">Back to all articles</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const canEdit = Boolean(
    user && (user.role === 'ADMIN' || user.id === post.authorId),
  );

  return (
    <>
      <div className="fixed left-0 top-16 z-20 h-0.5 w-full bg-transparent">
        <div
          className="h-full bg-[#1E40AF] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5B57] transition hover:text-[#161615]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All articles
          </Link>

          {canEdit && (
            <Link to={`/studio/edit/${post.id}`}>
              <Button variant="secondary" size="sm">
                <PenSquare className="h-3.5 w-3.5" />
                Edit post
              </Button>
            </Link>
          )}
        </div>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            {post.category && <Badge tone="accent">{post.category.name}</Badge>}
            {post.status === 'DRAFT' && <Badge tone="warning">Draft Preview</Badge>}
          </div>

          <h1 className="font-editorial mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-[#161615] sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-[#5C5B57] sm:text-xl">
            {post.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#E6E4DD] py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#161615] text-xs font-semibold text-white">
                {getInitials(post.author?.fullName || 'Author')}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#161615]">
                  {post.author?.fullName || 'Staff Author'}
                </p>
                <p className="text-xs text-[#5C5B57]">{post.author?.role || 'AUTHOR'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#5C5B57]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.publishedAt || post.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {estimateReadingTime(post.content)}
              </span>
            </div>
          </div>
        </header>

        {post.featuredImage && (
          <figure className="mt-8 overflow-hidden rounded-2xl border border-[#E6E4DD] bg-[#EFECE6]">
            <img
              src={post.featuredImage}
              alt={post.title}
              className="max-h-[460px] w-full object-cover"
            />
          </figure>
        )}

        <div className="mt-10">
          <MarkdownContent content={post.content} />
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-[#E6E4DD] bg-white/50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#161615]">
              Continue reading
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
