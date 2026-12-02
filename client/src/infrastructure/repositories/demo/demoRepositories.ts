import type { AdminRepository, AdminUserQuery } from '@/domain/repositories/adminRepository';
import type { AuthRepository } from '@/domain/repositories/authRepository';
import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import type { PostRepository } from '@/domain/repositories/postRepository';
import type { UserRepository } from '@/domain/repositories/userRepository';
import type { Post, PostListQuery, PostMutationInput } from '@/domain/entities/post';
import type { Role } from '@/domain/entities/user';
import { ApiError } from '@/infrastructure/http/apiClient';
import {
  hydratePost,
  loadDemoDb,
  sanitizeUser,
  saveDemoDb,
  slugifyText,
} from './demoStore';

const delay = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

function requireSessionUser() {
  const db = loadDemoDb();
  const user = db.users.find((u) => u.id === db.currentUserId);
  if (!user) throw new ApiError(401, 'Authentication required');
  return { db, user };
}

function paginate<T>(items: T[], page = 1, limit = 9) {
  const safePage = Math.max(1, page);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (safePage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
  };
}

export const demoAuthRepository: AuthRepository = {
  async getCurrentUser() {
    await delay(60);
    const db = loadDemoDb();
    if (!db.currentUserId) return null;
    const found = db.users.find((u) => u.id === db.currentUserId);
    return found ? sanitizeUser(found) : null;
  },

  async login(credentials) {
    await delay();
    const db = loadDemoDb();
    const found = db.users.find(
      (u) => u.email.toLowerCase() === credentials.email.trim().toLowerCase(),
    );
    if (!found || found.password !== credentials.password) {
      throw new ApiError(401, 'Invalid email or password');
    }
    db.currentUserId = found.id;
    saveDemoDb(db);
    return sanitizeUser(found);
  },

  async register(payload) {
    await delay();
    const db = loadDemoDb();
    const email = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      fullName: payload.fullName.trim(),
      email,
      password: payload.password,
      role: 'READER' as Role,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    db.currentUserId = newUser.id;
    saveDemoDb(db);
    return sanitizeUser(newUser);
  },

  async logout() {
    await delay(60);
    const db = loadDemoDb();
    db.currentUserId = null;
    saveDemoDb(db);
  },

  async refresh() {
    await delay(40);
  },

  async forgotPassword(email) {
    await delay();
    const db = loadDemoDb();
    const found = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return {
        message: 'If an account exists for that email, a password reset link has been prepared.',
      };
    }
    const token = `demo-reset-${crypto.randomUUID().slice(0, 12)}`;
    db.resetTokens[token] = found.id;
    saveDemoDb(db);
    return {
      message: 'Password reset token generated (preview mode).',
      resetTokenPreview: token,
    };
  },

  async resetPassword(payload) {
    await delay();
    const db = loadDemoDb();
    const userId = db.resetTokens[payload.token];
    if (!userId) {
      throw new ApiError(400, 'Reset token is invalid or has already been used');
    }
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new ApiError(404, 'User no longer exists');
    user.password = payload.password;
    delete db.resetTokens[payload.token];
    saveDemoDb(db);
    return { message: 'Your password has been updated. You can now sign in.' };
  },
};

export const demoPostRepository: PostRepository = {
  async listPublished(query?: PostListQuery) {
    await delay(100);
    const db = loadDemoDb();
    const search = query?.search?.trim().toLowerCase() || '';
    const categorySlug = query?.category?.trim().toLowerCase() || '';

    const filtered = db.posts
      .filter((p) => p.status === 'PUBLISHED')
      .map((p) => hydratePost(p, db))
      .filter((p) => {
        if (categorySlug && p.category?.slug !== categorySlug) return false;
        if (search) {
          const hay = `${p.title} ${p.description} ${p.author?.fullName ?? ''}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.publishedAt || b.createdAt).getTime() -
          new Date(a.publishedAt || a.createdAt).getTime(),
      );

    return paginate(filtered, query?.page ?? 1, query?.limit ?? 9);
  },

  async getBySlug(slug: string) {
    await delay(80);
    const db = loadDemoDb();
    const post = db.posts.find((p) => p.slug === slug);
    if (!post) throw new ApiError(404, 'Article not found');
    const current = db.users.find((u) => u.id === db.currentUserId);
    const canViewDraft =
      current && (current.role === 'ADMIN' || current.id === post.authorId);
    if (post.status !== 'PUBLISHED' && !canViewDraft) {
      throw new ApiError(404, 'Article not found');
    }
    return hydratePost(post, db);
  },

  async listStudioPosts(query?: PostListQuery) {
    await delay(100);
    const { db, user } = requireSessionUser();
    if (user.role === 'READER') {
      throw new ApiError(403, 'Insufficient permissions');
    }
    const search = query?.search?.trim().toLowerCase() || '';
    const filtered = db.posts
      .filter((p) => (user.role === 'ADMIN' ? true : p.authorId === user.id))
      .filter((p) =>
        query?.status && query.status !== 'ALL' ? p.status === query.status : true,
      )
      .map((p) => hydratePost(p, db))
      .filter((p) =>
        search ? `${p.title} ${p.description}`.toLowerCase().includes(search) : true,
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return paginate(filtered, query?.page ?? 1, query?.limit ?? 10);
  },

  async getById(id: string) {
    await delay(60);
    const { db, user } = requireSessionUser();
    const post = db.posts.find((p) => p.id === id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (user.role !== 'ADMIN' && post.authorId !== user.id) {
      throw new ApiError(403, 'You can only edit your own posts');
    }
    return hydratePost(post, db);
  },

  async create(input: PostMutationInput) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.role === 'READER') {
      throw new ApiError(403, 'Only authors and admins can create posts');
    }
    let slug = slugifyText(input.title) || `post-${Date.now()}`;
    if (db.posts.some((p) => p.slug === slug)) {
      slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
    }
    const now = new Date().toISOString();
    const created: Post = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim(),
      slug,
      description: input.description.trim(),
      content: input.content,
      featuredImage: input.featuredImage?.trim() || null,
      status: input.status,
      authorId: user.id,
      categoryId: input.categoryId || null,
      createdAt: now,
      updatedAt: now,
      publishedAt: input.status === 'PUBLISHED' ? now : null,
    };
    db.posts.unshift(created);
    saveDemoDb(db);
    return hydratePost(created, db);
  },

  async update(id: string, input: Partial<PostMutationInput>) {
    await delay();
    const { db, user } = requireSessionUser();
    const idx = db.posts.findIndex((p) => p.id === id);
    if (idx === -1) throw new ApiError(404, 'Post not found');
    const existing = db.posts[idx];
    if (user.role !== 'ADMIN' && existing.authorId !== user.id) {
      throw new ApiError(403, 'You can only modify your own posts');
    }

    const nextStatus = input.status ?? existing.status;
    const now = new Date().toISOString();
    const updated: Post = {
      ...existing,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      description:
        input.description !== undefined ? input.description.trim() : existing.description,
      content: input.content !== undefined ? input.content : existing.content,
      featuredImage:
        input.featuredImage !== undefined
          ? input.featuredImage?.trim() || null
          : existing.featuredImage,
      categoryId: input.categoryId !== undefined ? input.categoryId : existing.categoryId,
      status: nextStatus,
      updatedAt: now,
      publishedAt:
        nextStatus === 'PUBLISHED' ? existing.publishedAt ?? now : null,
    };
    db.posts[idx] = updated;
    saveDemoDb(db);
    return hydratePost(updated, db);
  },

  async remove(id: string) {
    await delay();
    const { db, user } = requireSessionUser();
    const existing = db.posts.find((p) => p.id === id);
    if (!existing) throw new ApiError(404, 'Post not found');
    if (user.role !== 'ADMIN' && existing.authorId !== user.id) {
      throw new ApiError(403, 'You can only delete your own posts');
    }
    db.posts = db.posts.filter((p) => p.id !== id);
    saveDemoDb(db);
  },
};

export const demoCategoryRepository: CategoryRepository = {
  async list() {
    await delay(60);
    const db = loadDemoDb();
    return db.categories
      .map((cat) => ({
        ...cat,
        _count: {
          posts: db.posts.filter((p) => p.categoryId === cat.id && p.status === 'PUBLISHED')
            .length,
        },
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async create(input) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    const name = input.name.trim();
    const slug = slugifyText(name);
    if (db.categories.some((c) => c.slug === slug || c.name.toLowerCase() === name.toLowerCase())) {
      throw new ApiError(409, 'Category already exists');
    }
    const created = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug,
      createdAt: new Date().toISOString(),
    };
    db.categories.push(created);
    saveDemoDb(db);
    return created;
  },

  async update(id, input) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    const cat = db.categories.find((c) => c.id === id);
    if (!cat) throw new ApiError(404, 'Category not found');
    const name = input.name.trim();
    const slug = slugifyText(name);
    if (db.categories.some((c) => c.id !== id && c.slug === slug)) {
      throw new ApiError(409, 'Another category already uses this name');
    }
    cat.name = name;
    cat.slug = slug;
    saveDemoDb(db);
    return { ...cat };
  },

  async remove(id) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    db.categories = db.categories.filter((c) => c.id !== id);
    db.posts = db.posts.map((p) => (p.categoryId === id ? { ...p, categoryId: null } : p));
    saveDemoDb(db);
  },
};

export const demoAdminRepository: AdminRepository = {
  async getStats() {
    await delay(80);
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    return {
      totalUsers: db.users.length,
      totalPosts: db.posts.length,
      publishedPosts: db.posts.filter((p) => p.status === 'PUBLISHED').length,
      draftPosts: db.posts.filter((p) => p.status === 'DRAFT').length,
      totalCategories: db.categories.length,
    };
  },

  async listUsers(query?: AdminUserQuery) {
    await delay(80);
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    const search = query?.search?.trim().toLowerCase() || '';
    const filtered = db.users
      .filter((u) => (query?.role && query.role !== 'ALL' ? u.role === query.role : true))
      .filter((u) =>
        search ? `${u.fullName} ${u.email}`.toLowerCase().includes(search) : true,
      )
      .map(sanitizeUser)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return paginate(filtered, query?.page ?? 1, query?.limit ?? 10);
  },

  async updateUserRole(userId, role) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Admin access required');
    if (user.id === userId && role !== 'ADMIN') {
      throw new ApiError(400, 'You cannot remove your own admin privileges');
    }
    const target = db.users.find((u) => u.id === userId);
    if (!target) throw new ApiError(404, 'User not found');
    target.role = role;
    target.updatedAt = new Date().toISOString();
    saveDemoDb(db);
    return sanitizeUser(target);
  },
};

export const demoUserRepository: UserRepository = {
  async updateProfile(payload) {
    await delay();
    const { db, user } = requireSessionUser();
    user.fullName = payload.fullName.trim();
    user.updatedAt = new Date().toISOString();
    saveDemoDb(db);
    return sanitizeUser(user);
  },

  async changePassword(payload) {
    await delay();
    const { db, user } = requireSessionUser();
    if (user.password !== payload.currentPassword) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    user.password = payload.newPassword;
    user.updatedAt = new Date().toISOString();
    saveDemoDb(db);
    return { message: 'Password updated successfully' };
  },
};
