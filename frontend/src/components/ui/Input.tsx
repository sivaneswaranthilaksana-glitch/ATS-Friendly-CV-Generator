import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className = '', ...props }: InputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[#171A1F] dark:text-[#E5E7EB]"
        >
          {label}
        </label>
      )}
      {hint && <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">{hint}</p>}
      <input
        id={inputId}
        className={`w-full rounded-[10px] border bg-[#F6F7FB] px-3 py-2 text-sm text-[#171A1F] placeholder-[#667085]/70 transition-colors focus:border-[#4F46E6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E6]/20 dark:bg-[#11141B] dark:text-[#F3F4F6] dark:placeholder-[#9CA3AF]/60 dark:focus:border-[#635BFF] dark:focus:bg-[#181B23] ${
          error
            ? 'border-red-500 dark:border-red-500'
            : 'border-[#E3E6EC] dark:border-[#2A2F3D]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, id, className = '', ...props }: TextareaProps) {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-xs font-medium text-[#171A1F] dark:text-[#E5E7EB]"
        >
          {label}
        </label>
      )}
      {hint && <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">{hint}</p>}
      <textarea
        id={textareaId}
        className={`w-full rounded-[10px] border bg-[#F6F7FB] px-3 py-2.5 text-sm leading-relaxed text-[#171A1F] placeholder-[#667085]/70 transition-colors focus:border-[#4F46E6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E6]/20 dark:bg-[#11141B] dark:text-[#F3F4F6] dark:placeholder-[#9CA3AF]/60 dark:focus:border-[#635BFF] dark:focus:bg-[#181B23] ${
          error
            ? 'border-red-500 dark:border-red-500'
            : 'border-[#E3E6EC] dark:border-[#2A2F3D]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
