'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Meme } from '@/types/meme';

interface InteractiveVaultProps {
  memes: Meme[];
  onOpenMeme: (meme: Meme) => void;
}

/** Synthesizes tactile metallic vault clunks and unlock chime via Web Audio API. */
function playVaultSound(step: 1 | 2 | 3 | 'close') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const makeThud = (freqStart: number, freqEnd: number, duration: number, gainPeak: number, delay = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = step === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + delay + duration);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    const makeClick = (freq: number, delay: number, gainPeak = 0.09) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + delay + 0.045);
      gain.gain.setValueAtTime(gainPeak, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.06);
    };

    if (step === 1) {
      makeThud(170, 58, 0.14, 0.18);
      makeClick(680, 0.01, 0.05);
    } else if (step === 2) {
      makeThud(200, 52, 0.18, 0.22);
      makeClick(840, 0.01, 0.07);
      makeClick(1020, 0.07, 0.06);
    } else if (step === 3) {
      // Unlock ratchet + low heavy door swing + pleasant confirmation chime
      makeClick(720, 0.0, 0.06);
      makeClick(960, 0.06, 0.06);
      makeClick(1280, 0.12, 0.06);
      makeThud(140, 38, 0.34, 0.26, 0.14);
      // Soft two-note brass/chime chord
      makeThud(523.25, 523.25, 0.42, 0.09, 0.19);
      makeThud(659.25, 659.25, 0.48, 0.08, 0.27);
    } else {
      makeThud(145, 55, 0.18, 0.16);
      makeClick(440, 0.02, 0.04);
    }

    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // Audio unavailable or blocked
  }
}

export function InteractiveVault({ memes, onOpenMeme }: InteractiveVaultProps) {
  const reducedMotion = useReducedMotion();
  const [clicks, setClicks] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [shakeClass, setShakeClass] = useState('');
  const [dialAngle, setDialAngle] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Show the week's 3 best memes inside the vault (top liked, breaking ties with curated vault picks)
  const featured = [...memes]
    .sort((a, b) => {
      if (b.likesCount !== a.likesCount) return b.likesCount - a.likesCount;
      if (Boolean(b.isVaultPick) !== Boolean(a.isVaultPick)) {
        return b.isVaultPick ? 1 : -1;
      }
      return 0;
    })
    .slice(0, 3);
  const activeMeme = featured[activeIndex % Math.max(featured.length, 1)];

  useEffect(() => {
    if (!isOpen || isHovered || reducedMotion || featured.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [isOpen, isHovered, reducedMotion, featured.length]);

  const triggerShake = (cls: string) => {
    setShakeClass('');
    requestAnimationFrame(() => {
      setShakeClass(cls);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setShakeClass(''), 480);
    });
  };

  const handleVaultClick = useCallback(() => {
    if (isOpen) {
      setIsOpen(false);
      setClicks(0);
      setDialAngle(0);
      setActiveIndex(0);
      playVaultSound('close');
      triggerShake('vault-shake-1');
      return;
    }

    const next = clicks + 1;
    setDialAngle((prev) => prev + 110);

    if (next === 1) {
      setClicks(1);
      playVaultSound(1);
      if (!reducedMotion) triggerShake('vault-shake-1');
    } else if (next === 2) {
      setClicks(2);
      playVaultSound(2);
      if (!reducedMotion) triggerShake('vault-shake-2');
    } else {
      setClicks(3);
      playVaultSound(3);
      if (!reducedMotion) triggerShake('vault-shake-2');
      setTimeout(() => setIsOpen(true), reducedMotion ? 0 : 180);
    }
  }, [clicks, isOpen, reducedMotion]);

  const hintText = isOpen
    ? 'Vault unlocked · Click vault to close'
    : clicks === 0
      ? 'Click the vault 3 times to unlock'
      : clicks === 1
        ? 'Twice more…'
        : 'One more click!';

  return (
    <div className="relative w-full max-w-[420px] lg:w-[440px] lg:max-w-none lg:ml-auto lg:mr-[-16px] lg:-mb-[86px] flex flex-col items-center select-none">
      {/* 1-by-1 animated meme showcase emerging from the vault */}
      <AnimatePresence>
        {isOpen && activeMeme && (
          <motion.div
            key="opened-showcase"
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="absolute -top-[16px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-[10px]"
          >
            <div className="relative flex items-end justify-center min-h-[190px] sm:min-h-[210px]">
              <AnimatePresence mode="wait">
                <motion.button
                  key={activeMeme.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMeme(activeMeme);
                  }}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 68, scale: 0.76, rotate: activeIndex % 2 === 0 ? -5 : 5 }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotate: activeIndex % 2 === 0 ? -1.5 : 1.5,
                  }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, y: -32, scale: 0.94, rotate: activeIndex % 2 === 0 ? 3 : -3 }
                  }
                  whileHover={reducedMotion ? undefined : { scale: 1.03, y: -4, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 22,
                    mass: 0.85,
                  }}
                  className="rounded-[14px] overflow-hidden p-0 cursor-pointer flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '3px solid var(--color-surface)',
                    boxShadow: '0 20px 38px -12px rgba(20, 20, 16, 0.32)',
                  }}
                  aria-label={`Open meme: ${activeMeme.title}`}
                >
                  <img
                    src={activeMeme.imageUrl}
                    alt={activeMeme.altText}
                    width={activeMeme.width}
                    height={activeMeme.height}
                    className="block w-auto h-auto max-w-[230px] max-h-[210px] rounded-[11px]"
                  />
                </motion.button>
              </AnimatePresence>
            </div>

            {/* Minimal pagination dots to browse cards 1 by 1 */}
            {featured.length > 1 && (
              <div
                className="flex items-center gap-[6px] px-[10px] py-[5px] rounded-full"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  boxShadow: '0 6px 16px -6px rgba(20, 20, 16, 0.22)',
                }}
              >
                {featured.map((meme, i) => {
                  const isActive = i === activeIndex % featured.length;
                  return (
                    <button
                      key={meme.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex(i);
                      }}
                      aria-label={`Show card ${i + 1}: ${meme.title}`}
                      aria-pressed={isActive}
                      className="p-0 border-0 rounded-full cursor-pointer transition-all"
                      style={{
                        width: isActive ? '18px' : '6px',
                        height: '6px',
                        backgroundColor: isActive ? 'var(--color-ink)' : 'var(--color-muted)',
                        opacity: isActive ? 1 : 0.38,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Isometric Sage Vault Button */}
      <button
        type="button"
        onClick={handleVaultClick}
        aria-label={isOpen ? 'Close the meme vault' : `Tap the vault to unlock (${clicks}/3)`}
        className={`relative w-full max-w-[440px] p-0 border-0 bg-transparent cursor-pointer overflow-visible ${shakeClass}`}
        style={{ marginTop: isOpen ? '206px' : '0px', transition: 'margin-top 420ms var(--ease-out)' }}
      >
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
            <linearGradient id="vault-interior-glow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26281A" />
              <stop offset="60%" stopColor="#3B3E28" />
              <stop offset="100%" stopColor="#6D663E" />
            </linearGradient>
            <filter id="sticker-shadow" x="-25%" y="-25%" width="150%" height="160%">
              <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#1C1C18" floodOpacity="0.09" />
            </filter>
          </defs>

          {/* Soft ground shadows peeking cleanly underneath */}
          <ellipse cx="148" cy="240" rx="76" ry="18" fill="rgba(72, 66, 52, 0.11)" />
          <ellipse cx="292" cy="242" rx="68" ry="16" fill="rgba(72, 66, 52, 0.08)" />

          {/* Right side face (matte olive, no vertical highlight strip) */}
          <polygon
            points="238,178 378,106 378,226 238,300"
            fill="#8C955D"
            stroke="#5D6639"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Top face with subtle sage-to-olive gradient matching reference */}
          <polygon
            points="80,102 214,34 378,106 238,178"
            fill="url(#vault-top-grad)"
            stroke="#5D6639"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Subtle pale diagonal sheen stripe near top-left edge */}
          <polygon
            points="106,108 168,77 183,86 121,117"
            fill="#F1F3DF"
            opacity="0.72"
          />

          {/* Front-left face base: pale cream-sage bottom sill + left pillar */}
          <polygon
            points="80,102 238,178 238,300 80,224"
            fill="#DFE4C5"
            stroke="#5D6639"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Right vertical pillar between recess and front-center corner */}
          <polygon
            points="214,166.5 238,178 238,300 214,288.5"
            fill="#B7C28A"
            stroke="none"
          />

          {/* Bottom sill bevel beneath recess */}
          <polygon
            points="112,210 214,259 214,288.5 112,239.5"
            fill="#D0D8AC"
            stroke="none"
          />

          {/* Outer contour of the front-left face kept crisp */}
          <polygon
            points="80,102 238,178 238,300 80,224"
            fill="none"
            stroke="#5D6639"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Interior cavity / closed recess */}
          <polygon
            points="112,117.4 214,166.5 214,259 112,210"
            fill={isOpen ? 'url(#vault-interior-glow)' : '#949F69'}
            stroke="#5D6639"
            strokeWidth="1.15"
            strokeLinejoin="round"
            style={{ transition: 'fill 300ms ease' }}
          />

          {/* 3D Isometric interior walls & shelf when unlocked */}
          {isOpen && (
            <g>
              {/* Deep inner right wall */}
              <polygon
                points="192,156 214,166.5 214,259 192,248"
                fill="#4E5136"
              />
              {/* Warm golden interior floor */}
              <polygon
                points="112,210 148,192 214,224 214,259"
                fill="#807747"
                opacity="0.72"
              />
              {/* Subtle warm glow ray spilling out */}
              <polygon
                points="126,158 202,195 202,240 126,204"
                fill="#F3E5AB"
                opacity="0.18"
              />
              {/* Inner shelf line */}
              <line
                x1="126"
                y1="184"
                x2="210"
                y2="225"
                stroke="#C5BD8A"
                strokeWidth="1.4"
                opacity="0.65"
              />
            </g>
          )}

          {/* CLOSED DOOR (matches reference pixel-for-pixel) */}
          <g
            style={{
              opacity: isOpen ? 0 : 1,
              transition: 'opacity 180ms ease',
              pointerEvents: isOpen ? 'none' : 'auto',
            }}
          >
            {/* Clean flat cream door panel aligned flush inside olive recess */}
            <polygon
              points="134,132 196,162 196,232 134,202"
              fill="#EAEBD9"
              stroke="#5D6639"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Minimal clean rotating vault dial */}
            <g
              style={{
                transformOrigin: '165px 182px',
                transform: `rotate(${dialAngle}deg)`,
                transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <circle
                cx="165"
                cy="182"
                r="17"
                fill="#C4CE84"
                stroke="#575D3E"
                strokeWidth="1.8"
              />
              <circle cx="165" cy="182" r="4.4" fill="#575D3E" />
            </g>
          </g>

          {/* OPEN 3D HINGED DOOR (properly attached to left frame with real slab thickness & hinges) */}
          <g
            style={{
              transformOrigin: '112px 164px',
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? 'scaleX(1)' : 'scaleX(0.2)',
              transition: 'opacity 260ms ease, transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              pointerEvents: isOpen ? 'auto' : 'none',
            }}
          >
            {/* Thick door edge slab (gives real 3D weight) */}
            <polygon
              points="44,148 53,152 53,245 44,241"
              fill="#7A844E"
              stroke="#5D6639"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Main swung-open olive door body hinged flush at x=112 */}
            <polygon
              points="53,152 112,117.4 112,210 53,245"
              fill="#9AA56E"
              stroke="#5D6639"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Outer cream panel on the swung-open door */}
            <polygon
              points="64,158 101,136 101,203 64,225"
              fill="#EAEBD9"
              stroke="#5D6639"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Perspective-correct elliptical dial */}
            <g transform="translate(82.5, 180) skewY(-30)">
              <ellipse cx="0" cy="0" rx="11.5" ry="13.5" fill="#C4CE84" stroke="#575D3E" strokeWidth="1.6" />
              <ellipse cx="0" cy="0" rx="3" ry="3.5" fill="#575D3E" />
            </g>
            {/* Two solid hinge barrels connecting door tightly to frame */}
            <rect x="108.5" y="132" width="6.5" height="14" rx="2.5" fill="#5D6639" />
            <rect x="108.5" y="182" width="6.5" height="14" rx="2.5" fill="#5D6639" />
          </g>

          {/* Floating miniature meme stickers matching reference */}
          {!isOpen && (
            <>
              <g transform="translate(274, 42) rotate(-8)" filter="url(#sticker-shadow)">
                <rect width="76" height="52" rx="8" fill="#FAF8F4" stroke="#E6E0D6" strokeWidth="0.9" />
                <rect x="6.5" y="6.5" width="63" height="29.5" rx="4.5" fill="#E6C7A8" />
                {/* Pale cream circular head */}
                <circle cx="38" cy="18" r="7.5" fill="#F2E4D2" />
                {/* Darker brown frown curve */}
                <path
                  d="M21 31 Q36 16 51 28"
                  stroke="#6D5744"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <text
                  x="38"
                  y="45.5"
                  textAnchor="middle"
                  fill="#4B463F"
                  fontSize="5.8"
                  fontWeight="700"
                  letterSpacing="0.2"
                  fontFamily="Inter, sans-serif"
                >
                  MONDAY ENERGY
                </text>
              </g>
              <g transform="translate(362, 128) rotate(11)" filter="url(#sticker-shadow)">
                <rect width="68" height="46" rx="8" fill="#FAF8F4" stroke="#E6E0D6" strokeWidth="0.9" />
                <rect x="6" y="6" width="56" height="23" rx="4" fill="#CFD1B6" />
                <text
                  x="34"
                  y="20.5"
                  textAnchor="middle"
                  fill="#3B3E31"
                  fontSize="7.8"
                  fontWeight="700"
                  letterSpacing="0.15"
                  fontFamily="Inter, sans-serif"
                >
                  IT WORKS
                </text>
              </g>
            </>
          )}
        </svg>
      </button>

      <span
        aria-live="polite"
        className="mt-[10px] text-[0.75rem] font-medium"
        style={{ color: 'var(--color-muted)' }}
      >
        {hintText}
      </span>
    </div>
  );
}
