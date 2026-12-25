import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Reveal } from '../motion/Reveal';
import { formatINR } from '../../utils/formatters';

const AI_CAPABILITIES = [
  '7-day and 30-day demand forecasts',
  'Loss-risk alerts when costs and fees narrow margins',
  'An owner approval queue, not autopilot',
];

interface InsightExampleCardProps {
  tag: string;
  confidence: string;
  title: string;
  body: string;
  meta: string;
  approvedMeta: string;
  shift?: boolean;
  delay: number;
}

function InsightExampleCard({
  tag,
  confidence,
  title,
  body,
  meta,
  approvedMeta,
  shift = false,
  delay,
}: InsightExampleCardProps) {
  const [approved, setApproved] = useState(false);

  return (
    <Reveal delay={delay}>
      <article
        className={`hp-aicard${shift ? ' hp-aicard--shift' : ''}${approved ? ' is-approved' : ''}`}
      >
        <header>
          <span className="hp-aicard__tag">
            <Sparkles className="ico" aria-hidden="true" /> {tag}
          </span>
          <span className="hp-aicard__conf">{confidence}</span>
        </header>
        <h3>{title}</h3>
        <p>{body}</p>
        <footer>
          <span className="hp-aicard__meta" aria-live="polite">
            {approved ? approvedMeta : meta}
          </span>
          <button
            type="button"
            className="hp-btn hp-btn--crimson hp-btn--sm"
            disabled={approved}
            onClick={() => setApproved(true)}
          >
            {approved ? 'Approved' : 'Approve'}
          </button>
        </footer>
      </article>
    </Reveal>
  );
}

export function HomeAiBand() {
  return (
    <section id="ai-insights" className="hp-ai" aria-labelledby="home-ai-title">
      <Reveal className="hp-ai__copy">
        <span className="hp-eyebrow hp-eyebrow--light">Intelligence</span>
        <h2 id="home-ai-title">AI that waits for your yes.</h2>
        <p>
          RetailIQ watches demand, stock cover and pricing, then brings you a short list. Nothing
          changes &mdash; no purchase order, no price &mdash; until the owner approves it.
        </p>
        <ul className="hp-ai__list">
          {AI_CAPABILITIES.map((capability) => (
            <li key={capability}>
              <Check className="ico" aria-hidden="true" /> {capability}
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="hp-ai__cards">
        <span className="hp-eyebrow hp-eyebrow--light">Illustrative examples &middot; sample data</span>

        <InsightExampleCard
          tag="Reorder"
          confidence="Example · 92% confidence"
          title="Amul Butter 100g is down to 3 units"
          body={`About 1.2 days of cover left. Draft a 24-unit purchase order with Amul Agency for ${formatINR(1032)}?`}
          meta="Hits reorder point · threshold 10"
          approvedMeta="Example · PO drafted for review in Purchases"
          delay={0.05}
        />

        <InsightExampleCard
          shift
          delay={0.12}
          tag="Forecast"
          confidence="Example · 86% confidence"
          title="Cold drinks will spike this weekend"
          body="Saturday–Sunday demand is forecast 18% higher. Move two cases to the front shelf before Friday evening."
          meta="Based on last 4 weekends · 30°C forecast"
          approvedMeta="Example · shelf plan updated · 2 cases to the front"
        />

        <p className="hp-ai__note">
          Sample content for illustration. In the app, forecasts are estimates drawn from your
          recorded sales history, and suggestions only become actions after an owner approves them.
        </p>
      </div>
    </section>
  );
}
