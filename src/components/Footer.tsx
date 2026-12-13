import { PageView } from '../types';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (view: PageView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const linkClass =
    'text-sm text-zinc-600 hover:text-zinc-900 hover:underline underline-offset-4 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors text-left cursor-pointer';

  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Brand & Short Bio */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home', 'workspace')}
              className="inline-flex items-center gap-2.5 cursor-pointer"
            >
              <BrandMark className="h-6 w-6" />
              <span className="font-display text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                ClarityWrite
              </span>
            </button>
            <p className="max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              A fast, distraction-free writing and proofreading workspace built to detect grammar,
              spelling, punctuation, and clarity issues with local-first draft privacy.
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Support:{' '}
              <a
                href="mailto:support@yourdomain.com"
                className="font-medium text-zinc-700 hover:underline dark:text-zinc-300"
              >
                support@yourdomain.com
              </a>
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'workspace')}
                  className={linkClass}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'how-it-works')}
                  className={linkClass}
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'faq')}
                  className={linkClass}
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className={linkClass}
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className={linkClass}
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className={linkClass}
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className={linkClass}
                >
                  Terms of Use
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('disclaimer')}
                  className={linkClass}
                >
                  Disclaimer
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            &copy; {currentYear} ClarityWrite. All rights reserved.
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Built for clean, distraction-free writing · Draft history stored locally in your browser
          </p>
        </div>
      </div>
    </footer>
  );
}
