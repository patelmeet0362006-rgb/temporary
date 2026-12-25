import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { Reveal } from '../motion/Reveal';

export function HomeCta() {
  const { isAuthenticated } = useAuth();

  return (
    <section id="get-started" className="hp-cta" aria-labelledby="home-cta-title">
      <Reveal>
        <span className="hp-eyebrow hp-eyebrow--light">Ready when the shutter opens</span>
        <h2 id="home-cta-title">Open your shop on a clearer rhythm.</h2>
        <p>Bring your items, set your reorder thresholds, and run the first bill in minutes.</p>
      </Reveal>

      <Reveal delay={0.08} className="hp-cta__actions">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="hp-btn hp-btn--crimson hp-btn--lg">
              Open dashboard <ArrowRight className="ico" aria-hidden="true" />
            </Link>
            <Link to="/pos" className="hp-btn hp-btn--light hp-btn--lg">
              Start a bill
            </Link>
          </>
        ) : (
          <>
            <Link to="/signup" className="hp-btn hp-btn--crimson hp-btn--lg">
              Start free trial <ArrowRight className="ico" aria-hidden="true" />
            </Link>
            <Link to="/login" className="hp-btn hp-btn--light hp-btn--lg">
              Sign in
            </Link>
          </>
        )}
      </Reveal>
    </section>
  );
}
