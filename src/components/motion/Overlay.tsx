import { useRef, type ReactNode } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

const ENTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MotionDialogProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name when the panel has no visible heading referenced by id. */
  label: string;
  labelledBy?: string;
  dismissible?: boolean;
  panelClassName?: string;
  backdropClassName?: string;
  children: ReactNode;
}

/**
 * Accessible animated modal: backdrop fades, panel settles from 0.98 scale,
 * focus is trapped and restored, and background scroll is locked.
 */
export function MotionDialog({
  open,
  onClose,
  label,
  labelledBy,
  dismissible = true,
  panelClassName = '',
  backdropClassName = 'bg-ink/55',
  children,
}: MotionDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <MotionDialogPanel
          key="dialog"
          onClose={onClose}
          label={label}
          labelledBy={labelledBy}
          dismissible={dismissible}
          panelClassName={panelClassName}
          backdropClassName={backdropClassName}
        >
          {children}
        </MotionDialogPanel>
      )}
    </AnimatePresence>
  );
}

type PanelProps = Omit<MotionDialogProps, 'open'>;

function MotionDialogPanel({
  onClose,
  label,
  labelledBy,
  dismissible = true,
  panelClassName,
  backdropClassName,
  children,
}: PanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(true, panelRef, dismissible ? onClose : undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <m.div
        className={`fixed inset-0 ${backdropClassName}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={dismissible ? onClose : undefined}
        aria-hidden="true"
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`relative outline-none ${panelClassName}`}
        initial={{ opacity: 0, scale: 0.98, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 4 }}
        transition={{ duration: 0.2, ease: ENTER_EASE }}
      >
        {children}
      </m.div>
    </div>
  );
}

interface MotionDrawerProps {
  open: boolean;
  onClose: () => void;
  side?: 'right' | 'left';
  label: string;
  labelledBy?: string;
  dismissible?: boolean;
  panelClassName?: string;
  backdropClassName?: string;
  children: ReactNode;
}

/** Edge-anchored drawer: slides in 240ms, backdrop fades 160ms, exit mirrors enter. */
export function MotionDrawer({
  open,
  onClose,
  side = 'right',
  label,
  labelledBy,
  dismissible = true,
  panelClassName = '',
  backdropClassName = 'bg-ink/45',
  children,
}: MotionDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <MotionDrawerPanel
          key="drawer"
          side={side}
          onClose={onClose}
          label={label}
          labelledBy={labelledBy}
          dismissible={dismissible}
          panelClassName={panelClassName}
          backdropClassName={backdropClassName}
        >
          {children}
        </MotionDrawerPanel>
      )}
    </AnimatePresence>
  );
}

function MotionDrawerPanel({
  side,
  onClose,
  label,
  labelledBy,
  dismissible = true,
  panelClassName,
  backdropClassName,
  children,
}: Omit<MotionDrawerProps, 'open'>) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(true, panelRef, dismissible ? onClose : undefined);

  const isRight = side === 'right';

  return (
    <div
      className={`fixed inset-0 z-50 flex ${isRight ? 'justify-end' : 'justify-start'}`}
    >
      <m.div
        className={`fixed inset-0 ${backdropClassName}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={dismissible ? onClose : undefined}
        aria-hidden="true"
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`relative outline-none ${panelClassName}`}
        initial={{ x: isRight ? '100%' : '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: isRight ? '100%' : '-100%' }}
        transition={{ duration: 0.24, ease: ENTER_EASE }}
      >
        {children}
      </m.div>
    </div>
  );
}
