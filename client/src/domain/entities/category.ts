export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  _count?: {
    posts: number;
  };
}

export interface CategoryInput {
  name: string;
}
