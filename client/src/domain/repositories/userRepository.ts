import type { ChangePasswordPayload, UpdateProfilePayload, User } from '../entities/user';

export interface UserRepository {
  updateProfile(payload: UpdateProfilePayload): Promise<User>;
  changePassword(payload: ChangePasswordPayload): Promise<{ message: string }>;
}
