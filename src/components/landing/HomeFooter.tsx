import { Link } from 'react-router-dom';
import { HomeBrand } from './HomeBrand';

const PRODUCT_LINKS = [
  { label: 'POS Billing', href: '#pos-billing' },
  { label: 'Inventory', href: '#inventory' },
  { label: 'AI Insights', href: '#ai-insights' },
  { label: 'Sales Reports', href: '#reports' },
];

const EXPLORE_LINKS = [
  { label: 'Live counter', href: '#rhythm' },
  { label: 'Three lanes', href: '#lanes' },
  { label: 'Get started', href: '#get-started' },
];

export function HomeFooter() {
  return (
    <footer className="hp-foot">
      <div className="hp-foot__brand">
        <HomeBrand />
        <p>Every sale. Every shelf. One pulse.</p>
      </div>

      <div className="hp-foot__cols">
        <div>
          <h3>Product</h3>
          {PRODUCT_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
        <div>
          <h3>Explore</h3>
          {EXPLORE_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
        <div>
          <h3>Account</h3>
          <Link to="/login">Sign in</Link>
          <Link to="/signup">Create account</Link>
          <Link to="/forgot-password">Forgot password</Link>
        </div>
      </div>

      <div className="hp-foot__base">
        <span>&copy; 2026 RetailIQ. All rights reserved.</span>
        <span>Made for the counter, the godown and the owner&rsquo;s desk.</span>
      </div>
    </footer>
  );
}
