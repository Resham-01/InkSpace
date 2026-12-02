import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { getRepositories } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/apiClient';
import { useToast } from '@/application/toast/ToastContext';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await getRepositories().auth.resetPassword({ token, password });
      notify({ title: 'Password updated', description: res.message, variant: 'success' });
      navigate('/login');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-20">
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-7 shadow-xs sm:p-8">
        <div className="mb-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#1E40AF]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            Choose a new password
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B57]">
            Paste your reset token and set a new password for your account.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Reset token"
            required
            placeholder="Paste reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <Input
            label="New password"
            type="password"
            required
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Update password
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C5B57]">
          <Link to="/login" className="font-medium text-[#1E40AF] hover:underline">
            Return to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
