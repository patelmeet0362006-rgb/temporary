import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <section className={`bg-white border border-[#E2E4E9] rounded-[8px] ${className}`}>
      {children}
    </section>
  );
}
