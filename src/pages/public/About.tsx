import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield, Truck, Users, LineChart, Layers } from 'lucide-react';

const About: React.FC = () => {
  const principles = [
    {
      title: 'Role-Based Marketplace',
      description: 'Retailers, suppliers, delivery agents, and admins operate in separated and controlled workflows.',
      icon: Users,
    },
    {
      title: 'Verified Supplier Controls',
      description: 'Only approved suppliers can publish products, protecting buyers from untrusted listings.',
      icon: Shield,
    },
    {
      title: 'Order Traceability',
      description: 'Orders move through clear status transitions for supplier and delivery coordination.',
      icon: Truck,
    },
  ];
  const architectureBlocks = [
    { title: 'Role-Based Access', detail: 'Strictly segmented routes for retailer, supplier, delivery, and admin actions.', icon: Users },
    { title: 'Verified Supplier Gate', detail: 'Supplier transactions are permission-controlled by admin verification workflow.', icon: Shield },
    { title: 'Transaction Integrity', detail: 'Order status changes follow validated transitions with security rules enforcement.', icon: LineChart },
    { title: 'Operational Layers', detail: 'Presentation, workflow logic, and data rules are separated for maintainability.', icon: Layers },
  ];
  const milestones = [
    { title: 'User Onboarding', desc: 'Phone-based auth, profile creation, and role-aware entry flow.' },
    { title: 'Supplier Governance', desc: 'Pending/approved/rejected verification with reason tracking.' },
    { title: 'Retailer Transactions', desc: 'Catalog to checkout flow with stock/MOQ-aware cart behavior.' },
    { title: 'Audit & Compliance', desc: 'Admin action logging and secure Firestore write protections.' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="max-w-5xl mx-auto px-6 py-14 space-y-8">
        <div className="glass-card p-10 space-y-6">
          <h1 className="text-4xl font-black tracking-tight">About NegadeHub</h1>
          <p className="text-[var(--muted)] leading-relaxed">
            NegadeHub is a B2B wholesale platform for Ethiopian commerce operations. We focus on secure transaction flows,
            trusted supplier verification, and role-based responsibilities across the supply chain.
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-lg">Our Mission</h3>
              <p className="text-sm text-[var(--muted)]">Make wholesale buying and supplier fulfillment transparent, secure, and efficient.</p>
            </div>
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-lg">Security Commitment</h3>
              <p className="text-sm text-[var(--muted)]">Verification workflows, audit logging, and strict Firestore rules protect marketplace integrity.</p>
            </div>
          </div>
        </div>

        <section className="bg-white border border-[var(--border)] rounded-3xl p-8 md:p-10 space-y-6">
          <h2 className="text-2xl font-black tracking-tight">How NegadeHub Works as a Dynamic Transaction App</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {architectureBlocks.map((item) => (
              <div key={item.title} className="rounded-2xl border border-[var(--border)] p-5 bg-[var(--surface-alt)]">
                <div className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 text-[var(--accent)] mt-0.5" />
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-sm text-[var(--muted)]">{item.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[var(--border)] rounded-3xl p-8 md:p-10 space-y-6">
          <h2 className="text-2xl font-black tracking-tight">Operational Journey</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {milestones.map((item, idx) => (
              <div key={item.title} className="rounded-2xl border border-[var(--border)] p-5">
                <p className="text-[10px] uppercase tracking-widest font-black text-[var(--accent)] mb-2">Stage {idx + 1}</p>
                <h3 className="font-bold">{item.title}</h3>
                <p className="text-sm text-[var(--muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-5">
          {principles.map((item) => (
            <div key={item.title} className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-3">
              <item.icon className="w-6 h-6 text-[var(--accent)]" />
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-sm text-[var(--muted)]">{item.description}</p>
            </div>
          ))}
        </section>

        <section className="bg-white border border-[var(--border)] rounded-2xl p-6 md:p-8 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
            <p className="text-sm text-[var(--muted)]">
              Need platform details for onboarding, security review, or support? Our support team can share implementation guidance.
            </p>
          </div>
          <Link to="/contact-us" className="btn-primary inline-flex">Contact Support Team</Link>
        </section>
      </main>
    </div>
  );
};

export default About;
