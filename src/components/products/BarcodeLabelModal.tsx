import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import JsBarcode from 'jsbarcode';
import { AlertCircle, Printer, ScanBarcode, Smartphone, X } from 'lucide-react';
import type { Product } from '../../types/product';
import { formatINR } from '../../utils/formatters';
import { MotionDialog } from '../motion/Overlay';
import { Button } from '../ui/Button';

interface BarcodeLabelModalProps {
  product: Product | null;
  onClose: () => void;
}

interface BarcodeSvgProps {
  value: string;
  className?: string;
  barHeight: number;
  barWidth: number;
  fontSize?: number;
}

/** Renders a Code 128 barcode with JsBarcode and reports values it cannot encode. */
function BarcodeSvg({ value, className, barHeight, barWidth, fontSize = 14 }: BarcodeSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      JsBarcode(svg, value, {
        format: 'CODE128',
        displayValue: true,
        fontSize,
        height: barHeight,
        width: barWidth,
        margin: 6,
        lineColor: '#2B1418',
        background: '#FFFFFF',
      });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [value, barHeight, barWidth, fontSize]);

  if (failed) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 text-[12px] text-danger bg-danger-soft border border-danger-border rounded-[7px] px-3 py-2"
      >
        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        This barcode could not be rendered as Code 128. Check the code for unsupported characters.
      </div>
    );
  }

  return <svg ref={svgRef} className={className} role="img" aria-label={`Barcode ${value}`} />;
}

/**
 * Shows a scannable barcode for a product: large on screen so a phone camera
 * can read a laptop display, plus a print-only label sheet.
 */
export function BarcodeLabelModal({ product, onClose }: BarcodeLabelModalProps) {
  const open = Boolean(product);

  return (
    <>
      <MotionDialog
        open={open}
        onClose={onClose}
        label="Product barcode label"
        labelledBy="barcode-label-title"
        panelClassName="bg-surface border border-line rounded-panel w-full max-w-lg shadow-panel max-h-[92vh] overflow-y-auto"
      >
        {product && (
          <>
            <div className="px-5 py-4 border-b border-line flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-[9px] bg-champagne-soft border border-champagne-border text-champagne-ink flex items-center justify-center shrink-0">
                  <ScanBarcode className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 id="barcode-label-title" className="text-[16px] font-semibold text-ink leading-tight">
                    Barcode label
                  </h2>
                  <p className="text-[12px] text-ink-muted mt-0.5 truncate">
                    {product.name} &middot; {product.sku}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer shrink-0"
                aria-label="Close barcode label"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4">
              <div className="rounded-[10px] border border-line bg-surface-muted px-4 py-5 flex flex-col items-center gap-2">
                <BarcodeSvg
                  value={product.barcode}
                  className="w-full max-w-full h-auto"
                  barHeight={110}
                  barWidth={3}
                  fontSize={16}
                />
                <div className="text-[12px] text-ink-muted">
                  {formatINR(product.sellingPrice)} &middot; {product.category}
                </div>
                <p className="sr-only">
                  Barcode value {product.barcode}. Scan with a barcode scanner or type it at the POS
                  Billing barcode field.
                </p>
              </div>

              <div className="flex items-start gap-2.5 bg-champagne-soft border border-champagne-border rounded-[9px] px-3.5 py-3 text-[12px] text-ink-soft leading-relaxed">
                <Smartphone className="w-4 h-4 text-champagne-ink shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="font-semibold text-ink">Scanning from a phone?</strong> Open
                  RetailIQ POS Billing on the phone (signed in to the same shop), tap{' '}
                  <strong className="font-medium text-ink">Scan Camera</strong>, then point the
                  phone at this barcode on the laptop screen. Scanning adds the product to the cart
                  on the device that scans it. The code can also be typed into the POS barcode
                  field on either device.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line bg-surface-muted flex items-center justify-end gap-2.5">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print label
              </Button>
            </div>
          </>
        )}
      </MotionDialog>

      {product &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="barcode-print-sheet">
            <div className="barcode-print-label">
              <div className="barcode-print-store">RetailIQ</div>
              <div className="barcode-print-name">{product.name}</div>
              <BarcodeSvg value={product.barcode} className="barcode-print-code" barHeight={70} barWidth={2} fontSize={14} />
              <div className="barcode-print-meta">
                <span>SKU {product.sku}</span>
                <span>{formatINR(product.sellingPrice)}</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
