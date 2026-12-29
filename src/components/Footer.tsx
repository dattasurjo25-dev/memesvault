import Link from 'next/link';
import { VaultLogo } from './VaultLogo';

export function Footer() {
  return (
    <footer
      className="mt-[var(--section-gap-s)] py-[var(--space-2xl)]"
      style={{ backgroundColor: 'var(--color-paper-2)' }}
    >
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-[var(--space-xl)]">
          <div className="md:col-span-5 flex flex-col gap-[var(--space-md)]">
            <Link href="/" className="no-underline w-fit" aria-label="MemesVault home">
              <VaultLogo size={34} />
            </Link>
            <p className="text-[var(--text-sm)] max-w-[38ch]" style={{ color: 'var(--color-muted)' }}>
              An open community meme archive. Seeded records use original placeholder artwork until live uploads arrive.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-[var(--space-xs)] text-[var(--text-sm)]">
            <div className="font-medium mb-[var(--space-2xs)]" style={{ color: 'var(--color-ink)' }}>
              Archive
            </div>
            <Link href="/explore" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Explore
            </Link>
            <Link href="/explore?sort=trending" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Trending
            </Link>
            <Link href="/collections" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Collections
            </Link>
            <Link href="/explore?sort=top-week" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Top this week
            </Link>
          </div>

          <div className="md:col-span-4 flex flex-col gap-[var(--space-xs)] text-[var(--text-sm)]">
            <div className="font-medium mb-[var(--space-2xs)]" style={{ color: 'var(--color-ink)' }}>
              Contribute
            </div>
            <Link href="/share" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Share a meme
            </Link>
            <Link href="/signin" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Sign in
            </Link>
            <Link href="/copyright" className="w-fit whitespace-nowrap hover:text-[var(--color-mark)]" style={{ color: 'var(--color-muted)' }}>
              Copyright
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
