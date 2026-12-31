import {
  BookOpen,
  Download,
  Headphones,
  Layers,
  Printer,
  QrCode,
  CheckCircle2,
} from 'lucide-react';
import type { JourneyBookId, Lang } from '../types';
import {
  JOURNEY_BOOKS,
  countJourneyAudioTracks,
  countJourneyBookPages,
} from '../data/journeyIndex';
import {
  ALL_IDIOMS,
  BOOK_COVER_URL,
  BOOK_INFO,
  BOOK_PDF_URL,
  IDIOM_CHAPTERS,
} from '../data/idiomsIndex';
import {
  EVERYDAY_BOOK_META,
  EVERYDAY_UNITS,
  getEverydayPageCount,
} from '../data/everydayIndex';
import { InterchangeSectionHeader, InterchangeTopRibbon } from './InterchangeUI';

interface BooksLibraryViewProps {
  lang: Lang;
  onOpenEverydayBook: (opts?: { unitNumber?: number; autoPrint?: boolean }) => void;
  onOpenJourneyBook: (bookId: JourneyBookId, opts?: { unitNumber?: number; autoPrint?: boolean }) => void;
  onOpenIdiomsBook: (opts?: { page?: number; autoPrint?: boolean }) => void;
  onOpenQrHub: () => void;
}

export default function BooksLibraryView({
  lang,
  onOpenEverydayBook,
  onOpenJourneyBook,
  onOpenIdiomsBook,
  onOpenQrHub,
}: BooksLibraryViewProps) {
  const isAr = lang === 'ar';
  const everydayPages = getEverydayPageCount();
  const totalPages = 273 + everydayPages;

  return (
    <div className="bg-[#F6F3EE] min-h-[calc(100vh-4rem)]">
      <InterchangeTopRibbon height={16} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Clean Editorial Header */}
        <div className="bg-white rounded-2xl border border-[#E5D6BE] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#B45E09]">
              {isAr ? 'مكتبة الكتب المستقلة حسب المستوى (CEFR A1–B2)' : 'Standalone Series Library · CEFR A1–B2'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1F2937] leading-tight">
              {isAr
                ? 'كل مستوى في كتاب مستقل جاهز للقراءة والتحميل PDF والطباعة'
                : 'Every Level Is Its Own Printable Textbook'}
            </h1>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {isAr
                ? 'اختر أي كتاب من سلسلة English Journey (1A, 1B, 2A, 2B) أو كتاب كناري للتعبيرات الاصطلاحية (B1–B2). كل مستوى يعمل بشكل مستقل تماماً بصفحاته وصوتياته ورموز QR واختباراته، مع زر مباشر لتحميله أو طباعته كملف PDF منفصل.'
                : 'Open any standalone level — English Journey 1A, 1B, 2A, 2B, or Kanari English Idioms Part 2 (B1–B2). Each book has its own cover, plan, audio tracks, quizzes, glossary, grammar reference, answer key, QR codes, and one-click standalone A4 PDF export.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="bg-[#FFF7DC] border border-[#EBD18A] rounded-xl px-4 py-3 text-center min-w-[92px]">
              <p className="text-2xl font-extrabold text-[#9A4A06] tabular-nums">6</p>
              <p className="text-[11px] font-semibold text-[#6B7280]">{isAr ? 'كتب مستقلة' : 'Standalone Books'}</p>
            </div>
            <div className="bg-[#EAF2FB] border border-[#B6C8DF] rounded-xl px-4 py-3 text-center min-w-[92px]">
              <p className="text-2xl font-extrabold text-[#284E79] tabular-nums">{totalPages}</p>
              <p className="text-[11px] font-semibold text-[#6B7280]">{isAr ? 'صفحة جاهزة للطباعة' : 'Printable Pages'}</p>
            </div>
            <button
              type="button"
              onClick={onOpenQrHub}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#E5D6BE] bg-white hover:border-[#D97A1B] text-xs font-bold text-[#1F2937] cursor-pointer transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#D97A1B]" />
              {isAr ? 'مركز QR' : 'QR Hub'}
            </button>
          </div>
        </div>

        {/* Flagship Complete Beginner Textbook: EVERYDAY ENGLISH (A1–A2) */}
        <div className="space-y-4">
          <InterchangeSectionHeader
            number="★"
            label="FLAGSHIP BEGINNER COURSEBOOK"
            title={isAr ? 'الكتاب التأسيسي الكامل للمبتدئين (A1 → A2)' : 'EVERYDAY ENGLISH — Complete Printable Student Textbook'}
          />

          <div className="bg-[#FFFDF8] rounded-2xl border-2 border-[#D97A1B] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-md">
            <div className="lg:col-span-4 bg-[#FFF7DC] p-5 flex items-center justify-center border-b lg:border-b-0 lg:border-e border-[#EBD18A]">
              <img
                src={EVERYDAY_BOOK_META.coverImage}
                alt="Everyday English Complete Beginner's Course"
                className="max-h-[280px] w-full object-cover rounded-xl border border-[#E5D6BE] shadow-lg block"
              />
            </div>
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-[#1F2937] text-[#FFF7DC] text-[11px] font-mono font-extrabold">
                    A1 → EARLY A2 · NEW
                  </span>
                  <span className="text-xs font-bold text-[#B45E09] uppercase tracking-wider">
                    {EVERYDAY_BOOK_META.publisher}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#1F2937] leading-tight">
                  {isAr ? 'EVERYDAY ENGLISH — دورة المبتدئين الكاملة' : 'EVERYDAY ENGLISH — A Complete Beginner’s Course'}
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed max-w-2xl">
                  {isAr
                    ? `كتاب تعليمي أصلي متكامل يضم 16 وحدة دراسية كاملة (من التحيات حتى المحادثات الهاتفية والسير الذاتية)، 8 اختبارات مراجعة ذاتية، 16 نشاطاً تفاعلياً، مرجع قواعد من 26 موضوعاً، 256 كلمة بالنطق والعربية، نصوص صوتية كاملة، ومفتاح إجابات كامل جاهز للطباعة كملف PDF مستقل (${everydayPages} صفحة).`
                    : `Complete original beginner coursebook featuring 16 structured units (Sections A–J), 8 Progress Checks, 16 Interactive Activities, 26-topic Grammar Reference, 256 illustrated words with IPA & Arabic, full audio scripts, dual-voice playback, QR links, and Complete Answer Key (${everydayPages} A4 pages).`}
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#374151] pt-1 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#D97A1B]" />
                    {EVERYDAY_UNITS.length} {isAr ? 'وحدة كاملة' : 'full units'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#3B6EA5]" />
                    {everydayPages} {isAr ? 'صفحة A4' : 'printable pages'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7E4E]" />
                    8 {isAr ? 'مراجعات تقدم' : 'progress checks'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Headphones className="w-4 h-4 text-[#B45E09]" />
                    256 {isAr ? 'كلمة أساسية' : 'core words'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenEverydayBook()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D97A1B] hover:bg-[#B45E09] text-white text-xs font-extrabold cursor-pointer transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  {isAr ? 'افتح كتاب Everyday English' : 'Open Textbook'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEverydayBook({ autoPrint: true })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1F2937] hover:bg-[#111827] text-[#FFF7DC] text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4 text-[#F5B318]" />
                  {isAr ? `تحميل / طباعة PDF كامل (${everydayPages} ص)` : `Print / Save Full PDF (${everydayPages}p)`}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Standalone English Journey Levels (1A, 1B, 2A, 2B) */}
        <div className="space-y-5">
          <InterchangeSectionHeader
            number="1"
            label="ENGLISH JOURNEY SERIES"
            title={isAr ? 'المستويات التأسيسية (1A · 1B · 2A · 2B)' : 'Foundation Levels (A1–A2+) — Print Each Separately'}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {JOURNEY_BOOKS.map((book) => {
              const pagesCount = countJourneyBookPages(book);
              const tracksCount = countJourneyAudioTracks(book);
              return (
                <article
                  key={book.id}
                  className="bg-white rounded-2xl border border-[#E5D6BE] overflow-hidden flex flex-col hover:shadow-md transition-all"
                >
                  <div className="h-1.5" style={{ backgroundColor: book.accentPrimary }} />

                  {/* Real Book Cover Preview */}
                  <div className="relative aspect-[4/3] bg-[#FBF8F3] overflow-hidden border-b border-[#E5D6BE]">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover object-top block"
                    />
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-mono font-extrabold text-white shadow"
                      style={{ backgroundColor: book.accentDark }}
                    >
                      {book.cefr} · {book.code}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p
                        className="text-[11px] font-extrabold uppercase tracking-wider"
                        style={{ color: book.accentPrimary }}
                      >
                        {isAr ? book.levelLabelAr : book.levelLabel}
                      </p>
                      <h2 className="text-xl font-extrabold text-[#1F2937] leading-snug">
                        {isAr ? book.titleAr : book.title}
                      </h2>
                      <p className="text-xs text-[#4B5563] leading-relaxed">
                        {isAr ? book.taglineAr : book.tagline}
                      </p>

                      {/* Crisp Level Specs */}
                      <div className="pt-2 flex flex-wrap gap-3 text-[11px] font-semibold text-[#4B5563] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5" style={{ color: book.accentPrimary }} />
                          {book.units.length} {isAr ? 'وحدة' : 'units'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" style={{ color: book.accentPrimary }} />
                          {pagesCount} {isAr ? 'صفحة' : 'pages'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Headphones className="w-3.5 h-3.5 text-[#3B6EA5]" />
                          {tracksCount} {isAr ? 'صوت' : 'tracks'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#F2E9D9]">
                      <button
                        type="button"
                        onClick={() => onOpenJourneyBook(book.id)}
                        className="w-full py-2.5 rounded-lg text-xs font-extrabold text-white cursor-pointer transition-opacity hover:opacity-90 flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: book.accentPrimary }}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {isAr ? `افتح كتاب ${book.code}` : `Open Book ${book.code}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenJourneyBook(book.id, { autoPrint: true })}
                        className="w-full py-2 rounded-lg text-xs font-bold border border-[#D6C7AE] text-[#1F2937] bg-[#FFFDF8] hover:border-[#D97A1B] cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#9A4A06]" />
                        {isAr ? `تحميل PDF / طباعة ${book.code}` : `Download / Print ${book.code} PDF`}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Standalone Kanari Design Idioms Book 2 (B1–B2) */}
        <div className="space-y-5">
          <InterchangeSectionHeader
            number="2"
            label="KANARI ENGLISH COLLECTION"
            title={isAr ? 'المستوى المتوسط وفوق المتوسط (B1–B2)' : 'Intermediate Flagship Volume (B1–B2)'}
          />

          <div className="bg-[#0D2348] text-white rounded-2xl border-2 border-[#D4A017] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-lg">
            <div className="lg:col-span-4 bg-[#102952] p-5 flex items-center justify-center border-b lg:border-b-0 lg:border-e border-[#D4A017]/50">
              <img
                src={BOOK_COVER_URL}
                alt="Kanari English Idioms Part 2 Cover"
                className="max-h-[300px] w-auto rounded-lg border border-[#D4A017]/70 shadow-2xl block"
              />
            </div>
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-[#F0C75E] text-[#0D2348] text-[11px] font-mono font-extrabold">
                    B1–B2 · PART 2
                  </span>
                  <span className="text-xs font-semibold text-[#F0C75E] uppercase tracking-wider">
                    {BOOK_INFO.brand} · {BOOK_INFO.author}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {isAr
                    ? 'التعبيرات الاصطلاحية في الإنجليزية — الجزء الثاني (85 صفحة)'
                    : 'Kanari English Idioms — Part 2 (85 Pages)'}
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
                  {isAr
                    ? 'غلاف كناري الأصلي الفاخر مع صفحات داخلية منظّمة بأسلوب Interchange Fourth Edition: 5 وحدات، 32 درساً، محادثات صوتية، إطارات Grammar Focus الزرقاء، 6 اختبارات، الاختبار النهائي، Grammar Plus ومفتاح الإجابات.'
                    : 'Authentic Kanari navy & gold cover paired with full Interchange-style interior pages: 5 units, 32 lessons, multi-speaker audio, blue Grammar Focus boxes, 6 progress quizzes, Final Exam, Grammar Plus, and Answer Key.'}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-slate-200 pt-1 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#F0C75E]" />
                    {IDIOM_CHAPTERS.length} {isAr ? 'وحدات' : 'units'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#F0C75E]" />
                    {ALL_IDIOMS.length}+ {isAr ? 'تعبير' : 'idioms'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#F0C75E]" />
                    85 {isAr ? 'صفحة قابلة للطباعة' : 'printable pages'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenIdiomsBook({ page: 1 })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F0C75E] hover:bg-[#F7DC8E] text-[#0D2348] text-xs font-extrabold cursor-pointer transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  {isAr ? 'افتح صفحات الكتاب' : 'Open Student’s Book'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenIdiomsBook({ autoPrint: true })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-[#F0C75E]/60 text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4 text-[#F0C75E]" />
                  {isAr ? 'تحميل / طباعة PDF (85 صفحة)' : 'Print / Save Full 85p PDF'}
                </button>
                <a
                  href={BOOK_PDF_URL}
                  download="Kanari-English-Idioms-Part-2-Original.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#F0C75E] hover:underline underline-offset-4"
                >
                  <Download className="w-4 h-4" />
                  {isAr ? 'تحميل PDF الأصلي (108 ص)' : 'Original Scanned PDF (108p)'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
