import type { PaginatedResult } from '../entities/common';
import type { Post, PostListQuery, PostMutationInput } from '../entities/post';

export interface PostRepository {
  listPublished(query?: PostListQuery): Promise<PaginatedResult<Post>>;
  getBySlug(slug: string): Promise<Post>;
  listStudioPosts(query?: PostListQuery): Promise<PaginatedResult<Post>>;
  getById(id: string): Promise<Post>;
  create(input: PostMutationInput): Promise<Post>;
  update(id: string, input: Partial<PostMutationInput>): Promise<Post>;
  remove(id: string): Promise<void>;
}
