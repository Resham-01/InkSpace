import { useCallback, useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import type { Role, User } from '@/domain/entities/user';
import { getRepositories } from '@/infrastructure/container';
import { useAuth } from '@/application/auth/AuthContext';
import { useToast } from '@/application/toast/ToastContext';
import { formatDate, getInitials } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

const ROLES: Role[] = ['READER', 'AUTHOR', 'ADMIN'];

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { notify } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<Role | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getRepositories().admin.listUsers({
        role: roleFilter,
        search: search || undefined,
        limit: 50,
      });
      setUsers(res.items);
    } catch (err) {
      notify({
        title: 'Unable to load users',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  }, [roleFilter, search, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadUsers(), 180);
    return () => window.clearTimeout(t);
  }, [loadUsers]);

  const handleRoleChange = async (target: User, nextRole: Role) => {
    if (target.role === nextRole) return;
    setUpdatingId(target.id);
    try {
      const updated = await getRepositories().admin.updateUserRole(target.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      notify({
        title: 'Role updated',
        description: `${updated.fullName} is now ${updated.role}.`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'Role update failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight">Users & Roles</h1>
        <p className="mt-1 text-sm text-[#5C5B57]">
          Control editorial permissions across Reader, Author, and Admin accounts.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'ADMIN', 'AUTHOR', 'READER'] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                roleFilter === role
                  ? 'bg-[#161615] text-white'
                  : 'text-[#5C5B57] hover:bg-[#F5F3EE] hover:text-[#161615]'
              }`}
            >
              {role === 'ALL' ? 'All roles' : role}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8C84]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] py-1.5 pl-9 pr-3 text-sm focus:border-[#1E40AF] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No users match"
          description="Try clearing the search query or role filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E6E4DD] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EFECE6] bg-[#FAF9F6] text-xs font-medium uppercase tracking-wider text-[#5C5B57]">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Access Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {users.map((u) => {
                const isSelf = currentUser?.id === u.id;
                return (
                  <tr key={u.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#161615] text-xs font-medium text-white">
                          {getInitials(u.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-[#161615]">
                            {u.fullName}{' '}
                            {isSelf && (
                              <span className="text-xs font-normal text-[#5C5B57]">(you)</span>
                            )}
                          </p>
                          <p className="truncate text-xs text-[#5C5B57]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          u.role === 'ADMIN'
                            ? 'accent'
                            : u.role === 'AUTHOR'
                              ? 'success'
                              : 'neutral'
                        }
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#5C5B57]">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <select
                        aria-label={`Role for ${u.fullName}`}
                        value={u.role}
                        disabled={isSelf || updatingId === u.id}
                        onChange={(e) => void handleRoleChange(u, e.target.value as Role)}
                        className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161615] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
