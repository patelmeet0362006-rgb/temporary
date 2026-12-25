import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { Check, Package, Pause, Play, RotateCcw, Sparkles, Store } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

type Beat = 0 | 1 | 2 | 3;
type Tone = 'crimson' | 'gold' | 'ok';

interface StageState {
  beat: Beat;
  scanning: boolean;
  product: 'butter' | 'tea';
  productName: string;
  productMeta: string;
  hasItems: boolean;
  line1In: boolean;
  line2In: boolean;
  paid: boolean;
  invoiceIn: boolean;
  qty1: number;
  bar1: number;
  qty2: number;
  bar2: number;
  slot1Low: boolean;
  modeText: string;
  modeTone?: Tone;
  shelfTagText: string;
  shelfTagTone?: Tone;
  insightLive: boolean;
  insightText: string;
  insightTagText: string;
  insightTagTone?: Tone;
  actionIn: boolean;
}

const INSIGHT_TEXT =
  'Butter is down to 3 units \u2014 roughly 1.2 days of cover. Draft a 24-unit PO with Amul Agency?';

const BASE_STATE: StageState = {
  beat: 0,
  scanning: false,
  product: 'butter',
  productName: 'Amul Butter 100g',
  productMeta: `${formatINR(58)} \u00b7 ready to scan`,
  hasItems: false,
  line1In: false,
  line2In: false,
  paid: false,
  invoiceIn: false,
  qty1: 5,
  bar1: 42,
  qty2: 12,
  bar2: 80,
  slot1Low: false,
  modeText: 'Ready',
  shelfTagText: 'In sync',
  insightLive: false,
  insightText: 'Watching today\u2019s counter\u2026',
  insightTagText: 'Listening',
  actionIn: false,
};

const SETTLED_STATE: StageState = {
  ...BASE_STATE,
  beat: 3,
  product: 'tea',
  productName: 'Tata Tea 250g',
  productMeta: `${formatINR(135)} \u00b7 1 of 1 unit`,
  hasItems: true,
  line1In: true,
  line2In: true,
  paid: true,
  invoiceIn: true,
  qty1: 3,
  bar1: 25,
  qty2: 11,
  bar2: 72,
  slot1Low: true,
  modeText: 'Paid',
  modeTone: 'ok',
  shelfTagText: 'Reorder point',
  shelfTagTone: 'gold',
  insightLive: true,
  insightText: INSIGHT_TEXT,
  insightTagText: 'Suggestion',
  insightTagTone: 'gold',
  actionIn: true,
};

const RAIL_NODES = ['Scan', 'Bill', 'Shelf', 'Insight'] as const;

interface CounterEngine {
  replay: () => void;
  togglePause: () => void;
}

/**
 * The Counter Rhythm loop: scan → bill → shelf → insight, on an 8.6s cycle.
 * Pauses off-screen and when the shopper pauses it; reduced motion shows the settled frame.
 */
export function CounterStage() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLElement>(null);
  const engineRef = useRef<CounterEngine | null>(null);
  const [stage, setStage] = useState<StageState>(() => (reduce ? SETTLED_STATE : BASE_STATE));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const totalEl = totalRef.current;
    if (!root || !totalEl) return;

    const patch = (next: Partial<StageState>) => setStage((current) => ({ ...current, ...next }));

    if (reduce) {
      setStage(SETTLED_STATE);
      totalEl.textContent = formatINR(251);
      return;
    }

    let timers: number[] = [];
    let loopTimer: number | null = null;
    let raf = 0;
    let pausedNow = false;
    let inView = false;
    let started = false;

    const clearTimers = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };
    const clearLoop = () => {
      if (loopTimer !== null) {
        window.clearTimeout(loopTimer);
        loopTimer = null;
      }
    };
    const clearAll = () => {
      clearTimers();
      clearLoop();
      cancelAnimationFrame(raf);
    };
    const at = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const tweenTotal = (to: number, from: number) => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / 520);
        const eased = 1 - Math.pow(1 - progress, 3);
        totalEl.textContent = formatINR(from + (to - from) * eased);
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const run = () => {
      clearAll();
      setStage(BASE_STATE);
      totalEl.textContent = formatINR(0);

      at(450, () =>
        patch({
          modeText: 'Scanning',
          modeTone: 'crimson',
          scanning: true,
          productMeta: `${formatINR(58)} \u00b7 scanning barcode`,
        })
      );
      at(1300, () => {
        patch({
          scanning: false,
          line1In: true,
          hasItems: true,
          qty1: 3,
          bar1: 25,
          beat: 1,
          modeText: 'Item added',
          modeTone: undefined,
          productMeta: `${formatINR(58)} \u00b7 next item\u2026`,
        });
        tweenTotal(116, 0);
      });
      at(2050, () =>
        patch({
          product: 'tea',
          productName: 'Tata Tea 250g',
          productMeta: `${formatINR(135)} \u00b7 scanning barcode`,
          scanning: true,
          modeText: 'Scanning',
          modeTone: 'crimson',
        })
      );
      at(2950, () => {
        patch({
          scanning: false,
          line2In: true,
          qty2: 11,
          bar2: 72,
          productMeta: `${formatINR(135)} \u00b7 added`,
          modeText: 'Item added',
          modeTone: undefined,
          beat: 2,
        });
        tweenTotal(251, 116);
      });
      at(3500, () => patch({ paid: true, invoiceIn: true, modeText: 'Paid', modeTone: 'ok', beat: 3 }));
      at(3900, () => patch({ slot1Low: true, shelfTagText: 'Reorder point', shelfTagTone: 'gold' }));
      at(4300, () =>
        patch({
          insightLive: true,
          insightText: INSIGHT_TEXT,
          insightTagText: 'Suggestion',
          insightTagTone: 'gold',
        })
      );
      at(4750, () => patch({ actionIn: true }));
    };

    const scheduleLoop = () => {
      clearLoop();
      if (pausedNow || !inView) return;
      loopTimer = window.setTimeout(() => {
        loopTimer = null;
        if (pausedNow || !inView) return;
        run();
        scheduleLoop();
      }, 8600);
    };

    engineRef.current = {
      replay: () => {
        pausedNow = false;
        setPaused(false);
        run();
        scheduleLoop();
      },
      togglePause: () => {
        pausedNow = !pausedNow;
        setPaused(pausedNow);
        if (pausedNow) {
          clearAll();
        } else if (inView) {
          run();
          scheduleLoop();
        }
      },
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView) {
            if (!started) {
              started = true;
              run();
              scheduleLoop();
            } else if (!pausedNow && loopTimer === null) {
              run();
              scheduleLoop();
            }
          } else {
            clearAll();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      clearAll();
      engineRef.current = null;
    };
  }, [reduce]);

  const railStyle = { '--p': stage.beat } as CSSProperties;
  const railFillWidth = `${(stage.beat / 3) * 100}%`;

  return (
    <div
      ref={rootRef}
      className={`cc${stage.hasItems ? ' has-items' : ''}${stage.paid ? ' is-paid' : ''}`}
      data-beat={stage.beat}
      role="group"
      aria-label="Illustrative live counter: a sale is scanned, billed, taken off the shelf and turned into an AI suggestion"
    >
      <div className="cc-top">
        <div className="cc-store">
          <span className="cc-store__mark" aria-hidden="true">
            <Store className="ico" />
          </span>
          Sharma General Store <span className="cc-sep" aria-hidden="true" />{' '}
          <span className="cc-dim">Counter 02</span>
        </div>
        <div className="cc-live">
          <span className="cc-live__dot" aria-hidden="true" /> LIVE{' '}
          <span className="cc-dim">&middot; 7:42 PM</span>
        </div>
      </div>

      <div className="cc-body">
        <section className="cc-panel cc-counter" aria-label="Counter">
          <div className="cc-panel__head">
            <span>COUNTER</span>
            <span className="cc-tag" data-tone={stage.modeTone}>
              {stage.modeText}
            </span>
          </div>
          <div className={`cc-scan${stage.scanning ? ' is-scanning' : ''}`}>
            <div className="cc-product">
              <span className="cc-pack" data-variant={stage.product} aria-hidden="true">
                <Package className="ico" />
              </span>
              <span className="cc-product__txt">
                <strong>{stage.productName}</strong>
                <span>{stage.productMeta}</span>
              </span>
            </div>
            <span className="cc-beam" aria-hidden="true" />
          </div>
          <ul className="cc-cart">
            <li className="cc-empty">Cart waits for the first scan</li>
            <li className={`cc-line${stage.line1In ? ' is-in' : ''}`}>
              <span>
                Amul Butter 100g <em>&times;2</em>
              </span>
              <strong>{formatINR(116)}</strong>
            </li>
            <li className={`cc-line${stage.line2In ? ' is-in' : ''}`}>
              <span>
                Tata Tea 250g <em>&times;1</em>
              </span>
              <strong>{formatINR(135)}</strong>
            </li>
          </ul>
          <div className="cc-total">
            <span>Bill total</span>
            <strong ref={totalRef}>{formatINR(reduce ? 251 : 0)}</strong>
            <span className="cc-paid">
              <Check className="ico" aria-hidden="true" /> UPI &middot; Paid
            </span>
          </div>
        </section>

        <div className="cc-side">
          <section className="cc-panel cc-shelf" aria-label="Shelf">
            <div className="cc-panel__head">
              <span>SHELF &middot; AISLE 2</span>
              <span className="cc-tag" data-tone={stage.shelfTagTone}>
                {stage.shelfTagText}
              </span>
            </div>
            <div className="cc-slots">
              <div className={`cc-slot${stage.slot1Low ? ' is-low' : ''}`}>
                <div className="cc-slot__top">
                  <span>Butter 100g</span>
                  <strong>{stage.qty1} left</strong>
                </div>
                <div className="cc-bar">
                  <i style={{ width: `${stage.bar1}%` }} />
                </div>
              </div>
              <div className="cc-slot">
                <div className="cc-slot__top">
                  <span>Tata Tea 250g</span>
                  <strong>{stage.qty2} left</strong>
                </div>
                <div className="cc-bar">
                  <i style={{ width: `${stage.bar2}%` }} />
                </div>
              </div>
              <div className="cc-slot">
                <div className="cc-slot__top">
                  <span>Atta 5kg</span>
                  <strong>18 left</strong>
                </div>
                <div className="cc-bar">
                  <i style={{ width: '64%' }} />
                </div>
              </div>
            </div>
          </section>

          <section
            className={`cc-panel cc-insight${stage.insightLive ? ' is-live' : ''}`}
            aria-label="AI insight"
          >
            <div className="cc-panel__head">
              <span className="cc-insight__label">
                <Sparkles className="ico" aria-hidden="true" /> AI INSIGHT
              </span>
              <span className="cc-tag cc-tag--gold" data-tone={stage.insightTagTone}>
                {stage.insightTagText}
              </span>
            </div>
            <p className="cc-insight__text">{stage.insightText}</p>
            <div className={`cc-insight__action${stage.actionIn ? ' is-in' : ''}`}>
              <span className="cc-po">
                <Check className="ico" aria-hidden="true" /> Suggested PO &middot; 24 units
              </span>
              <span className="cc-po__sub">Amul Agency &middot; {formatINR(1032)} est.</span>
            </div>
          </section>
        </div>
      </div>

      <div className="cc-rail" aria-hidden="true" style={railStyle}>
        <span className="cc-rail__line">
          <i style={{ width: railFillWidth }} />
        </span>
        <ol className="cc-rail__nodes">
          {RAIL_NODES.map((label, index) => (
            <li key={label} className={stage.beat === index ? 'is-active' : undefined}>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <span className="cc-pulse" />
      </div>

      <div className="cc-foot">
        <span className={`cc-invoice${stage.invoiceIn ? ' is-in' : ''}`}>
          <Check className="ico" aria-hidden="true" /> <strong>INV-1043</strong> <span>2 items</span>{' '}
          <em>UPI &middot; Paid</em>
        </span>
        {!reduce && (
          <span className="cc-controls">
            <button
              className="cc-btn"
              type="button"
              onClick={() => engineRef.current?.replay()}
            >
              <RotateCcw className="ico" aria-hidden="true" /> Replay
            </button>
            <button
              className="cc-btn"
              type="button"
              aria-pressed={paused}
              onClick={() => engineRef.current?.togglePause()}
            >
              {paused ? (
                <Play className="ico" aria-hidden="true" />
              ) : (
                <Pause className="ico" aria-hidden="true" />
              )}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
