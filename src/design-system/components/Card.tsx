import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'section' | 'article' | 'div';
  tone?: 'paper' | 'sage' | 'blush';
  children: ReactNode;
}

const TONE_CLASSES = {
  paper: 'bg-paper border-border-warm',
  sage: 'bg-sage-tint border-sage',
  blush: 'bg-blush-soft border-blush',
};

export function Card({
  as: Tag = 'div',
  tone = 'paper',
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <Tag
      className={`notebook-card rounded-2xl border p-4 sm:p-5 shadow-[var(--shadow-sheet)] ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
