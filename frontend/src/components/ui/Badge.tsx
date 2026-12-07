import type { ReactNode } from 'react';

type BadgeVariant = 'pass' | 'warning' | 'brand' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  pass: 'bg-[#E6F6F0] text-[#12805C] dark:bg-[#102D24] dark:text-[#6EE7B7]',
  warning: 'bg-[#FFF3DF] text-[#A15C08] dark:bg-[#2E2211] dark:text-[#FCD34D]',
  brand: 'bg-[#EDEDFC] text-[#4F46E6] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]',
  neutral: 'bg-[#F6F7FB] text-[#667085] dark:bg-[#222634] dark:text-[#9CA3AF]',
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
