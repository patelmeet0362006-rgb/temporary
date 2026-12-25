import { m, useReducedMotion, type Variants } from 'motion/react';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { BrandMark } from './HomeBrand';
import { CounterStage } from './CounterStage';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const COPY_CONTAINER: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const COPY_ITEM: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.52, ease: EASE } },
};

const PROOF_POINTS = ['GST-ready invoices', 'Barcode checkout', 'Owner-approved AI'];

export function HomeHero() {
  const { isAuthenticated } = useAuth();
  const reduce = useReducedMotion();
  const initial = reduce ? false : 'hidden';
  const primaryTo = isAuthenticated ? '/dashboard' : '/signup';

  return (
    <section id="rhythm" className="hp-hero" aria-labelledby="home-hero-title">
      <m.div
        className="hp-hero__copy"
        variants={COPY_CONTAINER}
        initial={initial}
        animate="visible"
      >
        <m.div variants={COPY_ITEM} className="hp-hero__eyebrow">
          <BrandMark intro className="brandmark hp-hero__mark" />
          <span className="hp-slogan">
            <i aria-hidden="true" />
            Every sale. Every shelf. One pulse.
          </span>
        </m.div>

        <m.h1 variants={COPY_ITEM} id="home-hero-title">
          Run the whole shop on <mark>one clear rhythm.</mark>
        </m.h1>

        <m.p variants={COPY_ITEM} className="hp-hero__lede">
          RetailIQ connects the counter, the shelf and the day&rsquo;s numbers &mdash; GST-ready
          billing, live stock, purchases and reports that move together, with AI suggestions you
          approve before anything changes.
        </m.p>

        <m.div variants={COPY_ITEM} className="hp-hero__cta">
          <Link to={primaryTo} className="hp-btn hp-btn--crimson hp-btn--lg">
            {isAuthenticated ? 'Open dashboard' : 'Start free trial'}
            <ArrowRight className="ico" aria-hidden="true" />
          </Link>
          <a href="#lanes" className="hp-btn hp-btn--ghost hp-btn--lg">
            <ArrowDown className="ico" aria-hidden="true" /> See the rhythm
          </a>
        </m.div>

        <m.ul variants={COPY_ITEM} className="hp-proof">
          {PROOF_POINTS.map((point) => (
            <li key={point}>
              <Check className="ico" aria-hidden="true" /> {point}
            </li>
          ))}
        </m.ul>
      </m.div>

      <m.div
        className="hp-hero__stage"
        initial={reduce ? false : { opacity: 0, y: 22, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.62, delay: 0.14, ease: EASE }}
      >
        <CounterStage />
        <p className="hp-stage-note">Illustrative animation &middot; sample items and totals.</p>
      </m.div>
    </section>
  );
}
