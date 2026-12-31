import { Volume2, Phone, Download, Headphones, Square } from 'lucide-react';
import {
  BOOK_COVER_URL,
  BOOK_INFO,
  BOOK_PDF_URL,
  BOOK_SERIES_URL,
  IDIOM_QUIZZES,
} from '../data/idiomsIndex';
import QrCodeBadge from './QrCodeBadge';

/**
 * Iconic Interchange Audio CD / Track Pill Button (e.g., "Track 1.02").
 */
export function AudioTrackBadge({
  track,
  label,
  playing = false,
  onClick,
}: {
  track: string;
  label?: string;
  playing?: boolean;
  onClick?: () => void;
}) {
  const inner = (
    <>
      {playing ? (
        <Square className="w-2.5 h-2.5 fill-current shrink-0" />
      ) : (
        <Headphones className="w-3 h-3 shrink-0" />
      )}
      <span className="font-mono font-bold tabular-nums">Track {track}</span>
      {label && <span className="font-sans font-semibold opacity-90 hidden sm:inline">· {label}</span>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          playing
            ? 'bg-[#071A38] text-[#ECD078] border-[#C89B2B]'
            : 'bg-[#F5F8FF] text-[#1D4ED8] border-[#93C5FD] hover:bg-[#E0ECFF]'
        }`}
        title={`Play Audio Track ${track}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] bg-[#F5F8FF] text-[#1D4ED8] border border-[#93C5FD] whitespace-nowrap shrink-0">
      {inner}
    </span>
  );
}

export function LevelPathwayStrip({ compact = false }: { compact?: boolean }) {
  const levels = [
    { code: 'A1', name: 'Intro', sub: 'Starter', current: true },
    { code: 'A2', name: 'Book 1', sub: 'Elementary' },
    { code: 'B1', name: 'Book 2', sub: 'Intermediate' },
    { code: 'B2', name: 'Upper', sub: 'Upper-Int' },
    { code: 'C1', name: 'Mastery', sub: 'Advanced' },
  ];
  return (
    <div className={`grid grid-cols-5 gap-1.5 ${compact ? 'text-[9px]' : 'text-[10.5px]'}`}>
      {levels.map((lv) => (
        <div
          key={lv.code}
          className={`rounded-md px-2 py-1.5 text-center border ${
            lv.current
              ? 'bg-[#071A38] text-white border-[#C89B2B]'
              : 'bg-white text-[#475569] border-[#CBD5E1]'
          }`}
        >
          <p className={`font-mono font-bold ${lv.current ? 'text-[#ECD078]' : 'text-[#071A38]'}`}>
            {lv.code}
          </p>
          <p className="font-semibold truncate leading-tight mt-0.5">{lv.name}</p>
          {!compact && (
            <p className={`text-[9px] truncate ${lv.current ? 'text-slate-300' : 'text-[#64748B]'}`}>
              {lv.sub}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export function InterchangeTopRibbon({
  height = 38,
  label,
  subLabel,
  className = '',
}: {
  height?: number;
  label?: string;
  subLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden select-none rounded-[4px] border border-[#071A38] ${className}`}
      style={{ height }}
    >
      <svg
        viewBox="0 0 800 56"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="knRibNavy" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#051126" />
            <stop offset="52%" stopColor="#0B224A" />
            <stop offset="100%" stopColor="#143A78" />
          </linearGradient>
          <linearGradient id="knRibGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#946D11" />
            <stop offset="50%" stopColor="#ECD078" />
            <stop offset="100%" stopColor="#C89B2B" />
          </linearGradient>
        </defs>
        <rect width="800" height="56" fill="url(#knRibNavy)" />
        <polygon points="590,0 800,0 800,56 540,56" fill="#C89B2B" fillOpacity="0.16" />
        <line x1="0" y1="53.5" x2="800" y2="53.5" stroke="url(#knRibGold)" strokeWidth="3.5" />
      </svg>
      {(label || subLabel) && (
        <div className="relative z-10 h-full px-4 sm:px-5 flex items-center justify-between gap-4">
          {label && (
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#ECD078] truncate">
              {label}
            </span>
          )}
          {subLabel && (
            <span className="text-[10px] font-mono font-semibold tracking-[0.16em] uppercase text-white whitespace-nowrap shrink-0">
              {subLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function InterchangeSectionHeader({
  number,
  label,
  title,
  tag,
  rightSlot,
}: {
  number?: number | string;
  label: string;
  title?: string;
  tag?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {number !== undefined && (
            <span className="ic-badge-num w-6 h-6 rounded-[4px] text-[11px] font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
              {number}
            </span>
          )}
          <div className="flex flex-wrap items-baseline gap-2 min-w-0">
            <span className="text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.12em] uppercase text-[#071A38]">
              {label}
            </span>
            {title && (
              <span className="text-xs sm:text-[13px] font-semibold text-[#334155] truncate">
                {title}
              </span>
            )}
            {tag && (
              <span className="text-[10px] font-mono font-semibold text-[#946D11] uppercase tracking-wider">
                · {tag}
              </span>
            )}
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      <div className="ic-section-rule rounded-full" />
    </div>
  );
}

export function InterchangeUnitHeading({
  number,
  title,
  subtitle,
  compact = false,
}: {
  number: number;
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-4">
      <span
        className={`ic-hollow-num font-bold select-none shrink-0 tabular-nums ${
          compact ? 'text-[52px]' : 'text-[66px] sm:text-[76px]'
        }`}
        aria-hidden="true"
      >
        {String(number).padStart(2, '0')}
      </span>
      <div className="min-w-0 border-l border-[#C89B2B]/55 pl-3.5">
        <p className="text-[9.5px] font-mono font-bold uppercase tracking-[0.26em] text-[#946D11]">
          Unit {String(number).padStart(2, '0')}
        </p>
        <h2
          className={`font-editorial font-bold tracking-tight text-[#071A38] leading-[1.06] ${
            compact ? 'text-2xl sm:text-[27px]' : 'text-3xl sm:text-[36px]'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs font-medium text-[#475569] mt-0.5 leading-snug">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

export function GrammarFocusBox({
  title,
  audioPlaying,
  onPlayAudio,
  children,
}: {
  title: string;
  audioPlaying?: boolean;
  onPlayAudio?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative pt-3.5">
      <div className="absolute top-0 left-4 z-10 flex items-center gap-1.5">
        <div className="ic-grammar-tab px-3.5 py-1 rounded-[4px] text-[10px] font-bold tracking-[0.1em] uppercase text-[#ECD078] flex items-center gap-2">
          <span>{title}</span>
        </div>
        {onPlayAudio && (
          <button
            type="button"
            onClick={onPlayAudio}
            title="Listen to Grammar Focus"
            className={`w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
              audioPlaying
                ? 'bg-[#071A38] text-[#ECD078] border-[#C89B2B]'
                : 'bg-white text-[#1D4ED8] border-[#1D4ED8] hover:bg-[#EFF6FF]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="ic-grammar-box rounded-lg p-4 sm:p-5 pt-6 text-[#0F172A]">
        {children}
      </div>
    </div>
  );
}

export function InterchangeTipBox({
  title,
  variant = 'cream',
  children,
}: {
  title: string;
  variant?: 'cream' | 'blue';
  children: React.ReactNode;
}) {
  const isBlue = variant === 'blue';
  return (
    <div
      className={`rounded-lg border overflow-hidden text-xs ${
        isBlue
          ? 'bg-gradient-to-b from-white to-[#F2F7FF] border-[#1D4ED8]/50 text-[#0F172A]'
          : 'bg-gradient-to-b from-white to-[#FAF8F2] border-[#C89B2B]/70 text-[#0F172A]'
      }`}
    >
      <div
        className={`px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
          isBlue
            ? 'bg-[#1D4ED8] text-white'
            : 'bg-[#071A38] text-[#ECD078]'
        }`}
      >
        {title}
      </div>
      <div className="p-3.5 space-y-1.5 leading-relaxed">{children}</div>
    </div>
  );
}

/**
 * Authentic KANARI DESIGN Student's Book Front Cover (preserving the real navy,
 * gold, and ivory Kanari identity while pairing cleanly with Interchange interiors).
 */
export function InterchangeCover({
  isAr,
  compact = false,
  onOpen,
}: {
  isAr: boolean;
  compact?: boolean;
  onOpen?: () => void;
}) {
  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between bg-[#0D2348] text-white border-2 border-[#D4A017] select-none ${
        compact ? 'rounded-xl w-full max-w-[340px] shadow-2xl' : 'min-h-[720px] p-0'
      }`}
    >
      {/* Full Authentic Kanari Design Cover Image */}
      <div className={`relative w-full overflow-hidden bg-[#FBF6EC] ${compact ? 'aspect-[3/4]' : 'flex-1 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-[#0D2348] via-[#133163] to-[#0D2348]'}`}>
        <img
          src={BOOK_COVER_URL}
          alt="Kanari Design — English Idioms Part 2 Cover"
          className={
            compact
              ? 'w-full h-full object-cover object-top block'
              : 'max-h-[600px] w-auto rounded-lg shadow-2xl border border-[#D4A017]/60 block'
          }
          referrerPolicy="no-referrer"
        />
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0D2348]/90 text-[#F0C75E] border border-[#D4A017] text-[10px] font-mono font-extrabold tracking-wider shadow">
          B1–B2 · BOOK 2
        </span>
      </div>

      {/* Clean Navy & Gold Bottom Ribbon */}
      <div
        className={`relative z-10 bg-gradient-to-r from-[#0A1C3A] via-[#102952] to-[#0A1C3A] border-t-2 border-[#D4A017] flex items-center justify-between gap-3 ${
          compact ? 'px-4 py-2.5' : 'px-7 py-4'
        }`}
      >
        <div className="min-w-0">
          <p className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-[#F0C75E] tracking-wider uppercase truncate`}>
            {BOOK_INFO.brand} · {BOOK_INFO.author}
          </p>
          <p className={`${compact ? 'text-[9px]' : 'text-[11px]'} text-slate-200 truncate`}>
            {isAr
              ? 'الداخل بنظام Interchange كامل مع الصوت والمستويات'
              : 'Interchange-Style Units · Audio Tracks · QR · AI Tutor'}
          </p>
        </div>
        {onOpen && !compact && (
          <button
            type="button"
            onClick={onOpen}
            className="px-4 py-2 text-xs font-extrabold text-[#0D2348] bg-[#F0C75E] hover:bg-[#F7DC8E] rounded-lg shadow cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            {isAr ? 'افتح الكتاب ←' : 'Open Book →'}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Authentic KANARI DESIGN Back Cover featuring the real Kanari English Collection
 * artwork alongside the Interchange-style CEFR Level Guide table, phone, and QR code.
 */
export function InterchangeBackCover({
  isAr,
  onOpenOriginalPdf,
}: {
  isAr: boolean;
  onOpenOriginalPdf: (page: number) => void;
}) {
  const cefrRows = [
    { cefr: 'A1', name: 'Kanari Starter / Intro', level: 'Beginner' },
    { cefr: 'A2', name: 'English Idioms — Part 1', level: 'Elementary' },
    { cefr: 'B1', name: 'English Idioms — Part 2 (Units 1–3)', level: 'Intermediate', current: true },
    { cefr: 'B2', name: 'English Idioms — Part 2 (Units 4–5)', level: 'Upper-Int', current: true },
    { cefr: 'C1', name: 'Mastering Idioms & Phrasal Verbs', level: 'Advanced' },
  ];

  return (
    <div className="min-h-[720px] flex flex-col justify-between bg-[#0D2348] text-white p-5 sm:p-7 border-2 border-[#D4A017] relative overflow-hidden">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#D4A017]/50 pb-3">
          <span className="text-lg font-extrabold tracking-tight text-[#F0C75E]">
            {BOOK_INFO.brand}
          </span>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-200">
            English Collection · B1–B2
          </span>
        </div>

        {/* Authentic Kanari Series Visual */}
        <div className="rounded-xl overflow-hidden border border-[#D4A017]/60 bg-[#FBF6EC] max-h-[300px] flex items-center justify-center">
          <img
            src={BOOK_SERIES_URL}
            alt="Kanari English Collection Back Cover"
            className="w-full h-full max-h-[300px] object-cover object-top block"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* CEFR Level Guide Table matching Interchange Back Cover */}
        <div className="bg-white text-[#1F2937] rounded-xl overflow-hidden shadow-md border border-[#D4A017]/40">
          <div className="bg-[#D97A1B] text-white px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-between">
            <span>CEFR Level Guide</span>
            <span>Book Levels &amp; Audio</span>
          </div>
          <div className="divide-y divide-slate-200 text-[11px]">
            {cefrRows.map((row) => (
              <div
                key={row.cefr}
                className={`px-3.5 py-1.5 grid grid-cols-12 items-center gap-2 ${
                  row.current ? 'bg-[#FFF4D6] font-bold text-[#7A3F05]' : ''
                }`}
              >
                <span className="col-span-2 font-mono font-extrabold text-[#B45E09]">{row.cefr}</span>
                <span className="col-span-6 truncate">{row.name}</span>
                <span className="col-span-4 text-end text-[10px] text-slate-600">{row.level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Contact + QR + PDF */}
      <div className="mt-5 pt-4 border-t border-[#D4A017]/50 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 text-xs">
          <p className="font-bold text-[#F0C75E]">{BOOK_INFO.brand} · {BOOK_INFO.author}</p>
          <p className="inline-flex items-center gap-1.5 font-mono text-slate-100">
            <Phone className="w-3.5 h-3.5 text-[#F0C75E]" />
            {BOOK_INFO.phone}
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenOriginalPdf(1)}
              className="text-[11px] font-semibold text-white underline underline-offset-2 cursor-pointer"
            >
              {isAr ? 'عرض مسح الكتاب الأصلي' : 'View Original Scanned PDF'}
            </button>
            <a
              href={BOOK_PDF_URL}
              download="Kanari-English-Idioms-Part-2.pdf"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F0C75E] underline underline-offset-2"
            >
              <Download className="w-3 h-3" />
              Download PDF
            </a>
          </div>
        </div>
        <div className="bg-white p-1.5 rounded-lg shadow border border-[#D4A017]">
          <QrCodeBadge slug={IDIOM_QUIZZES[0].qrSlug} label="Kanari Book 2" size={78} />
        </div>
      </div>
    </div>
  );
}
