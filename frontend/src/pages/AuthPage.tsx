import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const toggleMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        showToast('Signed in successfully.', 'success');
      } else {
        await register(fullName.trim(), email.trim(), password);
        showToast('Account created successfully.', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to authenticate. Please check your connection and try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#171A1F] transition-colors dark:bg-[#0F1117] dark:text-[#F3F4F6] lg:grid lg:grid-cols-2">
      {/* Mobile top header matching Figma mobile sign-in screen */}
      <header className="flex items-center justify-between border-b border-[#E3E6EC] bg-white px-4 py-3 dark:border-[#2A2F3D] dark:bg-[#181B23] lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#5145E5] text-xs font-bold text-white">
            CV
          </span>
          <span className="text-sm font-semibold">CVReady</span>
        </div>
        <ThemeToggle compact />
      </header>

      {/* Left Indigo Hero Panel (Desktop) matching Figma */}
      <section className="hidden flex-col justify-center bg-[#5145E5] px-12 py-16 text-white lg:flex xl:px-20">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/15 text-xs font-bold tracking-tight text-white ring-1 ring-white/25">
              CV
            </span>
            <span className="text-sm font-semibold tracking-tight text-white/95">
              CVReady
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-[36px] leading-[1.15] font-bold tracking-tight text-white">
              A CV that applicant tracking systems can actually read.
            </h1>
            <p className="text-base leading-relaxed text-[#DCD9FF]">
              Create a clear, professional CV for internships and entry-level roles. Check ATS readiness, match job keywords and improve your wording.
            </p>
          </div>

          <ul className="space-y-3 pt-2 text-sm text-[#EFEEFF]">
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DCD9FF]" />
              Single-column, ATS-friendly template
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DCD9FF]" />
              Transparent ATS readiness checks
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DCD9FF]" />
              AI wording help — only from your facts
            </li>
          </ul>
        </div>
      </section>

      {/* Right Authentication Form Panel */}
      <main className="relative flex min-h-[calc(100vh-53px)] flex-col items-center justify-center px-4 py-10 lg:min-h-screen lg:px-10">
        <div className="absolute top-5 right-6 hidden lg:block">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-[420px] rounded-[14px] border border-[#E3E6EC] bg-white p-7 shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:shadow-none">
          <div className="mb-6 space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-[#171A1F] dark:text-[#F3F4F6]">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-[#667085] dark:text-[#9CA3AF]">
              {mode === 'login'
                ? 'Sign in to continue building your CV.'
                : 'Start with a free account — your CVs are saved privately.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <Input
                label="Full name"
                type="text"
                placeholder="Nimal Perera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            )}

            <Input
              label="Email"
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />

            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <div className="mt-5 space-y-2 border-t border-[#E3E6EC] pt-4 text-center dark:border-[#2A2F3D]">
            <button
              type="button"
              onClick={toggleMode}
              className="cursor-pointer text-xs font-medium text-[#5145E5] hover:underline dark:text-[#A5B4FC]"
            >
              {mode === 'login'
                ? 'New here? Create an account'
                : 'Already have an account? Sign in'}
            </button>
            <p className="text-[11px] text-[#667085] dark:text-[#9CA3AF]">
              Secured with Express, JWT, and MongoDB.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
