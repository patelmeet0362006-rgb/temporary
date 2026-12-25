import { Link } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { HomeBrand } from './HomeBrand';

const NAV_LINKS = [
  { label: 'POS Billing', href: '#pos-billing' },
  { label: 'Inventory', href: '#inventory' },
  { label: 'Reports', href: '#reports' },
  { label: 'AI Insights', href: '#ai-insights' },
];

export function HomeNav() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="hp-nav">
      <HomeBrand intro />

      <nav className="hp-nav__links" aria-label="Primary">
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>

      <div className="hp-nav__cta">
        {isAuthenticated ? (
          <Link to="/dashboard" className="hp-btn hp-btn--crimson hp-btn--sm">
            Open dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="hp-btn hp-btn--quiet">
              Sign in
            </Link>
            <Link to="/signup" className="hp-btn hp-btn--crimson hp-btn--sm">
              Start free trial
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
