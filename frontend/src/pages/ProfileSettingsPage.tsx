import { useState, type FormEvent } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import { AppHeader } from '../components/layout/AppHeader';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import type { ThemeMode } from '../types/cv';

export function ProfileSettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName: fullName.trim(), preferredTheme: theme });
      showToast('Profile settings saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTheme = async (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    try {
      await updateProfile({ preferredTheme: nextTheme });
      showToast(`Switched to ${nextTheme} mode.`, 'info');
    } catch {
      // localStorage already updated
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#171A1F] dark:bg-[#0F1117] dark:text-[#F3F4F6]">
      <AppHeader />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Saved CVs
        </button>

        <h1 className="text-2xl font-bold tracking-tight">Profile &amp; Settings</h1>
        <p className="mt-1 text-sm text-[#667085] dark:text-[#9CA3AF]">
          Manage your account details and interface appearance.
        </p>

        <div className="mt-6 space-y-5">
          <Card>
            <h2 className="text-base font-semibold">Account Information</h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <Input
                label="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Email address"
                value={user?.email || ''}
                disabled
                hint="Email is used as your sign-in identifier."
              />
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="mt-1 text-xs text-[#667085] dark:text-[#9CA3AF]">
              Choose Light Mode (matches the original design) or Dark Mode. Your preference is
              saved to your profile and browser.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectTheme('light')}
                className={`flex cursor-pointer items-center gap-3 rounded-[12px] border p-3.5 text-left transition-colors ${
                  theme === 'light'
                    ? 'border-[#4F46E6] bg-[#EDEDFC] text-[#4F46E6] dark:border-[#635BFF] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]'
                    : 'border-[#E3E6EC] bg-[#F6F7FB] text-[#171A1F] hover:border-[#4F46E6]/40 dark:border-[#2A2F3D] dark:bg-[#11141B] dark:text-[#F3F4F6]'
                }`}
              >
                <Sun className="h-4.5 w-4.5" />
                <div>
                  <div className="text-sm font-semibold">Light Mode</div>
                  <div className="text-xs opacity-80">Crisp daylight canvas</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTheme('dark')}
                className={`flex cursor-pointer items-center gap-3 rounded-[12px] border p-3.5 text-left transition-colors ${
                  theme === 'dark'
                    ? 'border-[#4F46E6] bg-[#EDEDFC] text-[#4F46E6] dark:border-[#635BFF] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]'
                    : 'border-[#E3E6EC] bg-[#F6F7FB] text-[#171A1F] hover:border-[#4F46E6]/40 dark:border-[#2A2F3D] dark:bg-[#11141B] dark:text-[#F3F4F6]'
                }`}
              >
                <Moon className="h-4.5 w-4.5" />
                <div>
                  <div className="text-sm font-semibold">Dark Mode</div>
                  <div className="text-xs opacity-80">Low-glare dark workspace</div>
                </div>
              </button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
