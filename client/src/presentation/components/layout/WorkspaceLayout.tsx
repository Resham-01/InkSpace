import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  FolderTree,
  LayoutDashboard,
  PenSquare,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useAuth } from '@/application/auth/AuthContext';
import { Badge } from '@/presentation/components/ui/Badge';

interface NavItem {
  to: string;
  label: string;
  icon: typeof FileText;
  end?: boolean;
}

export function WorkspaceLayout({ section }: { section: 'studio' | 'admin' }) {
  const { user, hasRole } = useAuth();

  const studioLinks: NavItem[] = [
    { to: '/studio/posts', label: 'My Posts', icon: FileText, end: true },
    { to: '/studio/new', label: 'New Article', icon: PenSquare },
    { to: '/profile', label: 'Profile', icon: UserIcon },
  ];

  const adminLinks: NavItem[] = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users & Roles', icon: Users },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/studio/posts', label: 'All Posts', icon: FileText },
  ];

  const links = section === 'admin' ? adminLinks : studioLinks;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161615]">
      <header className="border-b border-[#E6E4DD] bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5B57] transition hover:text-[#161615]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Blog
            </Link>
            <span className="h-4 w-px bg-[#E6E4DD]" />
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1E40AF]" />
              <span className="text-sm font-semibold">
                {section === 'admin' ? 'Admin Console' : 'Editorial Studio'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {section === 'studio' && hasRole('ADMIN') && (
              <Link
                to="/admin"
                className="text-xs font-medium text-[#1E40AF] hover:underline"
              >
                Admin Console
              </Link>
            )}
            {section === 'admin' && (
              <Link
                to="/studio/posts"
                className="text-xs font-medium text-[#5C5B57] hover:text-[#161615]"
              >
                Author Studio
              </Link>
            )}
            {user && <Badge tone={user.role === 'ADMIN' ? 'accent' : 'neutral'}>{user.role}</Badge>}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white text-[#161615] shadow-xs ring-1 ring-[#E6E4DD]'
                      : 'text-[#5C5B57] hover:bg-white/60 hover:text-[#161615]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
