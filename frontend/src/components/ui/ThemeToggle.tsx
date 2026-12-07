import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const { user, updateProfile } = useAuth();

  const handleToggle = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    toggleTheme();
    if (user) {
      updateProfile({ preferredTheme: nextTheme }).catch(() => {
        // localStorage already preserves theme if offline/transiently unavailable
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#E3E6EC] bg-white px-2.5 text-xs font-medium text-[#171A1F] transition-colors hover:bg-[#F6F7FB] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#F3F4F6] dark:hover:bg-[#222634]"
    >
      {theme === 'light' ? (
        <>
          <Moon className="h-4 w-4 text-[#667085]" />
          {!compact && <span className="hidden sm:inline">Dark</span>}
        </>
      ) : (
        <>
          <Sun className="h-4 w-4 text-amber-400" />
          {!compact && <span className="hidden sm:inline">Light</span>}
        </>
      )}
    </button>
  );
}
