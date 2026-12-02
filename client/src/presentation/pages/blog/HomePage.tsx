import { useEffect, useState } from 'react';
import { BookOpenCheck, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import type { Category } from '@/domain/entities/category';
import type { Post } from '@/domain/entities/post';
import type { PaginationMeta } from '@/domain/entities/common';
import { getRepositories } from '@/infrastructure/container';
import { useDataMode } from '@/application/data-mode/DataModeContext';
import { FeaturedPostCard, PostCard } from '@/presentation/components/blog/PostCard';
import { Button } from '@/presentation/components/ui/Button';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function HomePage() {
  const { mode } = useDataMode();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    getRepositories()
      .categories.list()
      .then((cats) => {
        if (!cancelled) setCategories(cats);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getRepositories()
      .posts.listPublished({
        page,
        limit: 7,
        category: selectedCategory || undefined,
        search: debouncedSearch || undefined,
      })
      .then((res) => {
        if (!cancelled) {
          setPosts(res.items);
          setPagination(res.pagination);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load articles');
          setPosts([]);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, selectedCategory, debouncedSearch, mode]);

  const showHero = page === 1 && !selectedCategory && !debouncedSearch && posts.length > 0;
  const heroPost = showHero ? posts[0] : null;
  const gridPosts = showHero ? posts.slice(1) : posts;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E40AF]">
          AuthFlow Publication
        </p>
        <h1 className="font-editorial mt-2.5 text-4xl font-semibold tracking-tight text-[#161615] sm:text-5xl">
          Engineering notes on secure systems, architecture & craft.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5C5B57] sm:text-lg">
          Long-form essays and practical blueprints written by practitioners building resilient web software.
        </p>
      </section>

      <section className="mt-9 flex flex-col gap-4 border-y border-[#E6E4DD] py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === ''
                ? 'bg-[#161615] text-white'
                : 'bg-white text-[#5C5B57] ring-1 ring-[#E6E4DD] hover:text-[#161615]'
            }`}
          >
            All topics
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat.slug
                  ? 'bg-[#161615] text-white'
                  : 'bg-white text-[#5C5B57] ring-1 ring-[#E6E4DD] hover:text-[#161615]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8C84]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-xl border border-[#E6E4DD] bg-white py-2 pl-9 pr-8 text-sm text-[#161615] placeholder:text-[#8E8C84] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#8E8C84] hover:text-[#161615]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>

      <section className="mt-10">
        {isLoading ? (
          <div className="space-y-8">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-80 rounded-2xl" />
              <Skeleton className="h-80 rounded-2xl" />
              <Skeleton className="h-80 rounded-2xl" />
            </div>
          </div>
        ) : error ? (
          <EmptyState
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="Could not load articles"
            description={`${error}. If your Express routes are still being built, switch to Preview Mode in the footer to explore the full UI.`}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="No matching articles"
            description="Try clearing your search query or selecting a different topic."
            action={
              (selectedCategory || searchInput) && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSelectedCategory('');
                    setSearchInput('');
                  }}
                >
                  Reset filters
                </Button>
              )
            }
          />
        ) : (
          <div className="space-y-10">
            {heroPost && <FeaturedPostCard post={heroPost} />}

            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {gridPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#E6E4DD] pt-6">
                <p className="text-xs text-[#5C5B57]">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} articles)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
