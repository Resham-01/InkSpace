import type {
  AuthCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '../entities/user';

export interface AuthRepository {
  getCurrentUser(): Promise<User | null>;
  login(credentials: AuthCredentials): Promise<User>;
  register(payload: RegisterPayload): Promise<User>;
  logout(): Promise<void>;
  refresh(): Promise<void>;
  forgotPassword(email: string): Promise<{ message: string; resetTokenPreview?: string }>;
  resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }>;
}
