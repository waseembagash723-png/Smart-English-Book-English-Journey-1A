import type { ReactNode } from 'react';

/**
 * Architectural sweeping Sapphire Midnight & Champagne Gold corner geometry
 * for editorial title and contents pages.
 */
export function KanariCornerSwooshes() {
  return (
    <>
      <svg
        viewBox="0 0 360 190"
        className="pointer-events-none absolute top-0 left-0 w-48 sm:w-64 h-auto block z-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="knGoldTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#946D11" />
            <stop offset="40%" stopColor="#ECD078" />
            <stop offset="75%" stopColor="#C89B2B" />
            <stop offset="100%" stopColor="#8A6410" />
          </linearGradient>
          <linearGradient id="knNavyTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#051126" />
            <stop offset="55%" stopColor="#0C244E" />
            <stop offset="100%" stopColor="#071A38" />
          </linearGradient>
        </defs>
        <path d="M0,0 L265,0 C172,26 74,66 0,148 Z" fill="url(#knGoldTop)" opacity="0.92" />
        <path d="M0,0 L238,0 C148,22 60,58 0,130 Z" fill="url(#knNavyTop)" />
        <path d="M0,138 C70,66 158,28 272,0 L282,0 C166,32 76,72 0,150 Z" fill="url(#knGoldTop)" opacity="0.65" />
      </svg>

      <svg
        viewBox="0 0 360 190"
        className="pointer-events-none absolute bottom-0 right-0 w-48 sm:w-64 h-auto block z-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="knGoldBot" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#946D11" />
            <stop offset="42%" stopColor="#ECD078" />
            <stop offset="78%" stopColor="#C89B2B" />
            <stop offset="100%" stopColor="#8A6410" />
          </linearGradient>
          <linearGradient id="knNavyBot" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#051126" />
            <stop offset="55%" stopColor="#0C244E" />
            <stop offset="100%" stopColor="#071A38" />
          </linearGradient>
        </defs>
        <path d="M360,190 L95,190 C188,164 286,124 360,42 Z" fill="url(#knGoldBot)" opacity="0.92" />
        <path d="M360,190 L122,190 C212,168 300,132 360,60 Z" fill="url(#knNavyBot)" />
        <path d="M360,52 C290,124 202,162 88,190 L78,190 C194,158 284,118 360,40 Z" fill="url(#knGoldBot)" opacity="0.65" />
      </svg>
    </>
  );
}

/**
 * Refined double-hairline editorial frame with crisp architectural corner L-ticks.
 */
export function KanariGoldFrame({ dark = false }: { dark?: boolean }) {
  const outer = dark ? 'border-[#C89B2B]/55' : 'border-[#071A38]/15';
  const inner = dark ? 'border-[#ECD078]/30' : 'border-[#C89B2B]/45';
  const tick = dark ? 'border-[#ECD078]' : 'border-[#C89B2B]';
  return (
    <div className={`pointer-events-none absolute inset-3.5 sm:inset-5 border ${outer} rounded-[4px] z-0`}>
      <div className={`absolute inset-[5px] border ${inner} rounded-[2px]`} />
      <span className={`absolute -top-[1px] -left-[1px] w-4 h-4 border-t-2 border-l-2 ${tick}`} />
      <span className={`absolute -top-[1px] -right-[1px] w-4 h-4 border-t-2 border-r-2 ${tick}`} />
      <span className={`absolute -bottom-[1px] -left-[1px] w-4 h-4 border-b-2 border-l-2 ${tick}`} />
      <span className={`absolute -bottom-[1px] -right-[1px] w-4 h-4 border-b-2 border-r-2 ${tick}`} />
    </div>
  );
}

/**
 * Signature gilded stylized canary crest + refined "KANARI / DESIGN" wordmark.
 */
export function KanariCrestLogo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <div className="flex flex-col items-center select-none">
      <svg
        viewBox="0 0 120 74"
        className={compact ? 'w-12 h-8' : 'w-18 h-11'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="knCrestGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#946D11" />
            <stop offset="40%" stopColor="#F3DC8F" />
            <stop offset="72%" stopColor="#C89B2B" />
            <stop offset="100%" stopColor="#855E0E" />
          </linearGradient>
        </defs>
        <path
          d="M57,10 C64,4 76,6 79,14 C82,19 88,18 92,20 C87,23 82,25 81,31 C80,44 70,56 54,59 C40,61 28,56 22,49 C30,49 38,44 43,36 C36,36 28,31 24,23 C33,24 41,22 47,16 C42,14 38,9 39,4 C45,6 51,9 57,10 Z"
          fill="url(#knCrestGold)"
        />
        <path
          d="M46,48 C56,45 65,37 69,27 C64,34 55,40 44,42 Z"
          fill="#FFFFFF"
          opacity={light ? '0.45' : '0.68'}
        />
        <circle cx="72" cy="17" r="2.2" fill={light ? '#FBF0C1' : '#071A38'} />
        <path
          d="M16,56 C28,68 92,68 104,56"
          fill="none"
          stroke="url(#knCrestGold)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <p
        className={`font-editorial font-bold tracking-[0.22em] leading-none mt-0.5 ${
          light ? 'text-[#ECD078]' : 'text-[#071A38]'
        } ${compact ? 'text-xs' : 'text-base'}`}
      >
        KANARI
      </p>
      <div className="flex items-center gap-2 mt-1">
        <span className="w-5 h-[1px] bg-[#C89B2B]" />
        <span
          className={`text-[8.5px] font-bold tracking-[0.32em] uppercase ${
            light ? 'text-slate-300' : 'text-[#64748B]'
          }`}
        >
          DESIGN
        </span>
        <span className="w-5 h-[1px] bg-[#C89B2B]" />
      </div>
    </div>
  );
}

/**
 * Refined architectural Sapphire Midnight title plaque with delicate champagne-gold bevel.
 */
export function KanariNavyPlaque({
  children,
  className = '',
  size = 'lg',
}: {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const pad =
    size === 'sm' ? 'px-5 py-2' : size === 'md' ? 'px-7 py-3' : 'px-8 py-5 sm:py-6';
  return (
    <div
      className={`relative inline-block rounded-lg border-[1.5px] border-[#C89B2B] shadow-[0_14px_30px_-14px_rgba(7,26,56,0.55)] ${className}`}
      style={{
        background: 'linear-gradient(160deg, #0E2B5C 0%, #071A38 58%, #051126 100%)',
      }}
    >
      <div className="absolute inset-[4px] rounded-[5px] border border-[#ECD078]/38 pointer-events-none" />
      <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#ECD078] border border-[#8A6410]" />
      <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#ECD078] border border-[#8A6410]" />
      <div className={`relative z-10 ${pad} text-center`}>{children}</div>
    </div>
  );
}

/**
 * Crisp beveled Sapphire + Champagne Gold index badge for Contents & Lists.
 */
export function KanariHexBadge({ value }: { value: string | number }) {
  return (
    <div
      className="relative w-10 h-9 rounded-md flex items-center justify-center shrink-0 shadow-xs border-[1.5px] border-[#C89B2B]"
      style={{
        background: 'linear-gradient(160deg, #0F2D5E 0%, #071A38 100%)',
      }}
    >
      <span className="font-mono font-bold text-[11px] text-[#F3DC8F] tabular-nums">
        {value}
      </span>
    </div>
  );
}

/**
 * Refined editorial chapter ribbon with clean sapphire accent bar and subtitle.
 */
export function KanariSwallowtailRibbon({
  title,
  subTitle,
}: {
  title: string;
  subTitle?: string;
}) {
  return (
    <div className="relative flex items-center justify-center my-1">
      <div className="inline-flex items-center justify-center gap-2.5 px-6 py-1.5 bg-[#071A38] border border-[#C89B2B] text-white rounded-md shadow-xs">
        <span className="w-1.5 h-1.5 rotate-45 bg-[#ECD078] shrink-0" aria-hidden="true" />
        <span className="font-editorial font-semibold text-sm tracking-wide text-white">
          {title}
        </span>
        {subTitle && (
          <span className="text-xs font-semibold text-[#ECD078]" dir="rtl">
            · {subTitle}
          </span>
        )}
        <span className="w-1.5 h-1.5 rotate-45 bg-[#ECD078] shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
}

/**
 * Museum-grade refined 4-color editorial card palette:
 * Cobalt Indigo, Emerald Pine, Royal Plum, Burgundy Rose.
 */
export const KANARI_CARD_THEMES = [
  {
    header: 'bg-[#1D4ED8] text-white',
    border: 'border-[#1D4ED8]/75',
    softBg: 'bg-[#F5F8FF]',
    accentText: 'text-[#1D4ED8]',
    meaningText: 'text-[#1E3A8A]',
  },
  {
    header: 'bg-[#0F766E] text-white',
    border: 'border-[#0F766E]/75',
    softBg: 'bg-[#F2FBF9]',
    accentText: 'text-[#0F766E]',
    meaningText: 'text-[#134E4A]',
  },
  {
    header: 'bg-[#6D28D9] text-white',
    border: 'border-[#6D28D9]/75',
    softBg: 'bg-[#F7F4FF]',
    accentText: 'text-[#6D28D9]',
    meaningText: 'text-[#4C1D95]',
  },
  {
    header: 'bg-[#9F1239] text-white',
    border: 'border-[#9F1239]/75',
    softBg: 'bg-[#FFF5F7]',
    accentText: 'text-[#9F1239]',
    meaningText: 'text-[#881337]',
  },
] as const;
