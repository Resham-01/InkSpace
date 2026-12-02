import type { AdminStats, PaginatedResult } from '../entities/common';
import type { Role, User } from '../entities/user';

export interface AdminUserQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role | 'ALL';
}

export interface AdminRepository {
  getStats(): Promise<AdminStats>;
  listUsers(query?: AdminUserQuery): Promise<PaginatedResult<User>>;
  updateUserRole(userId: string, role: Role): Promise<User>;
}
