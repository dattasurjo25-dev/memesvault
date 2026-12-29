'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function CopyrightPage() {
  const [email, setEmail] = useState('');
  const [url, setUrl] = useState('');
  const [statement, setStatement] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || !url.trim() || !statement.trim()) {
      setFeedback('Complete your contact email, the entry link, and a brief ownership statement.');
      return;
    }
    setFeedback(
      'Notice validated locally. Configure your moderation webhook endpoint in src/app/copyright/page.tsx to forward live DMCA requests.'
    );
  };

  return (
    <div className="container pt-[var(--space-2xl)] pb-[var(--space-3xl)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-2xl)] items-start">
        <div className="lg:col-span-5 flex flex-col gap-[var(--space-md)]">
          <h1 style={{ fontSize: 'var(--text-display-s)' }}>Copyright and takedown.</h1>
          <p className="lead" style={{ color: 'var(--color-muted)' }}>
            MemesVault is built for original community creations and properly credited works.
          </p>
          <p className="text-[var(--text-md)]" style={{ color: 'var(--color-ink-2)' }}>
            All default gallery entries shipped with this starter are original MemesVault placeholder works. Community contributors must upload images they created or hold permission to share, include descriptive alt text, and flag sensitive or NSFW material so it stays blurred by default.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 lg:col-start-7 p-[var(--space-xl)] flex flex-col gap-[var(--space-md)]"
          style={{ backgroundColor: 'var(--color-paper-2)' }}
          noValidate
        >
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Submit a takedown notice</h2>

          <div className="flex flex-col gap-[var(--space-xs)]">
            <label htmlFor="dmca-email" className="text-[var(--text-sm)] font-medium" style={{ color: 'var(--color-muted)' }}>
              Rights holder contact email
            </label>
            <input
              id="dmca-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rights@example.com"
              className="vault-input"
              required
            />
          </div>

          <div className="flex flex-col gap-[var(--space-xs)]">
            <label htmlFor="dmca-url" className="text-[var(--text-sm)] font-medium" style={{ color: 'var(--color-muted)' }}>
              MemesVault entry URL or ID
            </label>
            <input
              id="dmca-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://memesvault.example/meme/mv-01"
              className="vault-input"
              required
            />
          </div>

          <div className="flex flex-col gap-[var(--space-xs)]">
            <label htmlFor="dmca-statement" className="text-[var(--text-sm)] font-medium" style={{ color: 'var(--color-muted)' }}>
              Statement of ownership
            </label>
            <textarea
              id="dmca-statement"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              rows={4}
              placeholder="Describe the copyrighted work and confirm you are authorized to act."
              className="vault-input min-h-[110px]"
              required
            />
          </div>

          {feedback && (
            <p className="text-[var(--text-sm)]" style={{ color: 'var(--color-mark)' }}>
              {feedback}
            </p>
          )}

          <div className="flex items-center gap-[var(--space-md)] pt-[var(--space-xs)]">
            <button type="submit" className="btn-primary">
              Submit takedown notice
            </button>
            <Link href="/" className="btn-secondary">
              Return to vault
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
