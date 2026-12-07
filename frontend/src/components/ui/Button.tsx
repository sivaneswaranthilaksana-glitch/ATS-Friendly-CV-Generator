import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#4F46E6] text-white hover:bg-[#4338CA] focus-visible:ring-[#4F46E6] dark:bg-[#5B52F0] dark:hover:bg-[#4F46E6]',
  secondary:
    'border border-[#E3E6EC] bg-white text-[#171A1F] hover:bg-[#F6F7FB] focus-visible:ring-[#4F46E6] dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#F3F4F6] dark:hover:bg-[#222634]',
  ghost:
    'bg-transparent text-[#667085] hover:bg-[#F6F7FB] hover:text-[#171A1F] focus-visible:ring-[#4F46E6] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6]',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600 dark:bg-red-600 dark:hover:bg-red-500',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-[8px] gap-1.5',
  md: 'h-10 px-4 text-sm rounded-[10px] gap-2',
  lg: 'h-11 px-5 text-sm rounded-[10px] gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 dark:focus-visible:ring-offset-[#0F1117] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
