import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';

interface PageTransitionProps {
  children: ReactNode;
  /** Changing this key replays the entrance animation (usually the route path). */
  routeKey?: string;
  className?: string;
}

/** Route content fades in with a 6px rise; no exit animation so navigation feels instant. */
export function PageTransition({ children, routeKey, className }: PageTransitionProps) {
  const reduce = useReducedMotion();

  return (
    <m.div
      key={routeKey}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      {children}
    </m.div>
  );
}
