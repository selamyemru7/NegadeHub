import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageSquare, Clock3, CheckCircle2 } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const ContactUs: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'support_requests'), {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        status: 'OPEN',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Support request submit error:', error);
      setSubmitError('Failed to submit your request. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="max-w-6xl mx-auto px-6 py-14 grid lg:grid-cols-5 gap-8">
        <section className="lg:col-span-2 glass-card p-8 space-y-7">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight">Contact Support</h1>
            <p className="text-[var(--muted)]">Reach our team for verification issues, order support, account access, and onboarding help.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[var(--accent)] mt-0.5" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-sm text-[var(--muted)]">support@negadehub.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[var(--accent)] mt-0.5" />
              <div>
                <p className="font-semibold">Phone</p>
                <p className="text-sm text-[var(--muted)]">+251 11 000 0000</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[var(--accent)] mt-0.5" />
              <div>
                <p className="font-semibold">Office</p>
                <p className="text-sm text-[var(--muted)]">Addis Ababa, Ethiopia</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <Clock3 className="w-4 h-4 text-[var(--accent)]" />
              Support Hours: Mon - Sat, 8:00 AM to 8:00 PM EAT
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <MessageSquare className="w-4 h-4 text-[var(--accent)]" />
              Typical Response Time: Under 24 hours
            </div>
          </div>
        </section>

        <section className="lg:col-span-3 bg-white border border-[var(--border)] rounded-3xl p-8 space-y-5">
          <h2 className="text-2xl font-bold">Send a Message</h2>
          {submitted ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                Request submitted successfully
              </div>
              <p>Your message has been captured. Our support team will contact you soon.</p>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={handleSubmit}
            >
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  className="input-field"
                  placeholder="Full name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                />
                <input
                  className="input-field"
                  placeholder="Phone number"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <input
                className="input-field"
                type="email"
                placeholder="Email address"
                required
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Subject"
                required
                value={formData.subject}
                onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
              />
              <textarea
                className="input-field min-h-[120px] py-3"
                placeholder="How can we help?"
                required
                value={formData.message}
                onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
              />
              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-sm">
                  {submitError}
                </div>
              )}
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? 'Submitting...' : 'Submit Support Request'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
};

export default ContactUs;
