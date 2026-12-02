import type { PostRepository } from '@/domain/repositories/postRepository';
import type { PaginatedResult } from '@/domain/entities/common';
import type { Post, PostListQuery, PostMutationInput } from '@/domain/entities/post';
import { apiRequest } from '@/infrastructure/http/apiClient';

function normalizePaginatedPosts(
  data: PaginatedResult<Post> | { posts: Post[]; pagination?: PaginatedResult<Post>['pagination'] },
  query?: PostListQuery,
): PaginatedResult<Post> {
  if ('items' in data) return data;
  const items = data.posts ?? [];
  return {
    items,
    pagination: data.pagination ?? {
      page: query?.page ?? 1,
      limit: query?.limit ?? 9,
      total: items.length,
      totalPages: 1,
    },
  };
}

export const httpPostRepository: PostRepository = {
  async listPublished(query?: PostListQuery) {
    const data = await apiRequest<PaginatedResult<Post> | { posts: Post[] }>('/posts', {
      query: {
        page: query?.page,
        limit: query?.limit,
        search: query?.search,
        category: query?.category,
      },
    });
    return normalizePaginatedPosts(data, query);
  },

  async getBySlug(slug: string) {
    const data = await apiRequest<{ post: Post } | Post>(`/posts/${encodeURIComponent(slug)}`);
    return 'post' in data ? data.post : data;
  },

  async listStudioPosts(query?: PostListQuery) {
    const data = await apiRequest<PaginatedResult<Post> | { posts: Post[] }>('/posts/manage', {
      query: {
        page: query?.page,
        limit: query?.limit,
        search: query?.search,
        status: query?.status && query.status !== 'ALL' ? query.status : undefined,
      },
    });
    return normalizePaginatedPosts(data, query);
  },

  async getById(id: string) {
    const data = await apiRequest<{ post: Post } | Post>(`/posts/id/${encodeURIComponent(id)}`);
    return 'post' in data ? data.post : data;
  },

  async create(input: PostMutationInput) {
    const data = await apiRequest<{ post: Post } | Post>('/posts', {
      method: 'POST',
      body: input,
    });
    return 'post' in data ? data.post : data;
  },

  async update(id: string, input: Partial<PostMutationInput>) {
    const data = await apiRequest<{ post: Post } | Post>(`/posts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: input,
    });
    return 'post' in data ? data.post : data;
  },

  async remove(id: string) {
    await apiRequest<void>(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
