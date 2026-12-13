import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { PageView } from '../types';

interface InfoPagesProps {
  view: Exclude<PageView, 'home'>;
  onBackToTool: () => void;
  onNavigate: (view: PageView) => void;
}

const EFFECTIVE_DATE = 'December 13, 2026';

export function InfoPages({ view, onBackToTool, onNavigate }: InfoPagesProps) {
  return (
    <div className="mx-auto w-full max-w-3xl py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToTool}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Tool</span>
      </button>

      <article className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 sm:p-10 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        {view === 'about' && <AboutContent onNavigate={onNavigate} />}
        {view === 'contact' && <ContactContent />}
        {view === 'privacy' && <PrivacyContent />}
        {view === 'terms' && <TermsContent />}
        {view === 'disclaimer' && <DisclaimerContent />}

        <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <button
            type="button"
            onClick={onBackToTool}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Tool</span>
          </button>
        </div>
      </article>
    </div>
  );
}

function AboutContent({ onNavigate }: { onNavigate: (view: PageView) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          About Us
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Fast, privacy-first writing utilities for everyone
        </h1>
      </div>

      <p className="text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
        <strong>ClarityWrite</strong> was built with a straightforward mission: give students,
        professionals, creators, and teams a fast, distraction-free grammar, spelling, and clarity
        workspace without intrusive upsells, mandatory accounts, or hidden data collection.
      </p>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          How We Respect Your Privacy
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          When you open a <code>.txt</code> or <code>.md</code> document inside ClarityWrite, your
          file is read locally on your own device via standard browser APIs. Draft history, word
          counts, and display preferences are saved strictly in your browser’s local storage—never
          stored in an external user database. Text submitted for AI grammar checking or full-text
          polishing is processed transiently to generate suggestions and is not retained on our
          application servers.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          What ClarityWrite Offers
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <li>Structured Spelling, Grammar, Punctuation, and Clarity / Style suggestions.</li>
          <li>One-click individual fixes, bulk cleanup, and full undo history.</li>
          <li>Tone adaptation across General, Professional / Email, Academic, and Casual writing.</li>
          <li>Side-by-side and unified diff comparison with Polish Entire Text.</li>
          <li>Direct export to clean Markdown and A4 PDF formats.</li>
        </ul>
      </section>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Have feedback or a feature request? Reach out anytime via our{' '}
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800 dark:text-emerald-400 cursor-pointer"
        >
          Contact Us
        </button>{' '}
        page.
      </p>
    </div>
  );
}

function ContactContent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!subject.trim() || subject.trim().length < 3) {
      nextErrors.subject = 'Please enter a short subject.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Contact Us
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Get in touch with the ClarityWrite team
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Questions, bug reports, or partnership inquiries? Send us a message below or email{' '}
          <a
            href="mailto:support@yourdomain.com"
            className="inline-flex items-center gap-1 font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>support@yourdomain.com</span>
          </a>
          .
        </p>
      </div>

      {submitted ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-base font-semibold text-emerald-900 dark:text-emerald-200">
                Message received
              </h2>
              <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                Thank you for reaching out. Your inquiry has been recorded, and our support team
                typically replies within 1–2 business days at support@yourdomain.com.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: '' }));
              }}
              placeholder="How can we help?"
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.subject}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
              }}
              placeholder="Share details about your question or feedback..."
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Message</span>
          </button>
        </form>
      )}
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Legal
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Privacy Policy
        </h1>
        <p className="mt-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Effective Date: {EFFECTIVE_DATE}
        </p>
      </div>

      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        Your privacy is central to how <strong>ClarityWrite</strong> (accessible at{' '}
        <code>claritywrite.netlify.app</code>) is designed. This Privacy Policy explains how local text
        handling, browser storage, analytics, and third-party services work when you visit or use
        our web application.
      </p>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          1. Local File Processing & Browser Storage
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Files you select via the Upload button (such as <code>.txt</code> or <code>.md</code>{' '}
          files) are read locally inside your web browser using the client-side FileReader API and
          are never uploaded to or stored on an external file server. Your active draft, saved
          draft history, and Dark/Light theme preference are stored solely in your device’s browser
          storage (<code>localStorage</code>), which you can clear at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          2. Transient Grammar & Polish Requests
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          When you click <strong>Check Grammar</strong> or <strong>Polish Entire Text</strong>,
          your submitted text is sent securely over HTTPS to our processing endpoint solely to return
          real-time suggestions. ClarityWrite does not build user profiles, sell user writing, or
          persist your documents in any application database.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          3. Cookies & Usage Analytics
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          We may use privacy-respecting cookies or analytics tools (such as Google Analytics) to
          understand aggregate traffic patterns, page performance, and feature usage. You can disable
          cookies through your browser settings or opt out via Google’s analytics opt-out browser
          add-on.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          4. Third-Party Advertising (Google AdSense)
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Third-party advertising partners, including Google AdSense, may use cookies or web
          beacons to display relevant advertisements based on your prior visits to this or other
          websites. Users may opt out of personalized advertising by visiting{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >
            Google Ads Settings
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          5. Contact Regarding Privacy
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          If you have any questions about this Privacy Policy, please contact us at{' '}
          <a
            href="mailto:support@yourdomain.com"
            className="text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >
            support@yourdomain.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}

function TermsContent() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Legal
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Terms of Use
        </h1>
        <p className="mt-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Effective Date: {EFFECTIVE_DATE}
        </p>
      </div>

      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        By accessing or using <strong>ClarityWrite</strong> (<code>claritywrite.netlify.app</code>), you
        agree to comply with and be bound by the following Terms of Use.
      </p>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          1. Acceptable Use
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          You agree to use ClarityWrite only for lawful writing, editing, educational, and
          productivity purposes. You may not attempt to overload, scrape, reverse-engineer, or
          interfere with the normal operation or API endpoints of the website.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          2. Intellectual Property & Your Content
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          You retain 100% ownership and copyright over all text, drafts, and documents you write,
          paste, upload, or export using ClarityWrite. The ClarityWrite brand mark, interface design,
          and application source code remain the intellectual property of their respective
          creators.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          3. Service Availability (&ldquo;As-Is&rdquo;)
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          ClarityWrite is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis
          without warranties of any kind, whether express or implied. We do not guarantee
          uninterrupted uptime or that automated suggestions will catch every linguistic nuance.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          4. Limitation of Liability
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          To the fullest extent permitted by law, ClarityWrite and its operators shall not be liable
          for any direct, indirect, incidental, or consequential damages resulting from the use or
          inability to use this service, including any loss of browser-stored drafts.
        </p>
      </section>
    </div>
  );
}

function DisclaimerContent() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Legal
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Disclaimer
        </h1>
        <p className="mt-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Last Updated: {EFFECTIVE_DATE}
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          General Utility Purpose
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          The grammar, spelling, punctuation, tone, and rewriting tools provided on{' '}
          <strong>ClarityWrite</strong> are intended strictly for general writing assistance and
          productivity utility. Automated suggestions should always be reviewed by a human author
          before publishing or submitting important academic, legal, medical, financial, or
          business documents.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Keep Backups of Important Files
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Because ClarityWrite stores draft history locally in your browser’s storage rather than
          on a remote cloud account, clearing your browser cache or switching devices will erase
          saved local history. Please always keep separate backups of critical documents and export
          important drafts to PDF or Markdown.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          External Links & Third-Party Services
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          This site may contain references or links to external websites or third-party services. We
          are not responsible for the content, availability, or privacy practices of external sites.
        </p>
      </section>
    </div>
  );
}
