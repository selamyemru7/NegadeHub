import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Clock3, Headset, ShieldCheck, Store, Truck, Wallet } from 'lucide-react';
import logo from '../../../asset/logo.png';
import { trackEvent } from '../../lib/analytics';

const Home: React.FC = () => {
  const quickHelp = [
    { title: 'Supplier Verification', description: 'Get help with approval, rejection notes, and re-submission.' },
    { title: 'Order Support', description: 'Resolve checkout, order tracking, and fulfillment issues quickly.' },
    { title: 'Account & Access', description: 'Support for role access, locked accounts, and profile updates.' },
  ];
  const partnerNames = ['Merkato Cooperative', 'Addis Retail Group', 'Ethio Supply Network', 'Sheger Logistics'];
  const testimonials = [
    {
      name: 'Alemayehu T.',
      role: 'Retailer, Addis Ababa',
      quote: 'NegadeHub reduced my restocking time and made supplier communication much clearer.',
    },
    {
      name: 'Marta S.',
      role: 'Verified Supplier',
      quote: 'The verification process is clear, and inventory management feels secure and professional.',
    },
  ];
  const transactionStages = useMemo(() => ([
    {
      key: 'PLACED',
      title: 'Order Placed',
      detail: 'Retailer confirms cart and creates a transaction record.',
      icon: Store,
    },
    {
      key: 'CONFIRMED',
      title: 'Supplier Confirmed',
      detail: 'Supplier validates stock and confirms fulfillment.',
      icon: BadgeCheck,
    },
    {
      key: 'DISPATCHED',
      title: 'Dispatch & Delivery',
      detail: 'Delivery team is assigned and logistics tracking starts.',
      icon: Truck,
    },
    {
      key: 'SETTLED',
      title: 'Payment Settled',
      detail: 'Order closes with payment method and status audit trail.',
      icon: Wallet,
    },
  ]), []);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [stats, setStats] = useState({ retailers: 0, suppliers: 0, transactions: 0 });

  useEffect(() => {
    const max = { retailers: 850, suppliers: 220, transactions: 12400 };
    const durationMs = 900;
    const started = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / durationMs);
      const ease = 1 - Math.pow(1 - progress, 3);
      setStats({
        retailers: Math.round(max.retailers * ease),
        suppliers: Math.round(max.suppliers * ease),
        transactions: Math.round(max.transactions * ease),
      });
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveStageIdx((prev) => (prev + 1) % transactionStages.length);
    }, 2400);
    return () => window.clearInterval(interval);
  }, [transactionStages.length]);

  return (
    <div className="min-h-screen bg-[var(--bg)] relative overflow-hidden">
      <div className="absolute -top-40 -left-24 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-16 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />

      <main className="max-w-6xl mx-auto px-6 py-14 space-y-10 relative z-10">
        <section className="glass-card p-8 md:p-12">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-7">
              <div className="flex items-center gap-3">
                <img src={logo} alt="NegadeHub Logo" className="h-12 w-auto" />
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] bg-white border border-[var(--border)] rounded-full px-3 py-1.5">
                  <Clock3 className="w-4 h-4 text-[var(--accent)]" />
                  Support response under 24 hours
                </div>
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[var(--ink)] max-w-3xl">
                  Smarter Wholesale Operations for Ethiopian Businesses
                </h1>
                <p className="text-[var(--muted)] max-w-2xl leading-relaxed">
                  NegadeHub helps retailers discover trusted suppliers, place wholesale orders, and track fulfillment with role-based
                  security, supplier verification, and operational support.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/login"
                  onClick={() => trackEvent('cta_click', { location: 'home_hero', cta: 'get_started' })}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  onClick={() => trackEvent('cta_click', { location: 'home_hero', cta: 'explore_platform' })}
                  className="btn-secondary"
                >
                  Explore Platform
                </Link>
                <Link
                  to="/contact-us"
                  onClick={() => trackEvent('cta_click', { location: 'home_hero', cta: 'talk_to_support' })}
                  className="btn-secondary"
                >
                  Talk to Support
                </Link>
              </div>
            </div>

            <div className="bg-[var(--ink)] text-white rounded-3xl p-7 md:p-8 space-y-6 shadow-2xl">
              <h2 className="text-xl font-black">Platform Highlights</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <BadgeCheck className="w-5 h-5 text-indigo-300 mt-0.5" />
                  <div>
                    <p className="font-semibold">Verified Supplier Governance</p>
                    <p className="text-xs text-indigo-100/90">Only approved suppliers can publish products and manage inventory.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Store className="w-5 h-5 text-indigo-300 mt-0.5" />
                  <div>
                    <p className="font-semibold">Retailer-first Purchase Flow</p>
                    <p className="text-xs text-indigo-100/90">Professional catalog, cart safeguards, and smooth checkout tracking.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-indigo-300 mt-0.5" />
                  <div>
                    <p className="font-semibold">Operational Traceability</p>
                    <p className="text-xs text-indigo-100/90">Order statuses, assignment actions, and audit-friendly operations.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-[var(--border)] p-6 space-y-3">
            <Store className="w-7 h-7 text-[var(--accent)]" />
            <h3 className="font-bold text-lg">Retailer Workflows</h3>
            <p className="text-sm text-[var(--muted)]">Browse products, add to cart, and place wholesale orders with tracked fulfillment.</p>
          </div>
          <div className="bg-white rounded-3xl border border-[var(--border)] p-6 space-y-3">
            <ShieldCheck className="w-7 h-7 text-[var(--accent)]" />
            <h3 className="font-bold text-lg">Verified Supplier Access</h3>
            <p className="text-sm text-[var(--muted)]">Only approved suppliers can manage inventory, ensuring trusted marketplace operations.</p>
          </div>
          <div className="bg-white rounded-3xl border border-[var(--border)] p-6 space-y-3">
            <Headset className="w-7 h-7 text-[var(--accent)]" />
            <h3 className="font-bold text-lg">Support and Help</h3>
            <p className="text-sm text-[var(--muted)]">Need account, verification, or order support? Use our contact page and support channels.</p>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-[var(--border)] p-8 md:p-10 space-y-6">
          <h2 className="text-2xl font-black tracking-tight">Trusted by Growing Ethiopian Businesses</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {partnerNames.map((name) => (
              <div key={name} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-semibold text-[var(--muted)] text-center">
                {name}
              </div>
            ))}
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-4">
          {[
            { value: `${stats.retailers}+`, label: 'Active Retailers' },
            { value: `${stats.suppliers}+`, label: 'Verified Suppliers' },
            { value: `${stats.transactions.toLocaleString()}+`, label: 'Transaction Events' },
          ].map((metric) => (
            <div key={metric.label} className="bg-white border border-[var(--border)] rounded-2xl p-5 text-center">
              <p className="text-2xl font-black text-[var(--ink)]">{metric.value}</p>
              <p className="text-xs uppercase tracking-widest font-semibold text-[var(--muted)]">{metric.label}</p>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-3xl border border-[var(--border)] p-8 md:p-10 space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Dynamic Transaction Lifecycle</h2>
              <p className="text-sm text-[var(--muted)]">Real workflows for wholesale operations from order creation to settlement.</p>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">Live Flow Preview</span>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {transactionStages.map((stage, idx) => {
              const active = idx === activeStageIdx;
              return (
                <article
                  key={stage.key}
                  className={`rounded-2xl border p-5 transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-indigo-50/70 shadow-md'
                      : 'border-[var(--border)] bg-[var(--surface-alt)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? 'bg-[var(--accent)] text-white' : 'bg-white text-[var(--accent)]'}`}>
                      <stage.icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold">{stage.title}</h3>
                      <p className="text-sm text-[var(--muted)]">{stage.detail}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-5">
          {testimonials.map((item) => (
            <article key={item.name} className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-3">
              <p className="text-[var(--ink)] leading-relaxed">"{item.quote}"</p>
              <div>
                <p className="font-bold">{item.name}</p>
                <p className="text-xs uppercase tracking-widest text-[var(--muted)]">{item.role}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="bg-white rounded-3xl border border-[var(--border)] p-8 md:p-10 space-y-6">
          <h2 className="text-2xl font-black tracking-tight">What can we help you with?</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {quickHelp.map((item) => (
              <div key={item.title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-5 space-y-2">
                <h3 className="font-bold">{item.title}</h3>
                <p className="text-sm text-[var(--muted)]">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-[var(--border)] pt-6 pb-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <p>© {new Date().getFullYear()} NegadeHub. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-[var(--ink)]">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-[var(--ink)]">Terms of Service</Link>
            <Link to="/contact-us" className="hover:text-[var(--ink)]">Contact</Link>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Home;
