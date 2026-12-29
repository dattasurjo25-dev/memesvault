'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useVault } from '@/context/VaultContext';

export default function SignInPage() {
  const router = useRouter();
  const { signInWithUsername, signUpWithUsername, checkUsernameAvailable, supabaseReady } = useVault();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<{ ok: boolean; text: string } | null>(null);

  const trimmedUsername = username.trim();
  const validFormat =
    trimmedUsername.length >= 3 &&
    trimmedUsername.length <= 20 &&
    /^[a-zA-Z0-9_]+$/.test(trimmedUsername);

  useEffect(() => {
    if (mode !== 'signup' || !trimmedUsername) {
      setAvailability(null);
      return;
    }
    if (!validFormat) {
      setAvailability({ ok: false, text: 'Use 3–20 letters, numbers, or underscores.' });
      return;
    }
    const lower = trimmedUsername.toLowerCase();
    if (['owner', 'admin', 'memesvault', 'moderator', 'system'].includes(lower)) {
      setAvailability({ ok: false, text: 'This username is reserved.' });
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const ok = await checkUsernameAvailable(trimmedUsername);
      if (cancelled) return;
      setAvailability(
        ok
          ? { ok: true, text: 'Username is available' }
          : { ok: false, text: 'Username is already taken.' }
      );
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mode, trimmedUsername, validFormat, checkUsernameAvailable]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!trimmedUsername) {
      setError('Enter a username.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const result =
        mode === 'signup'
          ? await signUpWithUsername(trimmedUsername, password)
          : await signInWithUsername(trimmedUsername, password);

      if (!result.ok) {
        setError(result.error || 'Could not continue. Try again.');
        return;
      }

      router.push('/');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container pt-[var(--space-2xl)] pb-[var(--space-3xl)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-2xl)] items-start">
        <div className="lg:col-span-5">
          <h1 className="headline-display" style={{ fontSize: 'var(--text-display-s)' }}>
            {mode === 'signin' ? 'Welcome back.' : 'Pick your username.'}
          </h1>
          <p className="mt-[12px] text-[var(--text-lead)]" style={{ color: 'var(--color-muted)' }}>
            No emails. No fees. Just a unique username and password to post memes and save your favorites.
          </p>
        </div>

        <div
          className="lg:col-span-6 lg:col-start-7 rounded-[20px] p-[32px] flex flex-col gap-[20px]"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-rule)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex gap-[10px]" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className="filter-chip flex-1"
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className="filter-chip flex-1"
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-md)]" noValidate>
            <div className="flex flex-col gap-[var(--space-xs)]">
              <label
                htmlFor="auth-username"
                className="text-[var(--text-sm)] font-medium"
                style={{ color: 'var(--color-muted)' }}
              >
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cool_meme_fan"
                required
                className="vault-input"
              />
              {availability && (
                <p
                  className="inline-flex items-center gap-[6px] text-[0.8125rem]"
                  style={{ color: availability.ok ? '#3D6B35' : 'var(--color-error)' }}
                >
                  {availability.ok ? (
                    <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <XCircle size={14} strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{availability.text}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-[var(--space-xs)]">
              <label
                htmlFor="auth-password"
                className="text-[var(--text-sm)] font-medium"
                style={{ color: 'var(--color-muted)' }}
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                className="vault-input"
              />
            </div>

            {error && (
              <p role="alert" className="text-[var(--text-sm)]" style={{ color: 'var(--color-error)' }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full mt-[var(--space-sm)]">
              {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Claim username & join'}
            </button>
          </form>

          <p className="text-[var(--text-xs)]" style={{ color: 'var(--color-muted)' }}>
            {supabaseReady
              ? 'Connected to live Supabase database — usernames are unique globally across all devices.'
              : 'Accounts are saved locally in this browser with unique username checks (no email required).'}
          </p>
        </div>
      </div>
    </div>
  );
}
