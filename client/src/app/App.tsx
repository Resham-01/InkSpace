import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/application/auth/AuthContext';
import { DataModeProvider } from '@/application/data-mode/DataModeContext';
import { ToastProvider } from '@/application/toast/ToastContext';
import { ProtectedRoute } from '@/presentation/components/auth/ProtectedRoute';
import { PublicLayout } from '@/presentation/components/layout/PublicLayout';
import { WorkspaceLayout } from '@/presentation/components/layout/WorkspaceLayout';
import { Button } from '@/presentation/components/ui/Button';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { AdminCategoriesPage } from '@/presentation/pages/admin/AdminCategoriesPage';
import { AdminDashboardPage } from '@/presentation/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/presentation/pages/admin/AdminUsersPage';
import { ForgotPasswordPage } from '@/presentation/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/presentation/pages/auth/LoginPage';
import { RegisterPage } from '@/presentation/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/presentation/pages/auth/ResetPasswordPage';
import { ArticlePage } from '@/presentation/pages/blog/ArticlePage';
import { HomePage } from '@/presentation/pages/blog/HomePage';
import { ProfilePage } from '@/presentation/pages/profile/ProfilePage';
import { PostEditorPage } from '@/presentation/pages/studio/PostEditorPage';
import { StudioPostsPage } from '@/presentation/pages/studio/StudioPostsPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        title="Page not found"
        description="The page you requested does not exist or has been moved."
        action={
          <Link to="/">
            <Button variant="secondary">Return home</Button>
          </Link>
        }
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <DataModeProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/posts/:slug" element={<ArticlePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['AUTHOR', 'ADMIN']} />}>
                <Route element={<WorkspaceLayout section="studio" />}>
                  <Route path="/studio/posts" element={<StudioPostsPage />} />
                  <Route path="/studio/new" element={<PostEditorPage />} />
                  <Route path="/studio/edit/:id" element={<PostEditorPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route element={<WorkspaceLayout section="admin" />}>
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                </Route>
              </Route>
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </DataModeProvider>
    </BrowserRouter>
  );
}
export default App;
