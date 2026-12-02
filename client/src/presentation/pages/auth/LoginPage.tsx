import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '@/application/auth/AuthContext';
import { useDataMode } from '@/application/data-mode/DataModeContext';
import { useToast } from '@/application/toast/ToastContext';
import { ApiError } from '@/infrastructure/http/apiClient';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';

export function LoginPage() {
  const { login } = useAuth();
  const { mode } = useDataMode();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitCredentials = async (targetEmail: string, targetPassword: string) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await login({ email: targetEmail, password: targetPassword });
      notify({ title: `Welcome back, ${user.fullName}`, variant: 'success' });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitCredentials(email, password);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-20">
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-7 shadow-xs sm:p-8">
        <div className="mb-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#1E40AF]">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-[#5C5B57]">
            Access your reading list, author studio, or admin workspace.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div>
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="mt-1.5 text-right">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#1E40AF] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Sign in
          </Button>
        </form>

        {mode === 'demo' && (
          <div className="mt-6 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
            <p className="text-xs font-medium text-[#5C5B57]">
              Preview Mode Quick Sign-In
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                { label: 'Admin', email: 'admin@authflow.dev' },
                { label: 'Author', email: 'author@authflow.dev' },
                { label: 'Reader', email: 'reader@authflow.dev' },
              ].map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setEmail(demo.email);
                    setPassword('Password123!');
                    void submitCredentials(demo.email, 'Password123!');
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161615] transition hover:border-[#1E40AF] hover:text-[#1E40AF]"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-[#5C5B57]">
          New to AuthFlow?{' '}
          <Link to="/register" className="font-medium text-[#1E40AF] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
