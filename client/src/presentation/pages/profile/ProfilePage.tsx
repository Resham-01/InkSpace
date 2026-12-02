import { useState, type FormEvent } from 'react';
import { Shield, UserCheck } from 'lucide-react';
import { useAuth } from '@/application/auth/AuthContext';
import { useToast } from '@/application/toast/ToastContext';
import { getRepositories } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/apiClient';
import { formatDate } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const { notify } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  if (!user) return null;

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setIsSavingProfile(true);
    try {
      const updated = await getRepositories().users.updateProfile({ fullName: fullName.trim() });
      setUser(updated);
      notify({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof ApiError ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify({
        title: 'Password too short',
        description: 'New password must be at least 8 characters.',
        variant: 'error',
      });
      return;
    }
    setIsSavingPassword(true);
    try {
      const res = await getRepositories().users.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      notify({ title: 'Security updated', description: res.message, variant: 'success' });
    } catch (err) {
      notify({
        title: 'Password change failed',
        description: err instanceof ApiError ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight">
          Account & Security
        </h1>
        <p className="mt-1 text-sm text-[#5C5B57]">
          Manage your public byline and account credentials.
        </p>
      </div>

      <section className="rounded-2xl border border-[#E6E4DD] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#1E40AF]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-[#161615]">{user.email}</p>
              <p className="text-xs text-[#5C5B57]">
                Member since {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
          <Badge tone={user.role === 'ADMIN' ? 'accent' : 'neutral'}>{user.role}</Badge>
        </div>

        <form onSubmit={handleProfileSubmit} className="mt-5 max-w-md space-y-4">
          <Input
            label="Display name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Button type="submit" isLoading={isSavingProfile}>
            Save profile
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border border-[#E6E4DD] bg-white p-6">
        <div className="flex items-center gap-2.5 border-b border-[#EFECE6] pb-4">
          <Shield className="h-4 w-4 text-[#1E40AF]" />
          <h2 className="text-base font-semibold text-[#161615]">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordSubmit} className="mt-5 max-w-md space-y-4">
          <Input
            label="Current password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="New password"
            type="password"
            required
            placeholder="At least 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button type="submit" variant="secondary" isLoading={isSavingPassword}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
