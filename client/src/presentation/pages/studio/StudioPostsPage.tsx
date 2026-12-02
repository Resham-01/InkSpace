import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  FileText,
  PenSquare,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { Post, PostStatus } from '@/domain/entities/post';
import { getRepositories } from '@/infrastructure/container';
import { useAuth } from '@/application/auth/AuthContext';
import { useToast } from '@/application/toast/ToastContext';
import { formatDate } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function StudioPostsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [statusFilter, setStatusFilter] = useState<PostStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getRepositories().posts.listStudioPosts({
        status: statusFilter,
        search: search || undefined,
        limit: 50,
      });
      setPosts(res.items);
    } catch (err) {
      notify({
        title: 'Unable to load posts',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, search, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadPosts(), 180);
    return () => window.clearTimeout(t);
  }, [loadPosts]);

  const togglePublish = async (post: Post) => {
    const nextStatus: PostStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await getRepositories().posts.update(post.id, { status: nextStatus });
      notify({
        title: nextStatus === 'PUBLISHED' ? 'Article published' : 'Moved to drafts',
        variant: 'success',
      });
      await loadPosts();
    } catch (err) {
      notify({
        title: 'Action failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await getRepositories().posts.remove(deleteTarget.id);
      notify({ title: 'Article deleted', variant: 'info' });
      setDeleteTarget(null);
      await loadPosts();
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            {user?.role === 'ADMIN' ? 'All Articles' : 'My Articles'}
          </h1>
          <p className="mt-1 text-sm text-[#5C5B57]">
            Draft, publish, and manage stories across the publication.
          </p>
        </div>

        <Link to="/studio/new">
          <Button>
            <Plus className="h-4 w-4" />
            New article
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === status
                  ? 'bg-[#161615] text-white'
                  : 'text-[#5C5B57] hover:bg-[#F5F3EE] hover:text-[#161615]'
              }`}
            >
              {status === 'ALL' ? 'All' : status === 'PUBLISHED' ? 'Published' : 'Drafts'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8C84]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title..."
            className="w-full rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] py-1.5 pl-9 pr-3 text-sm focus:border-[#1E40AF] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="No articles found"
          description="Start writing your first article or adjust the current filter."
          action={
            <Link to="/studio/new">
              <Button>Write an article</Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white">
          <ul className="divide-y divide-[#EFECE6]">
            {posts.map((post) => (
              <li
                key={post.id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[#FAF9F6]/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                      {post.status}
                    </Badge>
                    {post.category && <Badge>{post.category.name}</Badge>}
                    <span className="text-xs text-[#5C5B57]">
                      Updated {formatDate(post.updatedAt)}
                    </span>
                  </div>

                  <Link
                    to={`/studio/edit/${post.id}`}
                    className="mt-2 block truncate text-base font-semibold text-[#161615] hover:text-[#1E40AF]"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#5C5B57]">
                    {post.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void togglePublish(post)}
                  >
                    {post.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Link to={`/posts/${post.slug}`} title="View article">
                    <Button variant="ghost" size="sm" aria-label="View article">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to={`/studio/edit/${post.id}`} title="Edit article">
                    <Button variant="ghost" size="sm" aria-label="Edit article">
                      <PenSquare className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(post)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    aria-label="Delete article"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete article?"
        description={`"${deleteTarget?.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete article"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
