import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { AlertCircle, Camera, Keyboard, X } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { MotionDialog } from '../motion/Overlay';
import { Button } from '../ui/Button';

interface BarcodeScannerModalProps {
  open: boolean;
  onDetected: (barcode: string) => void;
  onClose: () => void;
}

function describeCameraError(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'Camera permission was denied. Allow camera access in your browser settings, or type the barcode below.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera was found on this device. Type the barcode below to add the product.';
    case 'NotReadableError':
    case 'TrackStartError':
      return 'The camera is already in use by another app. Close it and try again, or type the barcode below.';
    case 'OverconstrainedError':
      return 'The camera could not start with the requested settings. Type the barcode below instead.';
    default:
      return 'Unable to access the camera. Check your browser permission, or type the barcode below.';
  }
}

export function BarcodeScannerModal({ open, onDetected, onClose }: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  // Keep the latest callback in a ref so parent re-renders never restart the camera stream.
  const onDetectedRef = useRef(onDetected);
  const resultSentRef = useRef(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    resultSentRef.current = false;
    setCameraError(null);
    setManualCode('');
    setStarting(true);

    const deliver = (code: string) => {
      if (resultSentRef.current) return;
      resultSentRef.current = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      onDetectedRef.current(code);
    };

    const startScanner = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('unsupported');
        }

        const reader = new BrowserMultiFormatReader();
        const videoEl = videoRef.current;
        if (!videoEl || cancelled) return;

        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: 'environment' } } },
          videoEl,
          (result) => {
            if (cancelled || !result) return;
            const code = result.getText().trim();
            if (code) deliver(code);
          }
        );

        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
      } catch (err) {
        if (!cancelled) {
          const isUnsupported = err instanceof Error && err.message === 'unsupported';
          setCameraError(
            isUnsupported
              ? 'Camera scanning is not supported in this browser. Type the barcode below instead.'
              : describeCameraError(err)
          );
        }
      } finally {
        if (!cancelled) setStarting(false);
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open]);

  const handleManualSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = manualCode.trim();
    if (!code || resultSentRef.current) return;
    resultSentRef.current = true;
    controlsRef.current?.stop();
    controlsRef.current = null;
    onDetectedRef.current(code);
  };

  return (
    <MotionDialog
      open={open}
      onClose={onClose}
      label="Barcode scanner"
      panelClassName="bg-surface border border-line rounded-panel overflow-hidden w-full max-w-md shadow-panel max-h-[92vh] overflow-y-auto"
    >
      <div className="px-4 py-3.5 border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-burgundy" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-ink">Scan Product Barcode</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer"
          aria-label="Close scanner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {cameraError ? (
          <div
            role="alert"
            className="bg-danger-soft border border-danger-border rounded-[9px] p-4 flex items-start gap-2.5 text-[13px] text-danger"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-medium">Camera unavailable</div>
              <p className="mt-1 text-[12px] leading-relaxed">{cameraError}</p>
            </div>
          </div>
        ) : (
          <div className="relative bg-ink rounded-[10px] overflow-hidden aspect-[4/3]">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
            <m.span
              className="pointer-events-none absolute inset-x-8 top-1/2 h-[2px] -mt-[1px] rounded-full bg-coral shadow-[0_0_14px_3px_rgba(230,75,85,0.55)]"
              animate={reduceMotion ? undefined : { y: [-64, 64, -64] }}
              transition={reduceMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-6 inset-y-8 rounded-[8px] border border-on-ink/25"
              aria-hidden="true"
            />
            {starting && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/70 text-on-ink text-[13px]">
                Starting camera&hellip;
              </div>
            )}
          </div>
        )}

        <p className="text-[12px] text-ink-muted leading-relaxed">
          Align a barcode inside the frame to add it to the cart. Scanning the same barcode again
          automatically increases quantity.
        </p>

        <form onSubmit={handleManualSubmit} className="pt-3 border-t border-line space-y-2">
          <label htmlFor="scanner-manual-code" className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
            <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
            Or type the barcode manually
          </label>
          <div className="flex gap-2">
            <input
              id="scanner-manual-code"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={manualCode}
              onChange={(event) => setManualCode(event.target.value)}
              placeholder="e.g. 2001234567890"
              className="flex-1 h-10 px-3 text-[13px] font-[var(--font-mono)] text-ink placeholder:font-[var(--font-sans)] placeholder:text-ink-faint bg-surface border border-line rounded-control hover:border-line-strong focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
            />
            <Button type="submit" variant="secondary" size="md" disabled={!manualCode.trim()}>
              Use code
            </Button>
          </div>
        </form>
      </div>

      <div className="px-4 py-3 border-t border-line bg-surface-muted flex justify-end">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Close Scanner
        </Button>
      </div>
    </MotionDialog>
  );
}
