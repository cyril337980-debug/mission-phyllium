import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  children,
  className = '',
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={props['aria-pressed'] ?? active}
      className={`inline-flex min-w-[var(--target-min)] min-h-[var(--target-min)] items-center justify-center rounded-xl border transition-colors cursor-pointer ${
        active
          ? 'bg-forest text-paper border-forest hover:bg-forest-deep'
          : 'bg-paper text-forest border-border-warm hover:bg-sage-tint hover:border-forest'
      } ${className}`}
      {...props}
    >
      <span className="w-5 h-5 flex items-center justify-center">{children}</span>
    </button>
  );
}
