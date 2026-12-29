import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-[44px] font-[family-name:var(--font-display)] font-semibold text-base tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[var(--accent)] text-[var(--accent)] font-[family-name:var(--font-mono)] text-xs font-semibold"
          >
            SE
          </span>
          <span>SE Courses</span>
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] px-3 rounded-md text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            Catalog
          </Link>
        </nav>
      </div>
    </header>
  );
}
