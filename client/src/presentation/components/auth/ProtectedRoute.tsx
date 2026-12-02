import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '@/domain/entities/user';
import { useAuth } from '@/application/auth/AuthContext';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-6 py-16">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
