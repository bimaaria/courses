import type { Metadata } from 'next';
import { IBM_Plex_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from 'next/font/google';
import type { ReactNode } from 'react';
import '@/app/globals.css';
import { ProgressProvider } from '@/components/ProgressProvider';
import { SiteHeader } from '@/components/SiteHeader';

const displayFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const bodyFont = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

const monoFont = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'SE Courses',
  description: 'Personal software engineering course library built with Next.js and MDX.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body className="flex flex-col min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ProgressProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 w-full min-w-0 outline-none">
            {children}
          </main>
          <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] mt-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>SE Courses personal engineering library.</span>
              <span>Progress is saved locally in this browser.</span>
            </div>
          </footer>
        </ProgressProvider>
      </body>
    </html>
  );
}
