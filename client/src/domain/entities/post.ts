import type { Category } from './category';
import type { Role } from './user';

export type PostStatus = 'DRAFT' | 'PUBLISHED';

export interface PostAuthor {
  id: string;
  fullName: string;
  role?: Role;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  featuredImage: string | null;
  status: PostStatus;
  authorId: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  author?: PostAuthor;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export interface PostListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: PostStatus | 'ALL';
  authorId?: string;
}

export interface PostMutationInput {
  title: string;
  description: string;
  content: string;
  featuredImage?: string | null;
  categoryId?: string | null;
  status: PostStatus;
}
