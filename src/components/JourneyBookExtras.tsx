import {
  BookOpen,
  Check,
  Headphones,
  MessageCircle,
  Mic,
  PenLine,
  Phone,
  QrCode,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { JourneyBook, JourneyUnit } from '../types';
import { BOOK_INFO, BOOK_SERIES_URL } from '../data/idiomsMeta';
import { InterchangeSectionHeader, InterchangeTopRibbon } from './InterchangeUI';
import {
  KANARI_CARD_THEMES,
  KanariCornerSwooshes,
  KanariCrestLogo,
  KanariGoldFrame,
  KanariHexBadge,
  KanariNavyPlaque,
  KanariSwallowtailRibbon,
} from './KanariOrnaments';
import { ScanToListenQr } from './QrCodeBadge';
import { getUnitAudioAsset } from '../data/journey1AAudioRegistry';

/* -------------------------------------------------------------------------- */
/*  1. LUXURY SAPPHIRE & CHAMPAGNE GOLD FRONT COVER (Hardcover Edition)       */
/* -------------------------------------------------------------------------- */
export function KanariFrontCoverPage({
  book,
  totalPages,
  heightClass,
  forPrint,
}: {
  book: JourneyBook;
  totalPages: number;
  heightClass: string;
  forPrint: boolean;
}) {
  return (
    <div
      className={`${heightClass} kn-cover-sapphire relative overflow-hidden flex flex-col justify-between text-white select-none`}
    >
      {/* Subtle architectural concentric gold meridian geometry */}
      <svg
        viewBox="0 0 680 860"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        aria-hidden="true"
      >
        <circle cx="340" cy="360" r="290" fill="none" stroke="#C89B2B" strokeWidth="0.8" opacity="0.16" />
        <circle cx="340" cy="360" r="230" fill="none" stroke="#ECD078" strokeWidth="0.6" opacity="0.12" />
        <circle cx="340" cy="360" r="170" fill="none" stroke="#C89B2B" strokeWidth="0.6" opacity="0.12" />
        <line x1="0" y1="680" x2="680" y2="540" stroke="#C89B2B" strokeWidth="0.9" opacity="0.18" />
        <line x1="0" y1="706" x2="680" y2="566" stroke="#ECD078" strokeWidth="0.5" opacity="0.1" />
        <path
          d="M0,0 L210,0 C128,36 62,88 0,180 Z"
          fill="#C89B2B"
          opacity="0.1"
        />
        <path
          d="M680,860 L470,860 C552,824 618,772 680,680 Z"
          fill="#C89B2B"
          opacity="0.12"
        />
      </svg>

      <KanariGoldFrame dark />

      {/* Top Centered Kanari Crest */}
      <div className={`relative z-10 flex flex-col items-center ${forPrint ? 'pt-11' : 'pt-14'}`}>
        <KanariCrestLogo light />
        <p className="mt-3 text-[9.5px] font-mono font-semibold tracking-[0.34em] uppercase text-[#ECD078]/85">
          International Edition · Standalone Course
        </p>
      </div>

      {/* Center Editorial Masthead */}
      <div className={`relative z-10 flex-1 flex flex-col items-center justify-center text-center px-8 ${forPrint ? 'py-3 space-y-5' : 'py-6 space-y-6'}`}>
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-3">
            <span className="w-10 h-[1px] bg-gradient-to-r from-transparent to-[#ECD078]" />
            <span className="text-[11px] font-semibold tracking-[0.34em] uppercase text-slate-200">
              Student’s Book
            </span>
            <span className="w-10 h-[1px] bg-gradient-to-l from-transparent to-[#ECD078]" />
          </div>

          <h1 className="font-editorial text-5xl sm:text-[64px] font-extrabold tracking-tight text-white leading-[1.02]">
            English
            <span className="block kn-gold-text font-extrabold mt-0.5">
              Journey
            </span>
          </h1>
        </div>

        {/* Minimalist Champagne Gold Level Seal */}
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-md border border-[#C89B2B] bg-white/[0.06] backdrop-blur-xs">
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-[#ECD078]">
            BOOK {book.code}
          </span>
          <span className="w-[1px] h-4 bg-[#C89B2B]/60" />
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-white">
            CEFR {book.cefr}
          </span>
        </div>

        <div className="space-y-1.5 max-w-md">
          <p className="font-editorial text-xl sm:text-2xl font-bold text-slate-100 leading-snug">
            A Complete Beginner’s Course
          </p>
          <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300">
            Natural American English for Real-Life Communication
          </p>
          <p className="text-sm font-bold text-[#ECD078] pt-1.5" dir="rtl">
            {book.titleAr} — مستوى المبتدئين ({book.cefr})
          </p>
        </div>

        {/* Sleek Minimalist Gold Foil Emblem Illustration */}
        <svg
          viewBox="0 0 240 82"
          className={forPrint ? 'w-52 h-18' : 'w-60 h-20'}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="covFoil" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#946D11" />
              <stop offset="50%" stopColor="#F3DC8F" />
              <stop offset="100%" stopColor="#946D11" />
            </linearGradient>
          </defs>
          {/* Open book minimalist architectural lines */}
          <path
            d="M120,62 C92,50 62,50 32,58 L32,18 C62,10 92,10 120,22 C148,10 178,10 208,18 L208,58 C178,50 148,50 120,62 Z"
            fill="rgba(255,255,255,0.04)"
            stroke="url(#covFoil)"
            strokeWidth="1.8"
          />
          <line x1="120" y1="22" x2="120" y2="62" stroke="url(#covFoil)" strokeWidth="1.6" />
          <line x1="48" y1="28" x2="104" y2="24" stroke="#ECD078" strokeWidth="0.9" opacity="0.55" />
          <line x1="48" y1="36" x2="104" y2="32" stroke="#ECD078" strokeWidth="0.9" opacity="0.45" />
          <line x1="48" y1="44" x2="104" y2="40" stroke="#ECD078" strokeWidth="0.9" opacity="0.35" />
          <line x1="136" y1="24" x2="192" y2="28" stroke="#ECD078" strokeWidth="0.9" opacity="0.55" />
          <line x1="136" y1="32" x2="192" y2="36" stroke="#ECD078" strokeWidth="0.9" opacity="0.45" />
          <line x1="136" y1="40" x2="192" y2="44" stroke="#ECD078" strokeWidth="0.9" opacity="0.35" />
          <line x1="20" y1="70" x2="220" y2="70" stroke="url(#covFoil)" strokeWidth="0.8" opacity="0.6" />
        </svg>

        <p className="text-[11px] font-medium text-slate-300 tracking-wide">
          {book.units.length} Complete Units · 72 Audio QRs · 6 Progress Checks · Grammar Plus · {totalPages} A4 Pages
        </p>
      </div>

      {/* Bottom Author Signature Footer */}
      <div className={`relative z-10 flex flex-col items-center px-8 ${forPrint ? 'pb-10 space-y-2.5' : 'pb-12 space-y-3'}`}>
        <div className="flex items-center gap-3 w-full max-w-sm">
          <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-[#C89B2B]/80" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#ECD078]" />
          <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-[#C89B2B]/80" />
        </div>
        <p className="font-editorial text-base sm:text-lg font-semibold text-white tracking-wide">
          By {BOOK_INFO.author}{' '}
          <span className="text-[#ECD078] font-normal text-sm" dir="rtl">
            ({BOOK_INFO.authorAr})
          </span>
        </p>
        <p className="text-[10px] font-mono tracking-[0.14em] text-slate-400">
          © {new Date().getFullYear()} {BOOK_INFO.brand.toUpperCase()} · {BOOK_INFO.phone}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. EDITORIAL PEARL-WHITE TITLE / WELCOME PAGE                             */
/* -------------------------------------------------------------------------- */
export function KanariTitlePage({
  book,
  totalPages,
  heightClass,
  forPrint,
  onOpenAudioPlayer,
  renderFooter,
}: {
  book: JourneyBook;
  totalPages: number;
  heightClass: string;
  forPrint: boolean;
  onOpenAudioPlayer?: (slug: string) => void;
  renderFooter: () => React.ReactNode;
}) {
  const highlights = [
    `${book.units.length} complete, practical beginner units`,
    '72 unique high-contrast QR audio codes',
    'Clear English explanations & Arabic translations',
    'Progress Checks, Class Activities & Grammar Plus',
  ];

  return (
    <div className={`${heightClass} kn-parchment relative overflow-hidden flex flex-col justify-between p-7 sm:p-9`}>
      <KanariCornerSwooshes />
      <KanariGoldFrame />

      {/* Top Row: Kanari Crest + Top-Right Crisp B&W QR */}
      <div className="relative z-10 flex items-start justify-between pt-3 px-2">
        <div className="w-20" />
        <KanariCrestLogo compact />
        <div className="bg-white p-1 rounded border border-[#CBD5E1] shadow-xs">
          <ScanToListenQr
            slug={getUnitAudioAsset(1, 'CONVERSATION').slug}
            trackLabel="Track 01.01"
            size={62}
            printSize={forPrint}
            onOpen={onOpenAudioPlayer}
          />
        </div>
      </div>

      {/* Main Centered Editorial Welcome */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center space-y-4 px-3 py-4">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#946D11]">
          Official Student’s Coursebook
        </p>
        <p className="font-editorial text-2xl sm:text-[28px] font-bold text-[#071A38]">
          Welcome to
        </p>

        <KanariNavyPlaque size="md">
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold kn-gold-text leading-tight">
            {book.title}
          </h2>
        </KanariNavyPlaque>

        <p className="text-sm font-medium text-[#334155] max-w-md leading-relaxed">
          A complete standalone <strong className="text-[#071A38]">CEFR {book.cefr}</strong> course designed to build clear, natural, and confident everyday English.
        </p>

        {/* Crisp white graduated summary panel */}
        <div className="w-full max-w-lg rounded-lg bg-gradient-to-b from-white to-[#F4F7FB] border border-[#CBD5E1] px-5 py-4 text-xs sm:text-[13px] text-[#071A38] leading-relaxed shadow-xs">
          <p>{book.description}</p>
          <div className="my-2.5 h-[1px] bg-gradient-to-r from-transparent via-[#CBD5E1] to-transparent" />
          <p className="text-[#0F2D5E] font-semibold" dir="rtl">
            {book.descriptionAr}
          </p>
        </div>

        {/* Clean editorial feature rows */}
        <div className="w-full max-w-md divide-y divide-slate-200 border border-[#CBD5E1] rounded-lg bg-white overflow-hidden text-left shadow-xs">
          {highlights.map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-[#071A38]"
            >
              <span className="w-5 h-5 rounded-full bg-[#071A38] text-[#ECD078] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <p className="font-mono text-[10px] font-semibold tracking-wider text-[#64748B] pt-1">
          {BOOK_INFO.author} ({BOOK_INFO.authorAr}) · {totalPages} Printable A4 Pages
        </p>
      </div>

      {/* Bottom Sapphire Motto Ribbon */}
      <div className="relative z-10 flex flex-col items-center space-y-3 pb-1">
        <KanariNavyPlaque size="sm" className="w-full max-w-md">
          <p className="font-editorial text-sm sm:text-base font-semibold text-[#ECD078]">
            Learn English, Build Confidence, and Express Yourself Clearly.
          </p>
        </KanariNavyPlaque>
        <div className="w-full px-2">{renderFooter()}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. FORMAL ACKNOWLEDGMENTS & COPYRIGHT IMPRINT PAGE                        */
/* -------------------------------------------------------------------------- */
export function KanariAcknowledgmentsPage({
  book,
  heightClass,
  renderFooter,
}: {
  book: JourneyBook;
  heightClass: string;
  renderFooter: () => React.ReactNode;
}) {
  return (
    <div className={`${heightClass} kn-paper-page relative overflow-hidden flex flex-col p-6 sm:p-8 space-y-4`}>
      <div className="relative z-10">
        <InterchangeTopRibbon
          height={32}
          label="COPYRIGHT & ACKNOWLEDGMENTS"
          subLabel={BOOK_INFO.brand}
        />
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] leading-relaxed text-[#0F172A] flex-1">
        <div className="space-y-3.5 bg-gradient-to-b from-white to-[#F7F9FC] rounded-lg p-4 border border-[#CBD5E1]">
          <div className="space-y-1.5">
            <h3 className="font-editorial text-sm font-bold text-[#071A38] border-b border-[#C89B2B] pb-1">
              Publication &amp; Copyright
            </h3>
            <p className="font-bold text-[#071A38]">
              {book.title} — Student’s Book ({book.cefr})
            </p>
            <p className="text-[#334155]">
              © {new Date().getFullYear()} <strong>{BOOK_INFO.brand}</strong>. All rights reserved.
              No part of this publication may be reproduced or distributed without prior written
              permission of the author and publisher.
            </p>
            <p className="text-[#475569]" dir="rtl">
              جميع الحقوق محفوظة لدار <strong>{BOOK_INFO.brand}</strong> والمؤلفة{' '}
              <strong>{BOOK_INFO.authorAr}</strong>. لا يُسمح بإعادة إنتاج أو توزيع أي جزء من هذا
              الكتاب دون إذن خطي مسبق.
            </p>
          </div>

          <div className="p-3 rounded-md bg-[#F5F8FF] border border-[#1D4ED8]/35 space-y-1">
            <p className="font-bold text-[#1E3A8A] text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Original Curriculum Statement
            </p>
            <p className="text-[10.5px] text-[#334155]">
              All units, dialogues, vocabulary cards, exercises, Progress Checks, Grammar Plus
              explanations, and assessments inside <strong>{book.title}</strong> are 100% original
              educational materials created for Arabic-speaking beginners (CEFR A1).
            </p>
          </div>

          <div className="space-y-1">
            <h3 className="font-editorial text-sm font-bold text-[#071A38] border-b border-[#CBD5E1] pb-1">
              Audio &amp; QR System
            </h3>
            <p className="text-[#334155]">
              Includes <strong>72 individual high-contrast QR codes</strong> (6 unique tracks per
              unit). Print size meets the <strong>2.5 × 2.5 cm</strong> scan-safety standard.
            </p>
            <p className="font-mono text-[9.5px] text-[#64748B]">
              AUDIO/UNIT_XX/&lt;TYPE&gt;/UNIT_XX_&lt;TYPE&gt;_01.mp3
            </p>
          </div>

          <p className="inline-flex items-center gap-1.5 font-mono text-[#071A38] font-semibold pt-1">
            <Phone className="w-3.5 h-3.5 text-[#C89B2B]" />
            {BOOK_INFO.phone}
          </p>
        </div>

        <div className="space-y-3.5 bg-gradient-to-b from-white to-[#F7F9FC] rounded-lg p-4 border border-[#CBD5E1]">
          <div className="space-y-1.5">
            <h3 className="font-editorial text-sm font-bold text-[#071A38] border-b border-[#C89B2B] pb-1">
              Author’s Acknowledgments
            </h3>
            <p className="text-[#334155]">
              <strong>{BOOK_INFO.author}</strong> ({BOOK_INFO.authorAr}) sincerely thanks the
              teachers, academic reviewers, and students whose feedback helped shape this clear,
              engaging, and practical A1 textbook.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-editorial text-sm font-bold text-[#071A38] border-b border-[#CBD5E1] pb-1">
              Academic Reviewers
            </h3>
            {BOOK_INFO.reviewers.map((rev) => (
              <div
                key={rev.name}
                className="p-2.5 rounded-md bg-white border border-[#CBD5E1] space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#071A38]">{rev.name}</p>
                  <span className="font-mono text-[9.5px] font-semibold text-[#946D11]">
                    {rev.qualification}
                  </span>
                </div>
                <p className="text-[10px] text-[#475569]">{rev.experience}</p>
                <p className="text-[10px] text-[#64748B]" dir="rtl">{rev.experienceAr}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <h3 className="font-editorial text-sm font-bold text-[#071A38] border-b border-[#CBD5E1] pb-1">
              Lexical &amp; Style References
            </h3>
            <ul className="grid grid-cols-2 gap-1.5 text-[10px]">
              {BOOK_INFO.references.map((ref, idx) => {
                const t = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
                return (
                  <li
                    key={ref}
                    className={`px-2.5 py-1.5 rounded border font-semibold ${t.softBg} ${t.border} ${t.meaningText}`}
                  >
                    {ref}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="relative z-10">{renderFooter()}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. CLASSROOM LANGUAGE PAGE                                                */
/* -------------------------------------------------------------------------- */
export function ClassroomLanguagePage({
  heightClass,
  renderFooter,
}: {
  heightClass: string;
  renderFooter: () => React.ReactNode;
}) {
  const teacherInstructions = [
    { icon: BookOpen, en: 'Open your books to page 10.', ar: 'افتحوا كتبكم على الصفحة 10.' },
    { icon: Headphones, en: 'Listen and practice.', ar: 'استمع وتدرّب على النطق.' },
    { icon: Users, en: 'Work with a partner.', ar: 'اعمل مع زميلك.' },
    { icon: Users, en: 'Work in groups of three.', ar: 'اعملوا في مجموعات من ثلاثة.' },
    { icon: QrCode, en: 'Scan the QR code to listen.', ar: 'امسح رمز QR للاستماع للصوت.' },
    { icon: PenLine, en: 'Complete the sentences.', ar: 'أكمل الجمل التالية.' },
    { icon: Mic, en: 'Practice the conversation.', ar: 'تدرّب على المحادثة بصوت واضح.' },
    { icon: MessageCircle, en: 'Check your answers together.', ar: 'راجعوا إجاباتكم معاً.' },
  ];

  const studentQuestions = [
    { en: 'How do you spell that?', ar: 'كيف تُهجّئ هذه الكلمة؟' },
    { en: 'Could you repeat that, please?', ar: 'هل يمكنك الإعادة من فضلك؟' },
    { en: 'What does this word mean?', ar: 'ماذا تعني هذه الكلمة؟' },
    { en: 'How do you say this in English?', ar: 'كيف نقول هذا بالإنجليزية؟' },
    { en: 'Excuse me, I have a question.', ar: 'عفواً، لدي سؤال.' },
    { en: 'Can you speak more slowly?', ar: 'هل يمكنك التحدث ببطء أكثر؟' },
  ];

  return (
    <div className={`${heightClass} kn-paper-page flex flex-col p-6 sm:p-8 space-y-4`}>
      <InterchangeTopRibbon height={32} label="CLASSROOM LANGUAGE" subLabel="GETTING STARTED" />
      <KanariSwallowtailRibbon title="Teacher Instructions" subTitle="تعليمات المعلم" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {teacherInstructions.map((item, idx) => {
          const Icon = item.icon;
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div
              key={item.en}
              className={`rounded-lg border overflow-hidden ${theme.border} ${theme.softBg}`}
            >
              <div className={`px-3 py-1 flex items-center justify-between text-[10px] font-bold tracking-wide uppercase ${theme.header}`}>
                <span>Instruction {String(idx + 1).padStart(2, '0')}</span>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="m-1.5 p-2.5 rounded-md bg-white space-y-0.5 border border-black/5">
                <p className="text-xs font-bold text-[#071A38]">“{item.en}”</p>
                <p className={`text-[10.5px] font-semibold ${theme.meaningText}`} dir="rtl">
                  {item.ar}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <KanariSwallowtailRibbon title="Student Questions" subTitle="أسئلة الطالب" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {studentQuestions.map((q, idx) => {
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div
              key={q.en}
              className={`p-2.5 rounded-lg border ${theme.border} bg-white space-y-0.5`}
            >
              <p className="text-xs font-bold text-[#071A38]">“{q.en}”</p>
              <p className={`text-[10.5px] font-semibold ${theme.meaningText}`} dir="rtl">{q.ar}</p>
            </div>
          );
        })}
      </div>

      <div className="p-3.5 rounded-lg bg-[#071A38] border border-[#C89B2B] text-white flex items-center gap-3 text-xs">
        <QrCode className="w-7 h-7 text-[#ECD078] shrink-0" />
        <p className="text-[11px] leading-snug text-slate-200">
          <strong className="text-[#ECD078]">Quick Tip:</strong> Scan any printed{' '}
          <strong className="text-white">SCAN TO LISTEN</strong> QR code to hear native American English at normal (1.0×)
          or slow (0.75×) speed.
        </p>
      </div>

      {renderFooter()}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. EDITORIAL CONTENTS / PLAN OF BOOK                                      */
/* -------------------------------------------------------------------------- */
export function PlanOfBookSpreadPage({
  book,
  part,
  unitStartPages,
  progressCheckPages,
  heightClass,
  forPrint,
  onJumpTo,
  renderFooter,
}: {
  book: JourneyBook;
  part: 1 | 2;
  unitStartPages: Record<number, number>;
  progressCheckPages: Record<number, number>;
  heightClass: string;
  forPrint: boolean;
  onJumpTo: (p: number) => void;
  renderFooter: () => React.ReactNode;
}) {
  const slice = part === 1 ? book.units.slice(0, 6) : book.units.slice(6, 12);
  const labelRange = part === 1 ? 'Units 1–6' : 'Units 7–12';

  return (
    <div className={`${heightClass} kn-parchment relative overflow-hidden flex flex-col p-7 sm:p-9 space-y-4`}>
      <KanariCornerSwooshes />
      <KanariGoldFrame />

      <div className="relative z-10 flex flex-col items-center space-y-2 pt-2">
        <KanariCrestLogo compact />
        <KanariNavyPlaque size="md">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold kn-gold-text leading-none">
            Contents · {labelRange}
          </h2>
        </KanariNavyPlaque>
      </div>

      <div className="relative z-10 space-y-2.5 flex-1 px-1 pt-2">
        {slice.map((u) => {
          const pcPage = progressCheckPages[u.number];
          return (
            <div key={u.id} className="space-y-1.5">
              <div className="flex items-center gap-3">
                <KanariHexBadge value={String(u.number).padStart(2, '0')} />
                <div className="flex-1 bg-white border border-[#CBD5E1] rounded-lg px-4 py-2 flex items-center justify-between gap-2 shadow-xs">
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-sm font-bold text-[#071A38] truncate">
                      {u.title}{' '}
                      <span className="font-sans font-semibold text-[#946D11] text-[11px]" dir="rtl">
                        — {u.titleAr}
                      </span>
                    </p>
                    <p className="text-[10px] text-[#64748B] truncate">
                      {u.theme} · <strong className="text-[#334155]">Grammar:</strong> {u.grammar.title} · 6 Audio QRs
                    </p>
                  </div>
                  <div className="shrink-0 pl-3 border-l border-[#E2E8F0]">
                    {forPrint ? (
                      <span className="font-mono font-bold text-xs text-[#071A38] tabular-nums">
                        p.{unitStartPages[u.number]}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onJumpTo(unitStartPages[u.number] || 1)}
                        className="font-mono font-bold text-xs text-[#071A38] hover:text-[#1D4ED8] underline cursor-pointer tabular-nums"
                      >
                        p.{unitStartPages[u.number]}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {pcPage && (
                <div className="pl-13">
                  <div className="rounded-md bg-[#071A38] border border-[#C89B2B]/80 px-4 py-1 flex items-center justify-between text-[10px] font-semibold text-[#ECD078]">
                    <span>Progress Check · Units {u.number - 1}–{u.number} Self-Assessment</span>
                    {forPrint ? (
                      <span className="font-mono tabular-nums">p.{pcPage}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onJumpTo(pcPage)}
                        className="font-mono underline cursor-pointer tabular-nums"
                      >
                        p.{pcPage}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="relative z-10 px-1">{renderFooter()}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. PROGRESS CHECK PAGE                                                    */
/* -------------------------------------------------------------------------- */
export function ProgressCheckPage({
  unitA,
  unitB,
  heightClass,
  forPrint,
  quizAnswers,
  onPickAnswer,
  selfAssess,
  onPickSelfAssess,
  renderFooter,
}: {
  unitA: JourneyUnit;
  unitB: JourneyUnit;
  heightClass: string;
  forPrint: boolean;
  quizAnswers: Record<string, number>;
  onPickAnswer: (key: string, idx: number) => void;
  selfAssess: Record<string, number>;
  onPickSelfAssess: (key: string, level: number) => void;
  renderFooter: () => React.ReactNode;
}) {
  const canDoItems = [
    ...unitA.objectives.slice(0, 2),
    ...unitB.objectives.slice(0, 2),
  ];

  const reviewItems = [
    { key: `pc-${unitA.id}-0`, label: `U${unitA.number}`, q: unitA.reviewQuiz[0] },
    { key: `pc-${unitB.id}-0`, label: `U${unitB.number}`, q: unitB.reviewQuiz[0] },
  ].filter((x) => Boolean(x.q));

  const vocabBank = [
    ...unitA.vocabulary.slice(0, 2),
    ...unitB.vocabulary.slice(0, 2),
  ];

  return (
    <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-7 space-y-3.5`}>
      <InterchangeTopRibbon
        height={32}
        label={`UNITS ${unitA.number}–${unitB.number} PROGRESS CHECK`}
        subLabel="SELF-ASSESSMENT"
      />
      <KanariSwallowtailRibbon title={`Review: Units ${unitA.number} & ${unitB.number}`} />

      <div className="border border-[#071A38] rounded-lg overflow-hidden text-[11px]">
        <div className="grid grid-cols-12 bg-[#071A38] text-[#ECD078] font-bold text-[9.5px] uppercase tracking-wider px-3 py-2">
          <span className="col-span-6">I can ...</span>
          <span className="col-span-2 text-center">Very well</span>
          <span className="col-span-2 text-center">OK</span>
          <span className="col-span-2 text-center">A little</span>
        </div>
        <div className="divide-y divide-slate-200">
          {canDoItems.map((text, idx) => {
            const rowKey = `sa-${unitA.number}-${unitB.number}-${idx}`;
            const val = selfAssess[rowKey];
            return (
              <div
                key={rowKey}
                className={`grid grid-cols-12 items-center px-3 py-2 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'}`}
              >
                <span className="col-span-6 text-[#071A38] font-medium pr-2 leading-snug">
                  {text}
                </span>
                {[0, 1, 2].map((lvl) => (
                  <div key={lvl} className="col-span-2 flex justify-center">
                    {forPrint ? (
                      <span className="w-4 h-4 rounded-sm border border-[#071A38] bg-white inline-block" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPickSelfAssess(rowKey, lvl)}
                        aria-label={`Level ${lvl}`}
                        className={`w-5 h-5 rounded-sm border flex items-center justify-center text-[11px] font-bold cursor-pointer ${
                          val === lvl
                            ? 'bg-[#071A38] border-[#C89B2B] text-[#ECD078]'
                            : 'bg-white border-[#94A3B8]'
                        }`}
                      >
                        {val === lvl ? '✓' : ''}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <InterchangeSectionHeader
        number="1"
        label="VOCABULARY CHECK"
        title="Key Words & Meanings"
      />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
        {vocabBank.map((v, idx) => {
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div key={v.word} className={`rounded-lg border overflow-hidden ${theme.border} ${theme.softBg}`}>
              <div className={`px-2 py-1 text-center font-bold truncate ${theme.header}`}>
                {v.word}
              </div>
              <div className="m-1.5 p-2 rounded bg-white text-center border border-black/5">
                <p className={`font-bold ${theme.meaningText}`} dir="rtl">
                  {forPrint ? '________' : v.meaningAr}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <InterchangeSectionHeader
        number="2"
        label="GRAMMAR CHECK"
        title="Choose the correct answer"
      />
      <div className="space-y-2 text-[11px]">
        {reviewItems.map(({ key, label, q }) => {
          const picked = quizAnswers[key];
          return (
            <div
              key={key}
              className="p-3 rounded-lg border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F5F8FF] space-y-1.5"
            >
              <p className="font-bold text-[#071A38]">
                <span className="font-mono text-[#1D4ED8] mr-1.5">[{label}]</span>
                {q.q}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {q.options.map((opt, oi) => {
                  const isRight = oi === q.answer;
                  const isPicked = picked === oi;
                  let cls = 'bg-white border-[#CBD5E1] text-[#0F172A]';
                  if (!forPrint && picked !== undefined) {
                    if (isRight) cls = 'bg-[#ECFDF5] border-[#0F766E] text-[#134E4A] font-bold';
                    else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={forPrint}
                      onClick={() => onPickAnswer(key, oi)}
                      className={`px-2.5 py-1 rounded border ${cls} ${forPrint ? '' : 'cursor-pointer'}`}
                    >
                      {String.fromCharCode(65 + oi)}) {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
        <div className="rounded-lg border border-[#6D28D9]/75 bg-[#F7F4FF] overflow-hidden">
          <p className="px-3 py-1 bg-[#6D28D9] text-white font-bold">
            Unit {unitA.number}: {unitA.title}
          </p>
          <p className="p-2.5 bg-white m-1.5 rounded border border-black/5 text-[#0F172A] leading-snug">
            {unitA.speakingPairWork}
          </p>
        </div>
        <div className="rounded-lg border border-[#9F1239]/75 bg-[#FFF5F7] overflow-hidden">
          <p className="px-3 py-1 bg-[#9F1239] text-white font-bold">
            Unit {unitB.number}: {unitB.title}
          </p>
          <p className="p-2.5 bg-white m-1.5 rounded border border-black/5 text-[#0F172A] leading-snug">
            {unitB.speakingPairWork}
          </p>
        </div>
      </div>

      {renderFooter()}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. CLASS ACTIVITIES BACK SECTION                                          */
/* -------------------------------------------------------------------------- */
export function UnitActivitiesBackPage({
  book,
  part,
  unitStartPages,
  heightClass,
  renderFooter,
}: {
  book: JourneyBook;
  part: 1 | 2;
  unitStartPages: Record<number, number>;
  heightClass: string;
  renderFooter: () => React.ReactNode;
}) {
  const slice = part === 1 ? book.units.slice(0, 6) : book.units.slice(6, 12);
  const labelRange = part === 1 ? 'UNITS 1–6' : 'UNITS 7–12';

  return (
    <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-3`}>
      <InterchangeTopRibbon
        height={30}
        label="CLASS ACTIVITIES"
        subLabel={`PAIR & GROUP WORK · ${labelRange}`}
      />
      <KanariSwallowtailRibbon title={`Interactive Pair Activities (${labelRange})`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
        {slice.map((u, idx) => {
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div
              key={u.id}
              className={`rounded-lg border overflow-hidden flex flex-col justify-between text-[10.5px] ${theme.border} ${theme.softBg}`}
            >
              <div className={`px-3 py-1.5 flex items-center justify-between font-bold text-[10px] ${theme.header}`}>
                <span>Activity {String(u.number).padStart(2, '0')} · {u.conversationTitle}</span>
                <span className="font-mono">p.{unitStartPages[u.number]}</span>
              </div>
              <div className="m-1.5 p-2.5 rounded bg-white border border-black/5 flex-1 space-y-1.5">
                <p className="text-[#0F172A] leading-snug font-medium">{u.speakingPairWork}</p>
                <div className={`pt-1.5 border-t border-slate-200 text-[10px] font-bold ${theme.meaningText}`}>
                  {u.everydayEnglish.map((e) => `“${e.phrase}”`).join('  ·  ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {renderFooter()}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. GRAMMAR PLUS & ANSWER KEY                                              */
/* -------------------------------------------------------------------------- */
export function GrammarPlusPage({
  book,
  part,
  heightClass,
  renderFooter,
}: {
  book: JourneyBook;
  part: 1 | 2;
  heightClass: string;
  renderFooter: () => React.ReactNode;
}) {
  const slice = part === 1 ? book.units.slice(0, 6) : book.units.slice(6, 12);
  const labelRange = part === 1 ? 'UNITS 1–6' : 'UNITS 7–12';

  return (
    <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-3`}>
      <InterchangeTopRibbon
        height={30}
        label="GRAMMAR PLUS"
        subLabel={`EXTRA PRACTICE · ${labelRange}`}
      />
      <KanariSwallowtailRibbon title={`Grammar Practice (${labelRange})`} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 text-[10px]">
        {slice.map((u, idx) => {
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div
              key={u.id}
              className={`rounded-lg border overflow-hidden ${theme.border} ${theme.softBg}`}
            >
              <div className={`px-3 py-1 font-bold truncate ${theme.header}`}>
                Unit {u.number}: {u.grammar.title}
              </div>
              <div className="m-1.5 p-2.5 rounded bg-white border border-black/5 space-y-1.5">
                <p className={`font-semibold ${theme.meaningText}`}>Tip: {u.grammar.rule}</p>
                <p className="text-[#0F172A]">
                  <strong>Fix:</strong> <span className="italic">{u.grammar.wrong}</span>
                </p>
                <div className="kn-writing-lines h-6 rounded-sm border border-[#CBD5E1]" />
                <p className="text-[#475569]">
                  <strong>Model:</strong> {u.grammar.examples[0]}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {renderFooter()}
    </div>
  );
}

export function GrammarPlusAnswerKeyPage({
  book,
  heightClass,
  renderFooter,
}: {
  book: JourneyBook;
  heightClass: string;
  renderFooter: () => React.ReactNode;
}) {
  return (
    <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-3`}>
      <InterchangeTopRibbon
        height={30}
        label="GRAMMAR PLUS ANSWER KEY"
        subLabel={`UNITS 1–${book.units.length}`}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 text-[10px]">
        {book.units.map((u, idx) => {
          const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
          return (
            <div
              key={u.id}
              className={`p-2.5 rounded-lg border ${theme.border} bg-white space-y-0.5`}
            >
              <p className={`font-bold ${theme.meaningText}`}>
                Unit {u.number} — {u.grammar.title}
              </p>
              <p className="text-[#134E4A] font-bold">✓ {u.grammar.right}</p>
              <p className="text-[9.5px] text-[#475569]" dir="rtl">{u.grammar.ruleAr}</p>
            </div>
          );
        })}
      </div>
      {renderFooter()}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. LUXURY SAPPHIRE & CHAMPAGNE GOLD BACK COVER                            */
/* -------------------------------------------------------------------------- */
export function KanariBackCoverPage({
  book,
  totalPages,
  heightClass,
  forPrint,
  onOpenAudioPlayer,
}: {
  book: JourneyBook;
  totalPages: number;
  heightClass: string;
  forPrint: boolean;
  onOpenAudioPlayer?: (slug: string) => void;
}) {
  return (
    <div
      className={`${heightClass} kn-cover-sapphire relative overflow-hidden flex flex-col justify-between text-white p-7 sm:p-9`}
    >
      <KanariGoldFrame dark />

      <div className="relative z-10 flex flex-col items-center space-y-4 pt-3">
        <KanariCrestLogo compact light />
        <p className="font-editorial text-2xl sm:text-3xl font-bold kn-gold-text text-center">
          {book.title} ({book.cefr})
        </p>

        {/* Framed Authentic Kanari Series Artwork */}
        <div className="w-full rounded-lg overflow-hidden border border-[#C89B2B] bg-white shadow-xl max-h-[215px]">
          <img
            src={BOOK_SERIES_URL}
            alt="Kanari Design Educational Publishing"
            referrerPolicy="no-referrer"
            className="w-full h-[215px] object-cover object-top block"
          />
        </div>

        <p className="text-xs text-center text-slate-200 leading-relaxed max-w-lg">
          {book.description}
        </p>

        {/* Single-Level CEFR A1 Spotlight Card */}
        <div className="w-full bg-white text-[#071A38] rounded-lg overflow-hidden border border-[#C89B2B] shadow-lg">
          <div className="bg-[#071A38] text-[#ECD078] px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest flex items-center justify-between border-b border-[#C89B2B]/60">
            <span>CEFR Level Spotlight</span>
            <span>Standalone Edition</span>
          </div>
          <div className="p-3.5 flex items-center gap-4 text-xs">
            <div className="w-16 h-14 rounded-md bg-[#071A38] border border-[#C89B2B] text-[#ECD078] flex items-center justify-center font-editorial font-bold text-2xl shrink-0">
              A1
            </div>
            <div className="space-y-0.5">
              <p className="font-editorial font-bold text-sm text-[#071A38]">
                {book.title} — Beginner Student’s Book
              </p>
              <p className="text-[11px] text-[#475569] leading-snug">
                {book.units.length} Full Units · 6 Progress Checks · Class Activities · Grammar Plus
                &amp; Answer Key · 72 QR Audio Tracks · {totalPages} Printable A4 Pages.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Publisher Contact & High-Contrast B&W QR */}
      <div className="relative z-10 mt-4 pt-3 border-t border-[#C89B2B]/50 flex flex-wrap items-center justify-between gap-4 pb-2">
        <div className="text-xs text-white space-y-1">
          <p className="font-editorial font-bold text-sm text-[#ECD078]">
            {BOOK_INFO.brand} · {BOOK_INFO.author} ({BOOK_INFO.authorAr})
          </p>
          <p className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-200">
            <Phone className="w-3.5 h-3.5 text-[#ECD078]" />
            {BOOK_INFO.phone}
          </p>
          <p className="text-[10px] text-slate-400">
            © {new Date().getFullYear()} {BOOK_INFO.brand}. All Rights Reserved.
          </p>
        </div>
        <div className="bg-white p-1.5 rounded-md border border-[#C89B2B] shrink-0 shadow-lg">
          <ScanToListenQr
            slug={getUnitAudioAsset(1, 'CONVERSATION').slug}
            trackLabel="Track 01.01"
            size={72}
            printSize={forPrint}
            onOpen={onOpenAudioPlayer}
          />
        </div>
      </div>
    </div>
  );
}
