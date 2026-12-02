import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileCheck2, FileEdit, FolderTree, Users } from 'lucide-react';
import type { AdminStats } from '@/domain/entities/common';
import { getRepositories } from '@/infrastructure/container';
import { useToast } from '@/application/toast/ToastContext';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function AdminDashboardPage() {
  const { notify } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getRepositories()
      .admin.getStats()
      .then(setStats)
      .catch((err) => {
        notify({
          title: 'Failed to load metrics',
          description: err instanceof Error ? err.message : undefined,
          variant: 'error',
        });
      })
      .finally(() => setIsLoading(false));
  }, [notify]);

  const cards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, icon: Users, to: '/admin/users' },
        {
          label: 'Published Posts',
          value: stats.publishedPosts,
          icon: FileCheck2,
          to: '/studio/posts',
        },
        {
          label: 'Draft Posts',
          value: stats.draftPosts,
          icon: FileEdit,
          to: '/studio/posts',
        },
        {
          label: 'Categories',
          value: stats.totalCategories,
          icon: FolderTree,
          to: '/admin/categories',
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight">
          Publication Overview
        </h1>
        <p className="mt-1 text-sm text-[#5C5B57]">
          Monitor users, editorial output, and taxonomy across AuthFlow.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="group rounded-2xl border border-[#E6E4DD] bg-white p-5 transition hover:border-[#CFCBC0] hover:shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C5B57]">{card.label}</span>
                  <Icon className="h-4 w-4 text-[#1E40AF]" />
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-[#161615]">
                  {card.value}
                </p>
              </Link>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          to="/admin/users"
          className="flex items-center justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 transition hover:border-[#1E40AF]"
        >
          <div>
            <h2 className="text-base font-semibold text-[#161615]">Manage User Roles</h2>
            <p className="mt-1 text-sm text-[#5C5B57]">
              Promote Readers to Authors or assign Admin privileges.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#5C5B57]" />
        </Link>

        <Link
          to="/admin/categories"
          className="flex items-center justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 transition hover:border-[#1E40AF]"
        >
          <div>
            <h2 className="text-base font-semibold text-[#161615]">Organize Categories</h2>
            <p className="mt-1 text-sm text-[#5C5B57]">
              Create, rename, or retire editorial topics and slugs.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#5C5B57]" />
        </Link>
      </div>
    </div>
  );
}
