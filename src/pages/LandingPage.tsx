import { ArrowRight, BarChart3, Boxes, LineChart, Package, ScanBarcode, Truck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { RetailIQLogo } from '../components/ui/RetailIQLogo';
import { HeroDashboardPreview } from '../components/landing/HeroDashboardPreview';
import { LandingNavbar } from '../components/landing/LandingNavbar';

const FEATURES = [
  {
    title: 'Smart POS Billing',
    description:
      'Scan barcodes, search items, checkout registered or Guest customers, preview invoices, and prevent duplicate bill submissions.',
    icon: ScanBarcode,
    ai: false,
  },
  {
    title: 'Inventory Management',
    description:
      'Monitor remaining quantities, spot low-stock and out-of-stock SKUs early, log movements, and handle sellable item returns.',
    icon: Boxes,
    ai: false,
  },
  {
    title: 'Product Management',
    description:
      'Maintain a clean catalog with SKUs, barcodes, categories, cost prices, selling prices, and reorder thresholds.',
    icon: Package,
    ai: false,
  },
  {
    title: 'Customer Management',
    description:
      'Create customer profiles, search repeat buyers quickly, and review past invoices while keeping Guest billing effortless.',
    icon: Users,
    ai: false,
  },
  {
    title: 'Purchase & Supplier Management',
    description:
      'Organize supplier contacts, record incoming stock purchases, and track purchase returns against a single ledger.',
    icon: Truck,
    ai: false,
  },
  {
    title: 'Sales Reports & Analytics',
    description:
      'Filter transaction history by date and compare actual revenue, operating expenses, and net profit without manual spreadsheets.',
    icon: BarChart3,
    ai: false,
  },
  {
    title: 'AI-Powered Business Insights',
    description:
      'Surface demand forecasts, margin risks, and pricing comparisons built from your recorded sales history with owner approval built in.',
    icon: LineChart,
    ai: true,
  },
];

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

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div id="home" className="min-h-screen bg-[#F4F5F7] text-[#343942] flex flex-col">
      <LandingNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#F4F5F7] border-b border-[#E2E4E9]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <h1 className="font-[var(--font-display)] text-[36px] sm:text-[44px] leading-[1.1] font-semibold text-[#161920] tracking-[-0.03em] text-balance">
                  Run Your Retail Business Smarter.
                </h1>

                <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#343942] max-w-[44ch]">
                  Manage billing, inventory, customers and business performance from one intelligent retail management platform.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to={isAuthenticated ? '/dashboard' : '/signup'}>
                    <Button variant="primary" size="lg" className="px-6 shadow-[0_1px_2px_rgba(22,25,32,0.12)]">
                      {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  {!isAuthenticated && (
                    <Link to="/login">
                      <Button variant="secondary" size="lg" className="px-6">
                        Login
                      </Button>
                    </Link>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E2E4E9] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-medium text-[#5C6470]">
                  <span>POS Billing</span>
                  <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                  <span>Inventory Control</span>
                  <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                  <span>Financial Reports</span>
                  <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                  <span>Owner-Approved AI</span>
                </div>
              </div>

              <div className="lg:col-span-7">
                <HeroDashboardPreview />
              </div>
            </div>
          </div>
        </section>

        {/* About RetailIQ */}
        <section id="about" className="bg-white border-b border-[#E2E4E9] scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="text-[12px] font-medium text-[#254E8A]">About RetailIQ</div>
                <h2 className="font-[var(--font-display)] text-[26px] sm:text-[30px] leading-[1.2] font-semibold text-[#161920] tracking-[-0.02em] text-balance">
                  One structured system for daily retail operations.
                </h2>
                <p className="text-[14px] sm:text-[15px] leading-[1.65] text-[#5C6470]">
                  RetailIQ is designed for shop owners and cashiers who want billing, stock counts, supplier purchases, expenses, and sales reporting working in one consistent interface &mdash; without scattered notebooks or disconnected spreadsheets.
                </p>
              </div>

              <div className="lg:col-span-7 border-t border-[#E2E4E9] divide-y divide-[#E2E4E9]">
                {WORKFLOW_STEPS.map((item) => (
                  <div key={item.step} className="py-5 grid grid-cols-12 gap-4 items-baseline">
                    <div className="col-span-2 sm:col-span-1 font-[var(--font-mono)] text-[12px] font-medium text-[#254E8A] tabular-nums">
                      {item.step}
                    </div>
                    <div className="col-span-10 sm:col-span-11">
                      <h3 className="text-[15px] font-semibold text-[#161920]">{item.title}</h3>
                      <p className="text-[13px] sm:text-[14px] text-[#5C6470] mt-1 leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-[#F4F5F7] border-b border-[#E2E4E9] scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <div className="text-[12px] font-medium text-[#254E8A] mb-2">Platform Modules</div>
              <h2 className="font-[var(--font-display)] text-[26px] sm:text-[30px] leading-[1.2] font-semibold text-[#161920] tracking-[-0.02em]">
                Core capabilities built for real retail counters.
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#5C6470] mt-2 leading-relaxed">
                Every module shares one consistent layout so owners and cashiers move between checkout, inventory, and reporting effortlessly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                const isLastAiCard = feature.ai && index === FEATURES.length - 1;
                return (
                  <article
                    key={feature.title}
                    className={`rounded-[8px] border p-5 flex flex-col gap-3 transition-colors duration-150 ${
                      feature.ai
                        ? 'bg-[#F4F1FA] border-[#DED6EE] sm:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8'
                        : 'bg-white border-[#E2E4E9] hover:border-[#CBCFD8]'
                    }`}
                  >
                    <div className={isLastAiCard ? 'flex items-start gap-4 lg:max-w-2xl' : 'space-y-3'}>
                      <div
                        className={`w-9 h-9 rounded-[6px] flex items-center justify-center shrink-0 ${
                          feature.ai
                            ? 'bg-white border border-[#DED6EE] text-[#5B4394]'
                            : 'bg-[#F4F5F7] border border-[#E2E4E9] text-[#161920]'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#161920]">
                          {feature.title}
                        </h3>
                        <p className="text-[13px] text-[#5C6470] mt-1 leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>

                    {isLastAiCard && (
                      <a
                        href="#ai-intelligence"
                        className="text-[13px] font-medium text-[#5B4394] hover:text-[#4A357A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        How AI fits in
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="bg-white border-b border-[#E2E4E9] scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <div className="text-[12px] font-medium text-[#254E8A] mb-2">Why Choose RetailIQ</div>
              <h2 className="font-[var(--font-display)] text-[26px] sm:text-[30px] leading-[1.2] font-semibold text-[#161920] tracking-[-0.02em]">
                Practical clarity for everyday store management.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-[#E2E4E9] pt-8">
              {BENEFITS.map((benefit, idx) => (
                <div key={benefit.title} className="space-y-2">
                  <div className="font-[var(--font-mono)] text-[11px] font-medium text-[#5C6470] tabular-nums">
                    0{idx + 1}
                  </div>
                  <h3 className="text-[15px] font-semibold text-[#161920]">{benefit.title}</h3>
                  <p className="text-[13px] sm:text-[14px] text-[#5C6470] leading-relaxed">
                    {benefit.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Intelligence Section */}
        <section id="ai-intelligence" className="bg-[#F4F1FA] border-b border-[#DED6EE] scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <div className="text-[12px] font-medium text-[#5B4394] mb-2">AI Intelligence Layer</div>
              <h2 className="font-[var(--font-display)] text-[26px] sm:text-[30px] leading-[1.2] font-semibold text-[#161920] tracking-[-0.02em] text-balance">
                Forecasts and recommendations, always under owner control.
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#343942] mt-2 leading-relaxed">
                RetailIQ visually separates estimated suggestions in a dedicated soft violet accent so teams never confuse forecasts with confirmed sales records.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {AI_CAPABILITIES.map((cap) => (
                <div key={cap.title} className="bg-white border border-[#DED6EE] rounded-[8px] p-5">
                  <h3 className="text-[15px] font-semibold text-[#161920]">{cap.title}</h3>
                  <p className="text-[13px] text-[#5C6470] mt-1.5 leading-relaxed">{cap.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-[12px] text-[#4A357A] leading-relaxed">
              Estimates only — AI forecasting and pricing suggestions require sufficient historical sales data and never guarantee profit or change prices automatically.
            </p>
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="bg-[#161920] text-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-[var(--font-display)] text-[28px] sm:text-[34px] leading-[1.15] font-semibold text-white tracking-[-0.02em] text-balance">
                Take Control of Your Retail Business.
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#CBD5E1] mt-3 leading-relaxed">
                Start with a clean billing, stock, and reporting workspace built to grow with your shop.
              </p>
            </div>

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
                    className="!text-white !border-white/25 hover:!bg-white/10"
                  >
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer — no fake contact email/address placeholders */}
      <footer className="bg-white border-t border-[#E2E4E9]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <RetailIQLogo />
              <p className="text-[13px] text-[#5C6470] max-w-xs leading-relaxed">
                Smart Retail Management System for billing, inventory visibility, purchase tracking, and owner-approved analytics.
              </p>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#161920] mb-3">Navigation</h3>
              <ul className="space-y-2 text-[13px] text-[#5C6470]">
                <li><a href="#home" className="hover:text-[#161920]">Home</a></li>
                <li><a href="#features" className="hover:text-[#161920]">Features</a></li>
                <li><a href="#benefits" className="hover:text-[#161920]">Benefits</a></li>
                <li><a href="#about" className="hover:text-[#161920]">About</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#161920] mb-3">Account</h3>
              <ul className="space-y-2 text-[13px] text-[#5C6470]">
                <li><Link to="/login" className="hover:text-[#161920]">Login</Link></li>
                <li><Link to="/signup" className="hover:text-[#161920]">Create Account</Link></li>
                <li><Link to="/forgot-password" className="hover:text-[#161920]">Forgot Password</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E2E4E9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#5C6470]">
            <span>&copy; 2026 RetailIQ. All rights reserved.</span>
            <span>Retail Operations Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
