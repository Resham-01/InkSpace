import type { Category, CategoryInput } from '../entities/category';

export interface CategoryRepository {
  list(): Promise<Category[]>;
  create(input: CategoryInput): Promise<Category>;
  update(id: string, input: CategoryInput): Promise<Category>;
  remove(id: string): Promise<void>;
}
