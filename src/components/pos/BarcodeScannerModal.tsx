import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { AlertCircle, Camera, X } from 'lucide-react';
import { m } from 'motion/react';
import { MotionDialog } from '../motion/Overlay';
import { Button } from '../ui/Button';

interface BarcodeScannerModalProps {
  open: boolean;
  onDetected: (barcode: string) => void;
  onClose: () => void;
}

export function BarcodeScannerModal({ open, onDetected, onClose }: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setCameraError(null);
    setStarting(true);

    const startScanner = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(
            'Camera access is not supported in this browser. Use manual barcode entry instead.'
          );
        }

        const reader = new BrowserMultiFormatReader();
        const videoEl = videoRef.current;
        if (!videoEl || cancelled) return;

        const controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
            },
          },
          videoEl,
          (result, error) => {
            if (cancelled) return;
            if (result) {
              const code = result.getText().trim();
              if (code) {
                controlsRef.current?.stop();
                controlsRef.current = null;
                onDetected(code);
              }
            }
            // Ignore continuous NotFoundException frames while searching for a barcode
            if (error && error.name !== 'NotFoundException') {
              // Keep scanning smoothly unless camera breaks
            }
          }
        );

        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
      } catch (err) {
        if (!cancelled) {
          setCameraError(
            err instanceof Error
              ? err.message
              : 'Unable to access camera. Allow camera permission or enter the barcode manually.'
          );
        }
      } finally {
        if (!cancelled) {
          setStarting(false);
        }
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open, onDetected]);

  return (
    <MotionDialog
      open={open}
      onClose={onClose}
      label="Barcode scanner"
      panelClassName="bg-surface border border-line rounded-panel overflow-hidden w-full max-w-md shadow-panel"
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
          <div className="bg-danger-soft border border-danger-border rounded-[9px] p-4 flex items-start gap-2.5 text-[13px] text-danger">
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
              animate={{ y: [-64, 64, -64] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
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
      </div>

      <div className="px-4 py-3 border-t border-line bg-surface-muted flex justify-end">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Close Scanner
        </Button>
      </div>
    </MotionDialog>
  );
}
