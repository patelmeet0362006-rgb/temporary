import type { CSSProperties } from 'react';
import { Check, TriangleAlert } from 'lucide-react';
import { Reveal } from '../motion/Reveal';
import { formatINR } from '../../utils/formatters';

const MINI_BARS = [38, 52, 46, 64, 58, 80, 100];
const SHELF_CELLS = [
  { count: 22, height: 64, low: false },
  { count: 28, height: 84, low: false },
  { count: 3, height: 22, low: true },
  { count: 16, height: 52, low: false },
];

export function HomeLanes() {
  return (
    <section id="lanes" className="hp-lanes" aria-labelledby="home-lanes-title">
      <Reveal className="hp-lanes__head">
        <span className="hp-eyebrow">Three lanes, one rhythm</span>
        <h2 id="home-lanes-title">Everything the shop does, moving together.</h2>
        <p>
          Every module writes to the same ledger, so the shelf already knows what the counter sold
          before you look up.
        </p>
      </Reveal>

      <div className="hp-lanes__grid">
        <Reveal className="hp-lane-wrap">
          <article id="pos-billing" className="hp-lane">
            <div className="hp-lane__viz hp-lane__viz--counter" aria-hidden="true">
              <div className="hp-ticket">
                <div className="hp-ticket__row">
                  <span>Butter 100g &times;2</span>
                  <b>{formatINR(116)}</b>
                </div>
                <div className="hp-ticket__row">
                  <span>Tata Tea 250g</span>
                  <b>{formatINR(135)}</b>
                </div>
                <div className="hp-ticket__total">
                  <span>Total</span>
                  <b>{formatINR(251)}</b>
                </div>
                <span className="hp-paid">
                  <Check className="ico" /> UPI paid
                </span>
              </div>
            </div>
            <span className="hp-lane__kicker">Counter</span>
            <h3>Bill without breaking eye contact.</h3>
            <p>
              Scan-first POS, Guest checkout in one tap, and returns that put sellable stock
              straight back on the shelf.
            </p>
            <div className="hp-chips">
              <span>POS Billing</span>
              <span>Sales Returns</span>
              <span>Customers</span>
            </div>
          </article>
        </Reveal>

        <Reveal className="hp-lane-wrap" delay={0.07}>
          <article id="inventory" className="hp-lane">
            <div className="hp-lane__viz hp-lane__viz--shelf" aria-hidden="true">
              <div className="hp-shelfrow">
                {SHELF_CELLS.map((cell) => (
                  <span
                    key={cell.count}
                    className={`hp-shelfcell${cell.low ? ' hp-shelfcell--low' : ''}`}
                  >
                    <i style={{ height: `${cell.height}%` }} />
                    <b>{cell.count}</b>
                  </span>
                ))}
              </div>
              <span className="hp-lowtag">
                <TriangleAlert className="ico" /> Butter low &middot; reorder point
              </span>
            </div>
            <span className="hp-lane__kicker">Shelf</span>
            <h3>Always know what&rsquo;s left behind the counter.</h3>
            <p>
              Quantities against reorder thresholds, movement logs, suppliers and incoming
              purchases &mdash; one live stock ledger.
            </p>
            <div className="hp-chips">
              <span>Inventory</span>
              <span>Products</span>
              <span>Purchases</span>
              <span>Suppliers</span>
            </div>
          </article>
        </Reveal>

        <Reveal className="hp-lane-wrap" delay={0.14}>
          <article id="reports" className="hp-lane">
            <div className="hp-lane__viz hp-lane__viz--decisions" aria-hidden="true">
              <div className="hp-minibars">
                {MINI_BARS.map((height, index) => (
                  <i
                    key={height}
                    className={index === MINI_BARS.length - 1 ? 'is-peak' : undefined}
                    style={{ height: `${height}%` } as CSSProperties}
                  />
                ))}
              </div>
              <div className="hp-minirow">
                <span>Net profit</span>
                <b>
                  {formatINR(19840)} <em>+8.1%</em>
                </b>
              </div>
            </div>
            <span className="hp-lane__kicker">Decisions</span>
            <h3>See the day, not the spreadsheet.</h3>
            <p>
              Revenue, expenses and profit side by side, plus AI insights that arrive as short,
              owner-approved suggestions.
            </p>
            <div className="hp-chips">
              <span>Sales Reports</span>
              <span>Expenses</span>
              <span>AI Insights</span>
            </div>
          </article>
        </Reveal>
      </div>

      <p className="hp-sample-note">Interface illustrations use sample shop data.</p>
    </section>
  );
}
