import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import type { Category, CategoryInput } from '@/domain/entities/category';
import { apiRequest } from '@/infrastructure/http/apiClient';

export const httpCategoryRepository: CategoryRepository = {
  async list() {
    const data = await apiRequest<{ categories: Category[] } | Category[]>('/categories');
    return Array.isArray(data) ? data : data.categories;
  },

  async create(input: CategoryInput) {
    const data = await apiRequest<{ category: Category } | Category>('/categories', {
      method: 'POST',
      body: input,
    });
    return 'category' in data ? data.category : data;
  },

  async update(id: string, input: CategoryInput) {
    const data = await apiRequest<{ category: Category } | Category>(
      `/categories/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: input,
      },
    );
    return 'category' in data ? data.category : data;
  },

  async remove(id: string) {
    await apiRequest<void>(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
