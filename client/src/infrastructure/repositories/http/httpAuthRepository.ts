import type { AuthRepository } from '@/domain/repositories/authRepository';
import type {
  AuthCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '@/domain/entities/user';
import { ApiError, apiRequest } from '@/infrastructure/http/apiClient';

export const httpAuthRepository: AuthRepository = {
  async getCurrentUser() {
    try {
      const data = await apiRequest<{ user: User } | User>('/auth/me');
      return 'user' in data ? data.user : data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return null;
      }
      throw err;
    }
  },

  async login(credentials: AuthCredentials) {
    const data = await apiRequest<{ user: User } | User>('/auth/login', {
      method: 'POST',
      body: credentials,
      skipAuthRefresh: true,
    });
    return 'user' in data ? data.user : data;
  },

  async register(payload: RegisterPayload) {
    const data = await apiRequest<{ user: User } | User>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
    return 'user' in data ? data.user : data;
  },

  async logout() {
    await apiRequest<void>('/auth/logout', { method: 'POST', skipAuthRefresh: true });
  },

  async refresh() {
    await apiRequest<void>('/auth/refresh', { method: 'POST', skipAuthRefresh: true });
  },

  async forgotPassword(email: string) {
    return apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuthRefresh: true,
    });
  },

  async resetPassword(payload: ResetPasswordPayload) {
    return apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },
};
