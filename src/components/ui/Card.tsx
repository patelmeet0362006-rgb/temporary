import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <section className={`bg-surface border border-line rounded-card shadow-card ${className}`}>
      {children}
    </section>
  );
}
