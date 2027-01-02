'use client';

import type { Meme } from '@/types/meme';

interface InteractiveVaultProps {
  memes: Meme[];
  onOpenMeme: (meme: Meme) => void;
}

export function InteractiveVault({ memes, onOpenMeme }: InteractiveVaultProps) {
  // Static vault SVG - just a decorative image
  const VaultImage = () => (
    <svg
      viewBox="24 18 408 296"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vault-top-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DCE2BA" />
          <stop offset="55%" stopColor="#CBD49E" />
          <stop offset="100%" stopColor="#BAC58C" />
        </linearGradient>
        <filter id="sticker-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#1C1C18" floodOpacity="0.09" />
        </filter>
      </defs>

      {/* Soft ground shadows */}
      <ellipse cx="148" cy="240" rx="76" ry="18" fill="rgba(72, 66, 52, 0.11)" />
      <ellipse cx="292" cy="242" rx="68" ry="16" fill="rgba(72, 66, 52, 0.08)" />

      {/* Right side face */}
      <polygon
        points="238,178 378,106 378,226 238,300"
        fill="#8C955D"
        stroke="#5D6639"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Top face */}
      <polygon
        points="80,102 214,34 378,106 238,178"
        fill="url(#vault-top-grad)"
        stroke="#5D6639"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Pale diagonal sheen */}
      <polygon
        points="106,108 168,77 183,86 121,117"
        fill="#F1F3DF"
        opacity="0.72"
      />

      {/* Front-left face base */}
      <polygon
        points="80,102 238,178 238,300 80,224"
        fill="#DFE4C5"
        stroke="#5D6639"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Right vertical pillar */}
      <polygon
        points="214,166.5 238,178 238,300 214,288.5"
        fill="#B7C28A"
        stroke="none"
      />

      {/* Bottom sill bevel */}
      <polygon
        points="112,210 214,259 214,288.5 112,239.5"
        fill="#D0D8AC"
        stroke="none"
      />

      {/* Outer contour */}
      <polygon
        points="80,102 238,178 238,300 80,224"
        fill="none"
        stroke="#5D6639"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Interior cavity - closed/dark */}
      <polygon
        points="112,117.4 214,166.5 214,259 112,210"
        fill="#949F69"
        stroke="#5D6639"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />

      {/* CLOSED DOOR */}
      <polygon
        points="134,132 196,162 196,232 134,202"
        fill="#EAEBD9"
        stroke="#5D6639"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Vault dial */}
      <circle cx="165" cy="182" r="17" fill="#C4CE84" stroke="#575D3E" strokeWidth="1.8" />
      <circle cx="165" cy="182" r="4.4" fill="#575D3E" />

      {/* Floating miniature meme stickers */}
      <g transform="translate(274, 42) rotate(-8)" filter="url(#sticker-shadow)">
        <rect width="76" height="52" rx="8" fill="#FAF8F4" stroke="#E6E0D6" strokeWidth="0.9" />
        <rect x="6.5" y="6.5" width="63" height="29.5" rx="4.5" fill="#E6C7A8" />
        <circle cx="38" cy="18" r="7.5" fill="#F2E4D2" />
        <path d="M21 31 Q36 16 51 28" stroke="#6D5744" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <text x="38" y="45.5" textAnchor="middle" fill="#4B463F" fontSize="5.8" fontWeight="700" letterSpacing="0.2" fontFamily="Inter, sans-serif">
          MONDAY ENERGY
        </text>
      </g>
      <g transform="translate(362, 128) rotate(11)" filter="url(#sticker-shadow)">
        <rect width="68" height="46" rx="8" fill="#FAF8F4" stroke="#E6E0D6" strokeWidth="0.9" />
        <rect x="6" y="6" width="56" height="23" rx="4" fill="#CFD1B6" />
        <text x="34" y="20.5" textAnchor="middle" fill="#3B3E31" fontSize="7.8" fontWeight="700" letterSpacing="0.15" fontFamily="Inter, sans-serif">
          IT WORKS
        </text>
      </g>
    </svg>
  );

  return (
    <div className="relative w-full max-w-[300px] sm:max-w-[380px] lg:w-[440px] lg:max-w-none lg:ml-auto lg:mr-[-16px] lg:-mb-[86px] flex flex-col items-center select-none">
      {/* Just the vault image - no interaction, no animation, no text */}
      <div className="w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[440px]">
        <VaultImage />
      </div>
    </div>
  );
}