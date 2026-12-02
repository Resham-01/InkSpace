import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  LogOut,
  PenSquare,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/application/auth/AuthContext';
import { useDataMode } from '@/application/data-mode/DataModeContext';
import { useToast } from '@/application/toast/ToastContext';
import { getInitials } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';

export function PublicLayout() {
  const { user, logout, hasRole, refreshUser } = useAuth();
  const { mode, switchMode } = useDataMode();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    notify({ title: 'Signed out', variant: 'info' });
    navigate('/');
  };

  const handleModeToggle = async () => {
    const next = mode === 'demo' ? 'http' : 'demo';
    switchMode(next);
    await refreshUser();
    notify({
      title: next === 'demo' ? 'Switched to Preview Mode' : 'Switched to Live Express API',
      description:
        next === 'demo'
          ? 'Using local seeded editorial data for interactive preview.'
          : 'Requests now target /api with CSRF and cookie auth.',
      variant: 'info',
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#161615]">
      <header className="sticky top-0 z-30 border-b border-[#E6E4DD] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#161615] text-white transition group-hover:bg-[#1E40AF]">
                <BookOpen className="h-4 w-4" />
              </span>
              <span className="font-editorial text-xl font-semibold tracking-tight">
                AuthFlow
              </span>
            </Link>

            <nav className="hidden items-center gap-6 text-sm md:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `transition ${isActive ? 'font-medium text-[#161615]' : 'text-[#5C5B57] hover:text-[#161615]'}`
                }
              >
                Articles
              </NavLink>
              {hasRole('AUTHOR', 'ADMIN') && (
                <NavLink
                  to="/studio/posts"
                  className={({ isActive }) =>
                    `transition ${isActive ? 'font-medium text-[#161615]' : 'text-[#5C5B57] hover:text-[#161615]'}`
                  }
                >
                  Studio
                </NavLink>
              )}
              {hasRole('ADMIN') && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `transition ${isActive ? 'font-medium text-[#161615]' : 'text-[#5C5B57] hover:text-[#161615]'}`
                  }
                >
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {hasRole('AUTHOR', 'ADMIN') && (
              <Link to="/studio/new" className="hidden sm:inline-flex">
                <Button variant="secondary" size="sm">
                  <PenSquare className="h-3.5 w-3.5" />
                  Write
                </Button>
              </Link>
            )}

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-[#E6E4DD] bg-white py-1 pl-1.5 pr-2.5 text-sm transition hover:border-[#CFCBC0]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#161615] text-xs font-medium text-white">
                    {getInitials(user.fullName)}
                  </span>
                  <span className="hidden max-w-[120px] truncate font-medium sm:inline">
                    {user.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#5C5B57]" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-[#E6E4DD] bg-white p-1.5 shadow-lg shadow-black/5">
                      <div className="border-b border-[#EFECE6] px-3 py-2.5">
                        <p className="truncate text-sm font-semibold">{user.fullName}</p>
                        <p className="truncate text-xs text-[#5C5B57]">{user.email}</p>
                        <div className="mt-1.5">
                          <Badge tone={user.role === 'ADMIN' ? 'accent' : 'neutral'}>
                            {user.role}
                          </Badge>
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#161615] hover:bg-[#F5F3EE]"
                        >
                          <UserIcon className="h-4 w-4 text-[#5C5B57]" />
                          Account & Profile
                        </Link>
                        {hasRole('AUTHOR', 'ADMIN') && (
                          <Link
                            to="/studio/posts"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#161615] hover:bg-[#F5F3EE]"
                          >
                            <PenSquare className="h-4 w-4 text-[#5C5B57]" />
                            Author Studio
                          </Link>
                        )}
                        {hasRole('ADMIN') && (
                          <Link
                            to="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#161615] hover:bg-[#F5F3EE]"
                          >
                            <ShieldCheck className="h-4 w-4 text-[#5C5B57]" />
                            Admin Console
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-[#EFECE6] pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E6E4DD] bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#5C5B57] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="font-editorial text-sm font-semibold text-[#161615]">
              AuthFlow Editorial
            </span>
            <span>·</span>
            <span>Role-based publishing platform</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DD] bg-white px-2.5 py-1">
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'demo' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              {mode === 'demo' ? 'Preview Data Mode' : 'Live API (/api)'}
            </span>
            <button
              type="button"
              onClick={handleModeToggle}
              className="font-medium text-[#1E40AF] underline-offset-2 hover:underline"
            >
              Switch to {mode === 'demo' ? 'Live API' : 'Preview Mode'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
