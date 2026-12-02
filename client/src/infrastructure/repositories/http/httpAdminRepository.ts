import type { AdminRepository, AdminUserQuery } from '@/domain/repositories/adminRepository';
import type { AdminStats, PaginatedResult } from '@/domain/entities/common';
import type { Role, User } from '@/domain/entities/user';
import { apiRequest } from '@/infrastructure/http/apiClient';

export const httpAdminRepository: AdminRepository = {
  async getStats() {
    return apiRequest<AdminStats>('/admin/stats');
  },

  async listUsers(query?: AdminUserQuery) {
    const data = await apiRequest<PaginatedResult<User> | { users: User[] }>('/admin/users', {
      query: {
        page: query?.page,
        limit: query?.limit,
        search: query?.search,
        role: query?.role && query.role !== 'ALL' ? query.role : undefined,
      },
    });
    if ('items' in data) return data;
    const items = data.users ?? [];
    return {
      items,
      pagination: {
        page: query?.page ?? 1,
        limit: query?.limit ?? 10,
        total: items.length,
        totalPages: 1,
      },
    };
  },

  async updateUserRole(userId: string, role: Role) {
    const data = await apiRequest<{ user: User } | User>(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      {
        method: 'PATCH',
        body: { role },
      },
    );
    return 'user' in data ? data.user : data;
  },
};
