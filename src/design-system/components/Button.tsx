import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'blush' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-forest text-paper border border-forest hover:bg-forest-deep active:translate-y-px shadow-sm',
  secondary:
    'bg-paper text-forest border border-sage hover:bg-sage-tint hover:border-forest active:translate-y-px',
  blush:
    'bg-blush text-forest-deep border border-earth/40 hover:bg-blush-soft hover:border-forest active:translate-y-px',
  ghost:
    'bg-transparent text-forest border border-transparent hover:bg-sage-tint active:translate-y-px',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const sizeClass = size === 'lg' ? 'px-5 py-3 text-base' : 'px-4 py-2 text-sm sm:text-base';
  return (
    <button
      type={type}
      className={`inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
      {...props}
    >
      {icon ? <span className="shrink-0 w-5 h-5 flex items-center justify-center">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}
