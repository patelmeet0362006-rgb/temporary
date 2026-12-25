import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { AlertCircle, Camera, X } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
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

  useEscapeKey(open, onClose);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setCameraError(null);
    setStarting(true);

    const startScanner = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera access is not supported in this browser. Use manual barcode entry instead.');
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

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Barcode scanner"
    >
      <div className="fixed inset-0 bg-[#161920]/60" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white border border-[#E2E4E9] rounded-[10px] overflow-hidden w-full max-w-md shadow-[0_12px_32px_rgba(22,25,32,0.18)]">
        <div className="px-4 py-3.5 border-b border-[#E2E4E9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#254E8A]" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-[#161920]">Scan Product Barcode</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer"
            aria-label="Close scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {cameraError ? (
            <div className="bg-[#FEF3F2] border border-[#FECACA] rounded-[8px] p-4 flex items-start gap-2.5 text-[13px] text-[#B42318]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-medium">Camera unavailable</div>
                <p className="mt-1 text-[12px] leading-relaxed">{cameraError}</p>
              </div>
            </div>
          ) : (
            <div className="relative bg-[#161920] rounded-[8px] overflow-hidden aspect-[4/3]">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              <div className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2 h-[2px] bg-[#254E8A]/90" />
              {starting && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#161920]/70 text-white text-[13px]">
                  Starting camera…
                </div>
              )}
            </div>
          )}

          <p className="text-[12px] text-[#5C6470] leading-relaxed">
            Align a barcode inside the frame to add it to the cart. Scanning the same barcode again automatically increases quantity.
          </p>
        </div>

        <div className="px-4 py-3 border-t border-[#E2E4E9] bg-[#F8F9FB] flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Scanner
          </Button>
        </div>
      </div>
    </div>
  );
}
