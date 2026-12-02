import React, { useState } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { contactInquirySchema } from '../../shared/schemas';
import { WHATSAPP_OFFICIAL_URL, WhatsAppIcon } from '../components/common/FloatingWhatsApp';
import { SetupNotice } from '../components/common/SetupNotice';
import { ApiError, apiRequest } from '../lib/api';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupInfo, setSetupInfo] = useState<{ message: string; requiredEnv?: string[] } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setSetupInfo(null);

    const parsed = contactInquirySchema.safeParse({ name, email, subject, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please review your inquiry form.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setStatusMessage(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setSetupInfo({
          message: err.message,
          requiredEnv: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
        });
      } else {
        setError(err instanceof Error ? err.message : 'Unable to send message.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          Concierge Support
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Contact TripWise
        </h1>
        <p className="mt-2 text-sm text-[#1A1A1A]/75">
          Questions about bookings, itinerary planning, or provider integrations? Reach our team.
        </p>
      </div>

      {/* Direct WhatsApp & Designer Contact Banner (number hidden — opens official WhatsApp) */}
      <div className="roamora-card mt-6 flex flex-wrap items-center justify-between gap-4 border-[#8DBCF5] bg-[#F5F8FD] p-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">
            Direct Pakistan Support · Designed by IIUIAINS
          </p>
          <p className="font-display text-2xl font-bold text-[#1A1A1A]">
            Official WhatsApp Support — Reports & Encouragement
          </p>
          <p className="text-xs text-[#1A1A1A]/75">
            Click the WhatsApp icon to connect directly on official WhatsApp to send a report or
            words of encouragement.
          </p>
        </div>
        <a
          href={WHATSAPP_OFFICIAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open WhatsApp for report or encouragement"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-5 py-3 text-xs font-bold text-white shadow hover:bg-[#1EBE5D]"
        >
          <WhatsAppIcon className="h-5 w-5" />
          WhatsApp (Report & Encouragement)
        </a>
      </div>

      <div className="roamora-card mt-8 p-6 sm:p-8">
        {setupInfo && (
          <div className="mb-6">
            <SetupNotice
              title="Contact Persistence Requires Database Setup"
              message={setupInfo.message}
              requiredEnv={setupInfo.requiredEnv}
              provider="Supabase"
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#D6E2F5] px-3.5 py-2.5 text-sm"
                placeholder="Sophia Sterling"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase text-[#1A1A1A]/75">
                <Mail className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#D6E2F5] px-3.5 py-2.5 text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-[#D6E2F5] px-3.5 py-2.5 text-sm"
              placeholder="Booking assistance or multi-city inquiry"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <MessageSquare className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Message
            </label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-[#D6E2F5] px-3.5 py-2.5 text-sm"
              placeholder="Share your travel dates, booking reference, or question..."
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}
          {statusMessage && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="roamora-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
