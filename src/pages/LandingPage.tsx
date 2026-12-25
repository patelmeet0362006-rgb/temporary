import { m, type Variants } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  LineChart,
  ScanBarcode,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { RetailIQLogo } from '../components/ui/RetailIQLogo';
import { HeroDashboardPreview } from '../components/landing/HeroDashboardPreview';
import { LandingFaq } from '../components/landing/LandingFaq';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { PageTransition } from '../components/motion/PageTransition';
import { Reveal } from '../components/motion/Reveal';

const HERO_CONTAINER: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const HERO_ITEM: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
  },
};

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Record every bill and purchase',
    body: 'Counter checkouts, Guest sales, supplier restocks, and returns flow through one structured interface.',
  },
  {
    step: '02',
    title: 'Keep stock and costs visible',
    body: 'Track remaining inventory against thresholds alongside daily shop expenses in real currency formatting.',
  },
  {
    step: '03',
    title: 'Review reports and approve decisions',
    body: 'Read clear financial summaries and keep owner approval in front of every AI pricing or reorder suggestion.',
  },
];

const PILLARS = [
  {
    label: 'Counter',
    title: 'Bill without friction',
    summary: 'A scan-first checkout that stays fast between customers.',
    icon: Store,
    accent: 'sapphire' as const,
    modules: [
      {
        title: 'Smart POS Billing',
        description:
          'Scan barcodes, search items, checkout registered or Guest customers, preview invoices, and prevent duplicate bill submissions.',
      },
      {
        title: 'Customer Management',
        description:
          'Create customer profiles, search repeat buyers quickly, and review past invoices while keeping Guest billing effortless.',
      },
    ],
  },
  {
    label: 'Stock',
    title: 'Know what is on the shelf',
    summary: 'Quantities, thresholds, suppliers, and incoming stock in one ledger.',
    icon: Boxes,
    accent: 'sapphire' as const,
    modules: [
      {
        title: 'Inventory Management',
        description:
          'Monitor remaining quantities, spot low-stock and out-of-stock SKUs early, log movements, and handle sellable item returns.',
      },
      {
        title: 'Product Management',
        description:
          'Maintain a clean catalog with SKUs, barcodes, categories, cost prices, selling prices, and reorder thresholds.',
      },
      {
        title: 'Purchase & Supplier Management',
        description:
          'Organize supplier contacts, record incoming stock purchases, and track purchase returns against a single ledger.',
      },
    ],
  },
  {
    label: 'Decisions',
    title: 'Read the numbers clearly',
    summary: 'Recorded performance first; AI estimates kept visually separate.',
    icon: BarChart3,
    accent: 'iris' as const,
    modules: [
      {
        title: 'Sales Reports & Analytics',
        description:
          'Filter transaction history by date and compare actual revenue, operating expenses, and net profit without manual spreadsheets.',
      },
    ],
    aiNote: 'AI-Powered Business Insights',
  },
];

const BENEFITS = [
  {
    title: 'Faster billing operations',
    body: 'Streamlined checkout screens, barcode-ready inputs, and Guest billing reduce friction at the counter.',
  },
  {
    title: 'Better stock visibility',
    body: 'See low and out-of-stock products clearly before shortages interrupt daily sales.',
  },
  {
    title: 'Easier business tracking',
    body: 'Invoices, customer histories, and daily totals stay organized in one searchable workspace.',
  },
  {
    title: 'Organized purchase and expense management',
    body: 'Supplier orders, returns, and operating costs sit alongside sales so net figures remain grounded.',
  },
  {
    title: 'Data-driven business decisions',
    body: 'Make purchasing and pricing choices from recorded business history rather than guesswork.',
  },
  {
    title: 'Clear owner and cashier roles',
    body: 'Keep billing fast for cashiers while reserving pricing, stock adjustments, purchases, and approvals for shop owners.',
  },
];

const AI_CAPABILITIES = [
  {
    title: 'Demand Forecasting',
    body: '7-day and 30-day unit estimates designed to help plan reorders. Forecasts are estimates, never guaranteed profit.',
  },
  {
    title: 'Risk & Price Comparison',
    body: 'Compare discounted vs standard selling prices and identify items where costs and expenses narrow margins.',
  },
  {
    title: 'Owner Approval Gate',
    body: 'Recommendations never modify prices or stock automatically. Shop owners explicitly approve or reject each suggestion.',
  },
];

const TRUST_POINTS = ['POS Billing', 'Inventory Control', 'Financial Reports', 'Owner-Approved AI'];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <PageTransition>
      <div id="home" className="min-h-screen bg-canvas text-ink-soft flex flex-col">
        <LandingNavbar />

        <main className="flex-1">
          {/* Hero */}
          <section className="bg-canvas border-b border-line">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <m.div
                  className="lg:col-span-5"
                  variants={HERO_CONTAINER}
                  initial="hidden"
                  animate="visible"
                >
                  <m.div variants={HERO_ITEM} className="flex items-center gap-2.5 mb-6">
                    <span className="h-px w-6 bg-sapphire" aria-hidden="true" />
                    <span className="font-[var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.12em] text-sapphire">
                      Retail operations platform
                    </span>
                  </m.div>

                  <m.h1
                    variants={HERO_ITEM}
                    className="font-[var(--font-display)] text-[38px] sm:text-[48px] lg:text-[56px] leading-[1.05] font-semibold text-ink tracking-[-0.035em] text-balance"
                  >
                    Run Your Retail Business Smarter.
                  </m.h1>

                  <m.p
                    variants={HERO_ITEM}
                    className="text-[16px] sm:text-[17px] leading-[1.65] text-ink-soft max-w-[46ch] mt-5"
                  >
                    Manage billing, inventory, customers and business performance from one
                    intelligent retail management platform.
                  </m.p>

                  <m.div variants={HERO_ITEM} className="flex flex-wrap items-center gap-3 mt-7">
                    <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="group">
                      <Button variant="brand" size="lg" className="px-6">
                        {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Button>
                    </Link>
                    {!isAuthenticated && (
                      <Link to="/login">
                        <Button variant="secondary" size="lg" className="px-6">
                          Login
                        </Button>
                      </Link>
                    )}
                  </m.div>

                  <m.div
                    variants={HERO_ITEM}
                    className="mt-8 pt-5 border-t border-line flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-medium text-ink-muted"
                  >
                    {TRUST_POINTS.map((point, index) => (
                      <span key={point} className="inline-flex items-center gap-3">
                        {index > 0 && (
                          <span className="hidden sm:inline text-line-strong" aria-hidden="true">
                            &middot;
                          </span>
                        )}
                        {point}
                      </span>
                    ))}
                  </m.div>
                </m.div>

                <div className="lg:col-span-7">
                  <HeroDashboardPreview />
                </div>
              </div>
            </div>
          </section>

          {/* About RetailIQ */}
          <section id="about" className="bg-surface border-b border-line scroll-mt-24">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <Reveal className="lg:col-span-5 space-y-4">
                  <div className="text-[12px] font-medium text-sapphire">About RetailIQ</div>
                  <h2 className="font-[var(--font-display)] text-[26px] sm:text-[32px] leading-[1.18] font-semibold text-ink tracking-[-0.025em] text-balance">
                    One structured system for daily retail operations.
                  </h2>
                  <p className="text-[14px] sm:text-[15px] leading-[1.65] text-ink-muted">
                    RetailIQ is designed for shop owners and cashiers who want billing, stock
                    counts, supplier purchases, expenses, and sales reporting working in one
                    consistent interface &mdash; without scattered notebooks or disconnected
                    spreadsheets.
                  </p>
                </Reveal>

                <div className="lg:col-span-7 border-t border-line divide-y divide-line">
                  {WORKFLOW_STEPS.map((item, index) => (
                    <Reveal key={item.step} delay={index * 0.06}>
                      <div className="py-5 grid grid-cols-12 gap-4 items-baseline">
                        <div className="col-span-2 sm:col-span-1 font-[var(--font-mono)] text-[12px] font-medium text-sapphire tabular-nums">
                          {item.step}
                        </div>
                        <div className="col-span-10 sm:col-span-11">
                          <h3 className="text-[15px] font-semibold text-ink">{item.title}</h3>
                          <p className="text-[13px] sm:text-[14px] text-ink-muted mt-1 leading-relaxed">
                            {item.body}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Platform pillars */}
          <section id="features" className="bg-canvas border-b border-line scroll-mt-24">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <Reveal className="max-w-2xl mb-10">
                <div className="text-[12px] font-medium text-sapphire mb-2">Platform Modules</div>
                <h2 className="font-[var(--font-display)] text-[26px] sm:text-[32px] leading-[1.18] font-semibold text-ink tracking-[-0.025em] text-balance">
                  Core capabilities built for real retail counters.
                </h2>
                <p className="text-[14px] sm:text-[15px] text-ink-muted mt-3 leading-relaxed">
                  Every module shares one consistent layout so owners and cashiers move between
                  checkout, inventory, and reporting effortlessly.
                </p>
              </Reveal>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {PILLARS.map((pillar, index) => {
                  const Icon = pillar.icon;
                  const isIris = pillar.accent === 'iris';
                  return (
                    <Reveal key={pillar.label} delay={index * 0.07} className="h-full">
                      <article className="h-full bg-surface border border-line rounded-panel p-6 flex flex-col shadow-card">
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <div
                            className={`w-10 h-10 rounded-[10px] border flex items-center justify-center shrink-0 ${
                              isIris
                                ? 'bg-iris-soft border-iris-border text-iris'
                                : 'bg-sapphire-soft border-sapphire-border text-sapphire'
                            }`}
                          >
                            <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                          </div>
                          <span
                            className={`font-[var(--font-mono)] text-[10.5px] font-medium uppercase tracking-[0.12em] ${
                              isIris ? 'text-iris' : 'text-sapphire'
                            }`}
                          >
                            {pillar.label}
                          </span>
                        </div>

                        <h3 className="font-[var(--font-display)] text-[20px] leading-[1.25] font-semibold text-ink tracking-[-0.02em]">
                          {pillar.title}
                        </h3>
                        <p className="text-[13px] text-ink-muted mt-1.5 leading-relaxed">
                          {pillar.summary}
                        </p>

                        <div className="mt-5 pt-2 border-t border-line divide-y divide-line">
                          {pillar.modules.map((module) => (
                            <div key={module.title} className="py-3.5">
                              <h4 className="text-[14px] font-semibold text-ink">{module.title}</h4>
                              <p className="text-[13px] text-ink-muted mt-1 leading-relaxed">
                                {module.description}
                              </p>
                            </div>
                          ))}
                        </div>

                        {pillar.aiNote && (
                          <a
                            href="#ai-intelligence"
                            className="mt-auto pt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-iris hover:text-iris-hover transition-colors"
                          >
                            {pillar.aiNote}
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>

          {/* AI Intelligence Layer */}
          <section
            id="ai-intelligence"
            className="bg-iris-soft border-b border-iris-border scroll-mt-24"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <Reveal className="lg:col-span-5">
                  <div className="text-[12px] font-medium text-iris mb-2">AI Intelligence Layer</div>
                  <h2 className="font-[var(--font-display)] text-[26px] sm:text-[32px] leading-[1.18] font-semibold text-ink tracking-[-0.025em] text-balance">
                    Forecasts and recommendations, always under owner control.
                  </h2>
                  <p className="text-[14px] sm:text-[15px] text-ink-soft mt-3 leading-relaxed">
                    RetailIQ visually separates estimated suggestions in a dedicated soft iris
                    accent so teams never confuse forecasts with confirmed sales records.
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-iris-border bg-surface px-3 py-1.5 text-[12px] font-medium text-iris-ink">
                    <LineChart className="w-3.5 h-3.5 text-iris" strokeWidth={1.9} aria-hidden="true" />
                    Estimates only
                  </div>
                </Reveal>

                <div className="lg:col-span-7 space-y-3">
                  {AI_CAPABILITIES.map((cap, index) => (
                    <Reveal key={cap.title} delay={index * 0.06}>
                      <div className="bg-surface border border-iris-border rounded-card p-5 flex items-start gap-4">
                        <span
                          className="mt-[7px] w-2 h-2 rounded-[2px] bg-iris shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="text-[15px] font-semibold text-ink">{cap.title}</h3>
                          <p className="text-[13px] text-ink-muted mt-1 leading-relaxed">
                            {cap.body}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}

                  <Reveal delay={0.18}>
                    <p className="text-[12px] text-iris-ink leading-relaxed pt-1">
                      Estimates only &mdash; AI forecasting and pricing suggestions require
                      sufficient historical sales data and never guarantee profit or change prices
                      automatically.
                    </p>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* Benefits */}
          <section id="benefits" className="bg-surface border-b border-line scroll-mt-24">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <Reveal className="max-w-2xl mb-10">
                <div className="text-[12px] font-medium text-sapphire mb-2">Why Choose RetailIQ</div>
                <h2 className="font-[var(--font-display)] text-[26px] sm:text-[32px] leading-[1.18] font-semibold text-ink tracking-[-0.025em] text-balance">
                  Practical clarity for everyday store management.
                </h2>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-line">
                {BENEFITS.map((benefit, index) => (
                  <Reveal key={benefit.title} delay={(index % 3) * 0.06} className="border-b border-r border-line">
                    <div className="p-6 h-full">
                      <span
                        className="block w-5 h-[3px] rounded-full bg-sapphire mb-4"
                        aria-hidden="true"
                      />
                      <h3 className="text-[15px] font-semibold text-ink">{benefit.title}</h3>
                      <p className="text-[13px] sm:text-[14px] text-ink-muted mt-2 leading-relaxed">
                        {benefit.body}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="bg-canvas border-b border-line scroll-mt-24">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <Reveal className="lg:col-span-4">
                  <div className="text-[12px] font-medium text-sapphire mb-2">Common questions</div>
                  <h2 className="font-[var(--font-display)] text-[26px] sm:text-[32px] leading-[1.18] font-semibold text-ink tracking-[-0.025em] text-balance">
                    Answers before you open your first bill.
                  </h2>
                  <p className="text-[14px] text-ink-muted mt-3 leading-relaxed">
                    How records, roles, and the AI layer behave in daily use.
                  </p>
                </Reveal>

                <Reveal className="lg:col-span-8" delay={0.08}>
                  <LandingFaq />
                </Reveal>
              </div>
            </div>
          </section>

          {/* Final call to action */}
          <section className="bg-ink text-on-ink">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <Reveal className="max-w-xl">
                <h2 className="font-[var(--font-display)] text-[28px] sm:text-[36px] leading-[1.12] font-semibold text-on-ink tracking-[-0.025em] text-balance">
                  Take Control of Your Retail Business.
                </h2>
                <p className="text-[14px] sm:text-[15px] text-on-ink-muted mt-3 leading-relaxed">
                  Start with a clean billing, stock, and reporting workspace built to grow with
                  your shop.
                </p>
              </Reveal>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to={isAuthenticated ? '/dashboard' : '/signup'}>
                  <Button variant="inverted" size="lg">
                    {isAuthenticated ? 'Go to Dashboard' : 'Create Your Account'}
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/login">
                    <Button
                      variant="ghost"
                      size="lg"
                      className="text-on-ink! border-on-ink-line! hover:bg-ink-hover!"
                    >
                      Sign In
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </section>
        </main>

        {/* Footer — no fake contact details */}
        <footer className="bg-surface border-t border-line">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="space-y-3">
                <RetailIQLogo />
                <p className="text-[13px] text-ink-muted max-w-xs leading-relaxed">
                  Smart Retail Management System for billing, inventory visibility, purchase
                  tracking, and owner-approved analytics.
                </p>
              </div>

              <div>
                <h3 className="text-[12px] font-semibold text-ink mb-3">Product</h3>
                <ul className="space-y-2 text-[13px] text-ink-muted">
                  <li>
                    <a href="#features" className="hover:text-ink transition-colors">
                      Platform modules
                    </a>
                  </li>
                  <li>
                    <a href="#ai-intelligence" className="hover:text-ink transition-colors">
                      AI Intelligence Layer
                    </a>
                  </li>
                  <li>
                    <a href="#benefits" className="hover:text-ink transition-colors">
                      Benefits
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-ink transition-colors">
                      Common questions
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-semibold text-ink mb-3">Account</h3>
                <ul className="space-y-2 text-[13px] text-ink-muted">
                  <li>
                    <Link to="/login" className="hover:text-ink transition-colors">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-ink transition-colors">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/forgot-password" className="hover:text-ink transition-colors">
                      Forgot Password
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-semibold text-ink mb-3">How the AI layer works</h3>
                <p className="text-[13px] text-ink-muted leading-relaxed">
                  Forecasts are statistical estimates drawn from recorded sales history. Nothing
                  changes prices or stock without explicit owner approval.
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1">
                    <Truck className="w-3 h-3" aria-hidden="true" />
                    Supplier ledger
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1">
                    <Users className="w-3 h-3" aria-hidden="true" />
                    Role-based access
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1">
                    <ScanBarcode className="w-3 h-3" aria-hidden="true" />
                    Duplicate-safe billing
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-ink-muted">
              <span>&copy; 2026 RetailIQ. All rights reserved.</span>
              <span>Retail Operations Platform</span>
            </div>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
