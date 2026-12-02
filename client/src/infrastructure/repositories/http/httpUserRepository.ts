import type { UserRepository } from '@/domain/repositories/userRepository';
import type { ChangePasswordPayload, UpdateProfilePayload, User } from '@/domain/entities/user';
import { apiRequest } from '@/infrastructure/http/apiClient';

export const httpUserRepository: UserRepository = {
  async updateProfile(payload: UpdateProfilePayload) {
    const data = await apiRequest<{ user: User } | User>('/users/profile', {
      method: 'PATCH',
      body: payload,
    });
    return 'user' in data ? data.user : data;
  },

  async changePassword(payload: ChangePasswordPayload) {
    return apiRequest<{ message: string }>('/users/password', {
      method: 'PATCH',
      body: payload,
    });
  },
};
