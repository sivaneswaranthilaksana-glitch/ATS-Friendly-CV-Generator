import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ui/ThemeToggle';

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3E6EC] bg-white/95 backdrop-blur-sm transition-colors dark:border-[#2A2F3D] dark:bg-[#181B23]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 text-[#171A1F] transition-opacity hover:opacity-90 dark:text-[#F3F4F6]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#4F46E6] text-xs font-bold tracking-tight text-white">
              CV
            </span>
            <span className="text-sm font-semibold tracking-tight sm:text-[15px]">
              ATS CV Generator
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-[#EDEDFC] text-[#4F46E6] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]'
                  : 'text-[#667085] hover:bg-[#F6F7FB] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6]'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Saved CVs
            </Link>
            <Link
              to="/settings"
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === '/settings'
                  ? 'bg-[#EDEDFC] text-[#4F46E6] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]'
                  : 'text-[#667085] hover:bg-[#F6F7FB] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6]'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Profile &amp; Settings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {user && (
            <Link
              to="/settings"
              aria-label="Profile & Settings"
              title="Profile & Settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E3E6EC] bg-white px-2.5 text-xs font-medium text-[#667085] transition-colors hover:bg-[#F6F7FB] hover:text-[#171A1F] md:border-transparent md:bg-transparent md:px-2 dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6] md:dark:border-transparent md:dark:bg-transparent"
            >
              <Settings className="h-4 w-4 md:hidden" />
              <span className="hidden sm:inline">{user.fullName}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#E3E6EC] bg-white px-3 text-xs font-medium text-[#171A1F] transition-colors hover:bg-[#F6F7FB] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#F3F4F6] dark:hover:bg-[#222634]"
          >
            <LogOut className="h-3.5 w-3.5 text-[#667085] dark:text-[#9CA3AF]" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
