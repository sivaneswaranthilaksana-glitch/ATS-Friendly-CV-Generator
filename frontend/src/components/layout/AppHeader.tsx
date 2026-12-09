import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CircleHelp, FilePlus2, LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ui/ThemeToggle';

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate('/auth'); };
  const navClass = (active: boolean) => `inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-[#EFEEFF] text-[#5145E5] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]' : 'text-[#667085] hover:bg-[#F6F7FB] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6]'}`;

  return <header className="sticky top-0 z-30 border-b border-[#E3E6EC] bg-white/95 backdrop-blur-sm transition-colors dark:border-[#2A2F3D] dark:bg-[#181B23]/95">
    <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-5">
        <Link to="/dashboard" className="flex shrink-0 items-center gap-2.5 text-[#171A1F] hover:opacity-90 dark:text-[#F3F4F6]">
          <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#5145E5] text-xs font-bold text-white">CV</span>
          <span className="text-sm font-semibold tracking-tight sm:text-[15px]">CVReady</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <Link to="/dashboard" className={navClass(location.pathname === '/dashboard')}><LayoutDashboard className="h-3.5 w-3.5"/>My CVs</Link>
          <Link to="/cvs/new" className={navClass(location.pathname === '/cvs/new')}><FilePlus2 className="h-3.5 w-3.5"/>Templates</Link>
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[#667085] hover:bg-[#F6F7FB] dark:text-[#9CA3AF] dark:hover:bg-[#222634]"><CircleHelp className="h-3.5 w-3.5"/>Help</summary>
            <div className="absolute left-0 top-9 z-50 w-72 rounded-xl border border-[#E3E6EC] bg-white p-4 text-xs shadow-lg dark:border-[#2A2F3D] dark:bg-[#181B23]"><p className="font-semibold">Using CVReady</p><p className="mt-2 leading-relaxed text-[#667085] dark:text-[#9CA3AF]">Create your CV, review the live preview, run ATS checks, compare it with a job advertisement and review AI wording suggestions before accepting them.</p><p className="mt-2 text-[#667085] dark:text-[#9CA3AF]">Need account or theme settings? Open Settings from your profile.</p></div>
          </details>
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        {user && <Link to="/settings" aria-label="Settings" title="Settings" className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E3E6EC] bg-white px-2.5 text-xs font-medium text-[#667085] hover:bg-[#F6F7FB] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#9CA3AF] dark:hover:bg-[#222634]"><Settings className="h-4 w-4 md:hidden"/><span className="hidden sm:inline">{user.fullName}</span></Link>}
        <button type="button" onClick={handleLogout} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#E3E6EC] bg-white px-3 text-xs font-medium text-[#171A1F] hover:bg-[#F6F7FB] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#F3F4F6] dark:hover:bg-[#222634]"><LogOut className="h-3.5 w-3.5 text-[#667085] dark:text-[#9CA3AF]"/><span>Log out</span></button>
      </div>
    </div>
  </header>;
}
