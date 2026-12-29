'use client';

import { useRef, useState, type ComponentPropsWithoutRef } from 'react';

type CodeBlockProps = ComponentPropsWithoutRef<'pre'> & {
  'data-language'?: string;
};

export function CodeBlock({ children, className = '', ...props }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const language = props['data-language'] || 'code';

  async function handleCopy() {
    const text = preRef.current?.textContent ?? '';
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="code-block-shell">
      <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] uppercase tracking-wide">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="min-h-[36px] sm:min-h-[34px] px-3 rounded-md border border-[var(--border-control)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre ref={preRef} {...props} className={className}>
        {children}
      </pre>
    </div>
  );
}
