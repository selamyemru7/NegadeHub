import React from 'react';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="max-w-4xl mx-auto px-6 py-14">
        <div className="bg-white border border-[var(--border)] rounded-3xl p-8 md:p-10 space-y-6">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-[var(--muted)]">
            Effective date: May 2026. This policy explains how NegadeHub collects, uses, and protects account and transaction data.
          </p>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Information We Collect</h2>
            <p className="text-sm text-[var(--muted)]">
              We collect account identity data, role/profile information, supplier verification records, product listings, and order activity.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">How We Use Information</h2>
            <p className="text-sm text-[var(--muted)]">
              Data is used to provide authentication, role-based access, ordering workflows, verification decisions, and support operations.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Security and Access</h2>
            <p className="text-sm text-[var(--muted)]">
              We enforce access controls through Firebase Authentication and Firestore security rules. Sensitive administrative actions are logged.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-bold text-lg">Support Contact</h2>
            <p className="text-sm text-[var(--muted)]">
              For privacy questions or account requests, contact: support@negadehub.com
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
