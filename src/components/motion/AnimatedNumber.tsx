import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  format: (value: number) => string;
  /** Seconds. Kept under 600ms so figures never delay reading. */
  duration?: number;
  className?: string;
}

/**
 * Counts a figure up to its value once (and between subsequent value changes).
 * Renders the final value immediately when the user prefers reduced motion.
 */
export function AnimatedNumber({
  value,
  format,
  duration = 0.55,
  className = '',
}: AnimatedNumberProps) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduce) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    const from = currentRef.current;
    if (from === value) {
      setDisplay(value);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (value - from) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
        setDisplay(value);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [value, duration, reduce]);

  return <span className={className}>{format(display)}</span>;
}
