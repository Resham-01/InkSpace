import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { getRepositories } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/apiClient';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPreviewToken(null);
    setIsSubmitting(true);
    try {
      const res = await getRepositories().auth.forgotPassword(email);
      setMessage(res.message);
      if (res.resetTokenPreview) setPreviewToken(res.resetTokenPreview);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to send reset request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-20">
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-7 shadow-xs sm:p-8">
        <div className="mb-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#1E40AF]">
            <Mail className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            Reset password
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B57]">
            Enter your account email and we will issue a single-use reset link.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <p>{message}</p>
            {previewToken && (
              <Link
                to={`/reset-password?token=${encodeURIComponent(previewToken)}`}
                className="inline-block font-medium text-[#1E40AF] underline"
              >
                Continue to reset password with generated token →
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Send reset link
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C5B57]">
          Remembered it?{' '}
          <Link to="/login" className="font-medium text-[#1E40AF] hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
