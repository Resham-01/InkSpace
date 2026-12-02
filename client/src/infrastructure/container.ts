import { getDataMode } from '@/config/env';
import type { AdminRepository } from '@/domain/repositories/adminRepository';
import type { AuthRepository } from '@/domain/repositories/authRepository';
import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import type { PostRepository } from '@/domain/repositories/postRepository';
import type { UserRepository } from '@/domain/repositories/userRepository';
import {
  demoAdminRepository,
  demoAuthRepository,
  demoCategoryRepository,
  demoPostRepository,
  demoUserRepository,
} from './repositories/demo/demoRepositories';
import { httpAdminRepository } from './repositories/http/httpAdminRepository';
import { httpAuthRepository } from './repositories/http/httpAuthRepository';
import { httpCategoryRepository } from './repositories/http/httpCategoryRepository';
import { httpPostRepository } from './repositories/http/httpPostRepository';
import { httpUserRepository } from './repositories/http/httpUserRepository';

export interface Repositories {
  auth: AuthRepository;
  posts: PostRepository;
  categories: CategoryRepository;
  admin: AdminRepository;
  users: UserRepository;
}

export function getRepositories(): Repositories {
  if (getDataMode() === 'demo') {
    return {
      auth: demoAuthRepository,
      posts: demoPostRepository,
      categories: demoCategoryRepository,
      admin: demoAdminRepository,
      users: demoUserRepository,
    };
  }
  return {
    auth: httpAuthRepository,
    posts: httpPostRepository,
    categories: httpCategoryRepository,
    admin: httpAdminRepository,
    users: httpUserRepository,
  };
}
