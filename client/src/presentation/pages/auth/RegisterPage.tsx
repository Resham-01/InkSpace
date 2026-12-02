import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '@/application/auth/AuthContext';
import { useToast } from '@/application/toast/ToastContext';
import { ApiError } from '@/infrastructure/http/apiClient';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';

export function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    if (password.length < 8) {
      setFieldErrors({ password: 'Password must be at least 8 characters' });
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await register({ fullName, email, password });
      notify({
        title: `Welcome, ${user.fullName}`,
        description: 'Your reader account is ready.',
        variant: 'success',
      });
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.issues?.length) {
          const mapped: Record<string, string> = {};
          for (const issue of err.issues) mapped[issue.field] = issue.message;
          setFieldErrors(mapped);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError('Registration failed');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-20">
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-7 shadow-xs sm:p-8">
        <div className="mb-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#1E40AF]">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B57]">
            Join the publication as a reader. Admins can promote accounts to Author.
          </p>
        </div>

        {formError && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full name"
            required
            placeholder="Alex Rivera"
            value={fullName}
            error={fieldErrors.fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Email address"
            type="email"
            required
            placeholder="alex@example.com"
            value={email}
            error={fieldErrors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            required
            placeholder="At least 8 characters"
            value={password}
            error={fieldErrors.password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C5B57]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#1E40AF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
