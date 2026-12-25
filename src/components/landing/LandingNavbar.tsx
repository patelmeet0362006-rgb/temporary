import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { Button } from '../ui/Button';
import { RetailIQLogo } from '../ui/RetailIQLogo';

const NAV_LINKS = [
  { id: 'home', href: '#home', label: 'Home' },
  { id: 'features', href: '#features', label: 'Features' },
  { id: 'benefits', href: '#benefits', label: 'Benefits' },
  { id: 'about', href: '#about', label: 'About' },
];

// Maps every landing section to the primary nav item it belongs to.
// Sections without a nav item (FAQ, closing CTA) clear the active indicator.
const SECTION_TO_NAV: Record<string, string> = {
  home: 'home',
  about: 'about',
  features: 'features',
  'ai-intelligence': 'features',
  benefits: 'benefits',
  faq: '',
};
const OBSERVED_SECTIONS = Object.keys(SECTION_TO_NAV);

export function LandingNavbar() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEscapeKey(mobileOpen, () => setMobileOpen(false));

  useEffect(() => {
    const handleScroll = () => setCondensed(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = OBSERVED_SECTIONS.map((id) => document.getElementById(id)).filter(
      (section): section is HTMLElement => Boolean(section)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(SECTION_TO_NAV[visible.target.id] ?? '');
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md transition-[height,box-shadow] duration-200 ease-out ${
        condensed ? 'h-14 shadow-card' : 'h-16'
      }`}
    >
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        <a href="#home" className="whitespace-nowrap shrink-0 rounded-[6px]" aria-label="RetailIQ Home">
          <RetailIQLogo />
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 h-full">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative h-full inline-flex items-center text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-sapphire transition-transform duration-200 ease-out ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="brand" size="sm">
                Open Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="brand" size="sm">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-control border border-line text-ink hover:bg-canvas cursor-pointer transition-colors"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="landing-mobile-menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <m.div
            key="landing-mobile-menu"
            id="landing-mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="md:hidden absolute inset-x-0 top-full bg-surface border-b border-line px-4 py-4 shadow-lift"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-[14px] font-medium text-ink-soft hover:bg-canvas hover:text-ink rounded-[7px] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 pt-3 border-t border-line flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="brand" size="md" className="w-full">
                    Open Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" size="md" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)}>
                    <Button variant="brand" size="md" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
