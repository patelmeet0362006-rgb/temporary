import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds of delay, used to stagger grid items. Keep total stagger under ~360ms. */
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
}

/** Reveals its children once as they scroll into view. Static when reduced motion is on. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
  once = true,
  amount = 0.2,
}: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.34, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
