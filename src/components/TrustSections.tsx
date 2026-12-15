import { useState } from 'react';
import { ChevronDown, Infinity as InfinityIcon, ShieldCheck, Sparkles, Zap } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Type, Paste, or Upload a Draft',
    description:
      'Enter your text directly in the distraction-free editor, upload a local .txt or .md file, or load one of the built-in sample drafts in one click.',
  },
  {
    step: '02',
    title: 'Select Tone & Run Grammar Check',
    description:
      'Choose General, Professional / Email, Academic, or Casual tone, then click Check Grammar (or enable Auto-check) to highlight spelling, grammar, punctuation, and clarity issues.',
  },
  {
    step: '03',
    title: 'Accept Fixes, Polish & Export',
    description:
      'Click Accept Fix on individual cards, use Accept All Fixes for instant cleanup, compare side-by-side diffs with Polish Entire Text, and export to PDF or Markdown.',
  },
];

const FEATURE_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Client-Side Privacy First',
    description:
      'Uploaded files are read locally in your browser without file-server storage. Your saved draft history and theme preferences remain strictly inside your own device.',
  },
  {
    icon: Zap,
    title: 'Fast Real-Time Processing',
    description:
      'Live word counts, character counts, and reading times update instantaneously on every keystroke, paired with sub-2-second structured grammar diagnostics.',
  },
  {
    icon: InfinityIcon,
    title: 'Free & Unlimited Workspace',
    description:
      'Run unlimited grammar checks, switch tones freely, undo any revision, and download clean PDF or Markdown exports without sign-up walls or subscriptions.',
  },
  {
    icon: Sparkles,
    title: 'Side-by-Side Diff Polishing',
    description:
      'Review an entire rewrite alongside your original draft with color-coded additions, deletions, and a concise summary of key editorial improvements.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are my uploaded files or saved drafts stored on a server?',
    answer:
      'No. When you upload a .txt or .md file, it is read directly inside your browser using the local FileReader API. Saved drafts in the History drawer are stored solely in your browser’s localStorage. When you trigger an AI grammar check or text polish, only the active text snippet is transmitted over HTTPS for real-time analysis and is never persisted in any database.',
  },
  {
    question: 'What file formats and export options are supported?',
    answer:
      'You can upload plain text (.txt) and Markdown (.md / .markdown) files directly into the editor. When your draft is ready, you can copy it in one click, download a formatted Markdown (.md) file with metadata, or generate a clean A4 PDF document.',
  },
  {
    question: 'Which browsers and devices are compatible?',
    answer:
      'ClarityWrite runs smoothly in all modern desktop and mobile browsers, including Chrome, Safari, Edge, and Firefox. The layout adapts automatically from a two-column desktop workspace to a single-column mobile view.',
  },
  {
    question: 'What is the difference between Check Grammar and Polish Entire Text?',
    answer:
      'Check Grammar flags specific spelling, grammar, punctuation, and clarity spans so you can inspect and accept or dismiss each fix individually. Polish Entire Text rewrites the full draft for flow and tone while showing a side-by-side and unified diff so you can review every change before replacing your text.',
  },
  {
    question: 'Do I need an account to save my writing history?',
    answer:
      'No account is required. ClarityWrite automatically saves snapshots of your checked drafts locally in your browser’s History drawer, allowing you to restore or remove past drafts anytime.',
  },
];

export function TrustSections() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="space-y-16 pt-12 pb-16">
      {/* How to Use: 3-Card Guide */}
      <section id="how-it-works" aria-labelledby="how-to-heading" className="scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Workflow
          </p>
          <h2
            id="how-to-heading"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance"
          >
            How to check and polish your writing in three steps
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Move from rough first draft to clean, publication-ready prose without leaving the page.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {HOW_TO_STEPS.map((item) => (
            <article
              key={item.step}
              className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-200 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                Step {item.step}
              </span>
              <h3 className="mt-2.5 font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Why Use This Tool? Feature Grid */}
      <section id="features" aria-labelledby="why-use-heading" className="scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Built for Focused Writing
          </p>
          <h2
            id="why-use-heading"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance"
          >
            Why writers and teams choose ClarityWrite
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-200 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-emerald-700 dark:border-zinc-800 dark:bg-zinc-800/70 dark:text-emerald-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Questions & Answers
          </p>
          <h2
            id="faq-heading"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance"
          >
            Frequently asked questions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Details on data handling, supported file formats, browser support, and editing modes.
          </p>
        </div>

        <div className="mt-7 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer"
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 dark:text-zinc-400 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-0.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
