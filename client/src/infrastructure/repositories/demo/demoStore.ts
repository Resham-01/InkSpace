import type { Category } from '@/domain/entities/category';
import type { Post } from '@/domain/entities/post';
import type { Role, User } from '@/domain/entities/user';

export interface DemoUserRecord extends User {
  password: string;
}

export interface DemoDatabase {
  users: DemoUserRecord[];
  categories: Category[];
  posts: Post[];
  currentUserId: string | null;
  resetTokens: Record<string, string>; // token -> userId
}

const STORAGE_KEY = 'authflow_demo_db_v1';

const SEED_USERS: DemoUserRecord[] = [
  {
    id: 'usr-admin-1',
    fullName: 'Elena Vance',
    email: 'admin@authflow.dev',
    password: 'Password123!',
    role: 'ADMIN',
    createdAt: '2026-10-01T09:00:00.000Z',
  },
  {
    id: 'usr-author-1',
    fullName: 'Marcus Chen',
    email: 'author@authflow.dev',
    password: 'Password123!',
    role: 'AUTHOR',
    createdAt: '2026-10-12T11:30:00.000Z',
  },
  {
    id: 'usr-reader-1',
    fullName: 'Sofia Patel',
    email: 'reader@authflow.dev',
    password: 'Password123!',
    role: 'READER',
    createdAt: '2026-11-03T15:45:00.000Z',
  },
];

const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-security',
    name: 'Security & Auth',
    slug: 'security-auth',
    createdAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 'cat-architecture',
    name: 'System Architecture',
    slug: 'system-architecture',
    createdAt: '2026-10-02T10:00:00.000Z',
  },
  {
    id: 'cat-databases',
    name: 'PostgreSQL & Prisma',
    slug: 'postgresql-prisma',
    createdAt: '2026-10-03T10:00:00.000Z',
  },
  {
    id: 'cat-frontend',
    name: 'Frontend Craft',
    slug: 'frontend-craft',
    createdAt: '2026-10-04T10:00:00.000Z',
  },
];

const SEED_POSTS: Post[] = [
  {
    id: 'post-1',
    title: 'Designing Cookie-First JWT Authentication with Refresh Rotation',
    slug: 'designing-cookie-first-jwt-authentication-with-refresh-rotation',
    description:
      'Why storing short-lived access tokens in HttpOnly cookies paired with hashed opaque refresh tokens eliminates whole classes of XSS token theft.',
    content: `## Why Browser Storage Falls Short

Storing bearer tokens in \`localStorage\` leaves them exposed to any third-party script or XSS vector running on your origin. Moving access and refresh tokens into \`HttpOnly\`, \`SameSite=Strict\` cookies keeps credentials out of JavaScript reach entirely.

### The Two-Token Contract

1. **Access Token (JWT, 15m):** Signed with an asymmetric or strong HMAC secret and carrying only \`sub\` (user ID). Every authenticated middleware call re-reads the user's current role from PostgreSQL so demotions take effect immediately.
2. **Refresh Token (Opaque, 7d):** Generated with 48 cryptographically random bytes. Only its SHA-256 hash lives in the database alongside \`expiresAt\` and \`revokedAt\`.

> Security is rarely about a single silver bullet; it is the discipline of narrowing every blast radius.

### Closing the CSRF Loop

Because browsers automatically attach cookies on cross-origin form posts, pairing \`HttpOnly\` auth cookies with a readable double-submit \`csrfToken\` cookie echoed in \`X-CSRF-Token\` blocks forged mutations while preserving seamless SPA ergonomics.

\`\`\`ts
if (response.status === 401 && !retried) {
  const ok = await attemptTokenRefresh();
  if (ok) return retryRequest();
}
\`\`\`

With single-flight refresh deduplication on the client, concurrent API calls wait on one rotation request instead of racing and revoking valid sessions.`,
    featuredImage:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80',
    status: 'PUBLISHED',
    authorId: 'usr-admin-1',
    categoryId: 'cat-security',
    createdAt: '2026-11-18T08:00:00.000Z',
    updatedAt: '2026-11-18T09:15:00.000Z',
    publishedAt: '2026-11-18T09:15:00.000Z',
  },
  {
    id: 'post-2',
    title: 'Clean Architecture in React: Separating Domain Contracts from Fetch',
    slug: 'clean-architecture-in-react-separating-domain-contracts-from-fetch',
    description:
      'How repository interfaces and thin application hooks keep your UI components decoupled, testable, and resilient to backend changes.',
    content: `## Dependency Direction Matters

Most frontend codebases start clean and slowly tangle \`fetch\` calls, URL paths, and UI state inside sprawling components. When an API contract shifts or offline preview mode is needed, every component has to be rewritten.

### Four Pragmatic Layers

- **Domain:** Pure TypeScript entities (\`Post\`, \`User\`, \`Category\`) and repository interfaces. Zero React or DOM imports.
- **Infrastructure:** Concrete HTTP repositories using \`apiRequest\`, plus optional in-memory/demo adapters behind the same interface.
- **Application:** Context providers and hooks (\`AuthContext\`, \`usePosts\`) that orchestrate loading, error mapping, and optimistic updates.
- **Presentation:** Stateless UI primitives and feature pages focused solely on layout, accessibility, and user interaction.

### Why It Pays Off Early

With clear boundaries, adding Zod field-error rendering, single-flight token refresh, or role-based route guards happens in one place rather than across thirty components.`,
    featuredImage:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1400&q=80',
    status: 'PUBLISHED',
    authorId: 'usr-author-1',
    categoryId: 'cat-architecture',
    createdAt: '2026-11-22T10:30:00.000Z',
    updatedAt: '2026-11-22T12:00:00.000Z',
    publishedAt: '2026-11-22T12:00:00.000Z',
  },
  {
    id: 'post-3',
    title: 'Indexing PostgreSQL Feeds for Sub-10ms Editorial Queries in Prisma',
    slug: 'indexing-postgresql-feeds-for-sub-10ms-editorial-queries-in-prisma',
    description:
      'Composite indexes on (status, publishedAt) and selective projections prevent sequential scans as your publication scales.',
    content: `## Designing Indexes Around Real Queries

Your homepage feed asks PostgreSQL a very specific question: give me the newest \`PUBLISHED\` posts ordered by \`publishedAt DESC\`, optionally filtered by \`categoryId\`.

### Composite Index Order

Putting \`status\` before \`publishedAt\` in \`@@index([status, publishedAt])\` lets PostgreSQL jump directly to published rows already sorted in index order.

- Filter by \`status = 'PUBLISHED'\` first
- Walk the B-tree backwards for \`ORDER BY publishedAt DESC\`
- Stop after \`LIMIT 9\` without sorting thousands of draft rows

### Avoiding Over-Fetching

Never serialize \`User.password\` or unnecessary full article bodies on list endpoints when a summary card only needs \`id\`, \`title\`, \`slug\`, \`description\`, \`publishedAt\`, and author name.`,
    featuredImage:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80',
    status: 'PUBLISHED',
    authorId: 'usr-author-1',
    categoryId: 'cat-databases',
    createdAt: '2026-11-25T14:20:00.000Z',
    updatedAt: '2026-11-25T15:00:00.000Z',
    publishedAt: '2026-11-25T15:00:00.000Z',
  },
  {
    id: 'post-4',
    title: 'Editorial Typography: Building Calm Long-Form Reading Experiences',
    slug: 'editorial-typography-building-calm-long-form-reading-experiences',
    description:
      'Measure, line height, warm paper surfaces, and restrained contrast turn dense technical writing into effortless reading.',
    content: `## Reading Is a Physical Ergonomic Task

Bright pure-white backgrounds paired with cramped 90-character lines fatigue readers within minutes. Calm editorial systems borrow from print: warm off-white surfaces, generous vertical rhythm, and 65-character measures.

### Practical Rules of Thumb

1. Keep article body width around \`65ch–70ch\` for comfortable saccade jumps.
2. Pair an expressive editorial serif for display headlines with a neutral geometric sans for navigation, metadata, and tables.
3. Reserve saturated accent color for primary actions and active states rather than decorating every card border.`,
    featuredImage:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=80',
    status: 'PUBLISHED',
    authorId: 'usr-admin-1',
    categoryId: 'cat-frontend',
    createdAt: '2026-11-28T09:10:00.000Z',
    updatedAt: '2026-11-28T09:40:00.000Z',
    publishedAt: '2026-11-28T09:40:00.000Z',
  },
  {
    id: 'post-5',
    title: 'Draft: Rate Limiting & Account Lockout Trade-Offs at the Edge',
    slug: 'draft-rate-limiting-and-account-lockout-trade-offs-at-the-edge',
    description:
      'Balancing brute-force protection on login and password-reset endpoints against shared NAT false positives.',
    content: `## Work in Progress

Notes on sliding-window rate limits per IP + email pair, \`trust proxy\` configuration behind reverse proxies, and graceful \`429\` Retry-After feedback in the UI.`,
    featuredImage: null,
    status: 'DRAFT',
    authorId: 'usr-author-1',
    categoryId: 'cat-security',
    createdAt: '2026-12-01T16:00:00.000Z',
    updatedAt: '2026-12-01T16:20:00.000Z',
    publishedAt: null,
  },
];

function createSeedDatabase(): DemoDatabase {
  return {
    users: structuredClone(SEED_USERS),
    categories: structuredClone(SEED_CATEGORIES),
    posts: structuredClone(SEED_POSTS),
    currentUserId: null,
    resetTokens: {},
  };
}

export function loadDemoDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoDatabase;
    }
  } catch {
    // Fall back to fresh seed
  }
  const seeded = createSeedDatabase();
  saveDemoDb(seeded);
  return seeded;
}

export function saveDemoDb(db: DemoDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function sanitizeUser(record: DemoUserRecord): User {
  const { password: _password, ...user } = record;
  return user;
}

export function hydratePost(post: Post, db: DemoDatabase): Post {
  const author = db.users.find((u) => u.id === post.authorId);
  const category = post.categoryId
    ? db.categories.find((c) => c.id === post.categoryId) ?? null
    : null;
  return {
    ...post,
    author: author
      ? { id: author.id, fullName: author.fullName, role: author.role }
      : { id: post.authorId, fullName: 'Unknown Author', role: 'AUTHOR' as Role },
    category: category ? { id: category.id, name: category.name, slug: category.slug } : null,
  };
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
