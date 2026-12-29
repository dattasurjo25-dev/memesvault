import React from 'react';

interface VaultLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom MemesVault geometric mark:
 * A chamfered archival vault plate with interlocking corner cuts and a bold
 * Swiss-grid "V" aperture symbolizing a kept meme stack.
 */
export function VaultLogoMark({ size = 32, className }: VaultLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back offset archival card silhouette */}
      <path
        d="M10 3H33V26L27 32H10V3Z"
        fill="var(--color-ink)"
        opacity="0.22"
      />
      {/* Main chamfered Swiss-red vault plate */}
      <path
        d="M3 10L10 3H30V26L23 33H3V10Z"
        fill="var(--color-mark)"
      />
      {/* Stacked inner card cut edge */}
      <path
        d="M9 11H24V22L19.5 26.5H9V11Z"
        fill="var(--color-paper)"
      />
      {/* Crisp geometric V vault aperture */}
      <path
        d="M12.2 14.5H15.2L16.5 20.6L17.8 14.5H20.8L18.1 23.2H14.9L12.2 14.5Z"
        fill="var(--color-ink)"
      />
    </svg>
  );
}

export function VaultLogo({ size = 32 }: VaultLogoProps) {
  return (
    <span className="inline-flex items-center gap-[var(--space-sm)] shrink-0">
      <VaultLogoMark size={size} />
      <span
        className="inline-flex flex-col leading-[0.9] tracking-[-0.025em]"
        style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--color-ink)' }}
      >
        <span style={{ fontWeight: 700 }}>Memes</span>
        <span style={{ fontWeight: 400 }}>Vault</span>
      </span>
    </span>
  );
}
