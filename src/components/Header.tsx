import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PageView } from '../types';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeView: PageView;
  onNavigate: (view: PageView, sectionId?: string) => void;
}

export function Header({ theme, onToggleTheme, activeView, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (view: PageView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  const navLinkClass = (isActive: boolean) =>
    `py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      isActive
        ? 'text-emerald-700 underline decoration-emerald-600/60 underline-offset-8 dark:text-emerald-400'
        : 'text-zinc-600 hover:text-zinc-900 hover:underline hover:decoration-zinc-300 hover:underline-offset-8 dark:text-zinc-400 dark:hover:text-zinc-100'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Custom SVG Icon + Single-Line Brand Name */}
        <button
          type="button"
          onClick={() => handleLinkClick('home', 'workspace')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-md"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            ClarityWrite
          </span>
        </button>

        {/* Zone 2: 5 Clean Single-Line Navigation Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'workspace')}
            className={navLinkClass(activeView === 'home')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'how-it-works')}
            className={navLinkClass(false)}
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'faq')}
            className={navLinkClass(false)}
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className={navLinkClass(activeView === 'about')}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className={navLinkClass(activeView === 'contact')}
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'workspace')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'how-it-works')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'faq')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              Contact
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
