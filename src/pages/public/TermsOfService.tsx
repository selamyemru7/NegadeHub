import React from 'react';

const TermsOfService: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="max-w-4xl mx-auto px-6 py-14">
        <div className="bg-white border border-[var(--border)] rounded-3xl p-8 md:p-10 space-y-6">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">Terms of Service</h1>
          <p className="text-sm text-[var(--muted)]">
            Effective date: May 2026. By using NegadeHub, users agree to operate within platform policies and applicable laws.
          </p>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Account Responsibility</h2>
            <p className="text-sm text-[var(--muted)]">
              Users are responsible for accurate profile information, secure credentials, and lawful platform usage.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Supplier Verification</h2>
            <p className="text-sm text-[var(--muted)]">
              Suppliers may publish products only after admin verification. Rejected suppliers can update documents and re-apply.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Order and Payment</h2>
            <p className="text-sm text-[var(--muted)]">
              Retailers are responsible for valid order details and delivery address. Platform workflows track order status changes.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Enforcement</h2>
            <p className="text-sm text-[var(--muted)]">
              Accounts may be restricted for abuse, fraud, or policy violations. Administrative decisions are recorded for audit purposes.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default TermsOfService;
