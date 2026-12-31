import {
  ArrowRight,
  BookOpen,
  Headphones,
  MessageSquare,
  Mic,
  QrCode,
  Award,
  Phone,
  PenLine,
  Printer,
} from 'lucide-react';
import type { AppView, JourneyBookId, Lang } from '../types';
import {
  ALL_IDIOMS,
  ALL_TOPICS,
  BOOK_INFO,
  FINAL_EXAM_MODEL_A,
  IDIOM_CHAPTERS,
  IDIOM_QUIZZES,
  KANARI_SERIES_CATALOG,
} from '../data/idiomsIndex';
import { JOURNEY_BOOKS, countJourneyBookPages } from '../data/journeyIndex';
import { EVERYDAY_BOOK_META, getEverydayPageCount } from '../data/everydayIndex';
import { getUnitCurriculum } from '../data/unitCurriculum';
import {
  InterchangeCover,
  InterchangeSectionHeader,
  InterchangeTopRibbon,
  LevelPathwayStrip,
} from './InterchangeUI';

interface HomeViewProps {
  lang: Lang;
  onNavigate: (view: AppView) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenPdfPage: (page: number, autoPrint?: boolean) => void;
  onOpenEverydayBook: (opts?: { unitNumber?: number; autoPrint?: boolean }) => void;
  onOpenJourneyBook: (bookId: JourneyBookId, opts?: { autoPrint?: boolean }) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenTutor: () => void;
}

export default function HomeView({
  lang,
  onNavigate,
  onOpenChapter,
  onOpenPdfPage,
  onOpenEverydayBook,
  onOpenJourneyBook,
  onOpenQuiz,
  onOpenTutor,
}: HomeViewProps) {
  const isAr = lang === 'ar';
  const everydayPages = getEverydayPageCount();

  return (
    <div className="bg-[#F6F3EE]">
      {/* Authentic Interchange Geometric Faceted Top Ribbon */}
      <InterchangeTopRibbon height={18} />

      {/* ============ BRIGHT EDITORIAL HERO ============ */}
      <section className="bg-white border-b border-[#E5D6BE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-extrabold tracking-[0.22em] uppercase text-[#B45E09]">
                Kanari English · Student’s Book 2 · B1–B2
              </p>

              <h1
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#1F2937] leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                {isAr
                  ? 'التعبيرات الاصطلاحية — بتصميم وترتيب الكتب الأمريكية الحديثة'
                  : 'English Idioms — Student’s Book 2'}
              </h1>

              <p className="text-lg text-[#3B6EA5] font-semibold">
                {isAr
                  ? 'مرتّب بالكامل بنفس أسلوب Interchange Fourth Edition لسهولة الفهم والدراسة'
                  : 'Designed with the unmistakable clarity of Interchange: Snapshot, Word Power, Conversation, Grammar Focus, Reading, and Progress Check.'}
              </p>

              <p className="max-w-xl text-sm sm:text-base text-[#4B5563] leading-relaxed">
                {isAr
                  ? `جميع تعبيرات كتاب الأستاذة ${BOOK_INFO.authorAr} في طبعة تفاعلية متكاملة تشمل خطة الكتاب الملوّنة، المحادثات الصوتية، قواعد الاستخدام، أنشطة Interchange، إضافات Grammar Plus مع مفتاح الإجابات، 6 اختبارات، والاختبار النهائي.`
                  : `Every idiom, quiz, and exam from ${BOOK_INFO.author}’s book — typeset with amber unit ribbons, blue Grammar Focus boxes, 2-page Plan of Book 2, Self-Assessment Progress Checks, Interchange Activities, and Grammar Plus with Answer Key.`}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPdfPage(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-lg transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  {isAr ? 'افتح صفحات الكتاب' : 'Open Student’s Book'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPdfPage(6)}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#284E79] bg-[#EAF2FB] hover:bg-[#DCE8F7] border border-[#B6C8DF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isAr ? 'خطة الكتاب (صفحتان)' : 'Plan of Book 2'}
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('exam')}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-bold text-[#9A4A06] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  <Award className="w-4 h-4" />
                  {isAr ? 'الاختبار النهائي (30)' : 'Final Exam (30)'}
                </button>
              </div>
            </div>

            {/* Authentic Amber-Orange Faceted Mosaic Cover */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <button
                type="button"
                onClick={() => onOpenPdfPage(1)}
                className="cursor-pointer transition-transform duration-200 hover:-translate-y-1 text-start"
                aria-label="Open Student's Book"
              >
                <InterchangeCover isAr={isAr} compact />
              </button>
            </div>
          </div>

          {/* Unboxed Stats Strip */}
          <div className="mt-12 pt-8 border-t border-[#E5D6BE] grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#D97A1B] tabular-nums">5</p>
              <p className="text-xs text-[#4B5563] mt-1">
                {isAr ? 'وحدات دراسية متكاملة' : 'Structured Units'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#3B6EA5] tabular-nums">
                {ALL_IDIOMS.length}+
              </p>
              <p className="text-xs text-[#4B5563] mt-1">
                {isAr ? 'تعبير مشروح بالصوت والعربية' : 'Audio Idioms & Examples'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1E7E4E] tabular-nums">
                {IDIOM_QUIZZES.length}
              </p>
              <p className="text-xs text-[#4B5563] mt-1">
                {isAr ? 'اختبارات (06–11) + نهائي' : 'Quizzes (06–11) + Final Exam'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#9A4A06] tabular-nums">85</p>
              <p className="text-xs text-[#4B5563] mt-1">
                {isAr ? 'صفحة كتاب كاملة ومنسّقة' : 'Typeset Book Pages'}
              </p>
            </div>
          </div>

          {/* CEFR Series Level Pathway */}
          <div className="mt-8 space-y-2">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#6B7280]">
              {isAr ? 'مسار مستويات سلسلة كناري (CEFR)' : 'CEFR Level Pathway · Kanari Series'}
            </p>
            <LevelPathwayStrip />
          </div>
        </div>
      </section>

      {/* ============ STANDALONE PRINTABLE BOOKS SHELF (1A · 1B · 2A · 2B · P2) ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-5">
        <InterchangeSectionHeader
          label="STANDALONE BOOKS"
          title={isAr ? 'كتب كل مستوى مستقلة للتحميل والطباعة (PDF)' : 'Download & Print Each Level Separately'}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#9A4A06] hover:underline cursor-pointer"
            >
              {isAr ? 'عرض المكتبة الكاملة' : 'View Full Library'}
              <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          }
        />

        {/* Featured Flagship Textbook Banner: Everyday English */}
        <div className="bg-[#FFFDF8] rounded-2xl border-2 border-[#D97A1B] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={EVERYDAY_BOOK_META.coverImage}
              alt="Everyday English Cover"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-[#E5D6BE] shrink-0 block"
            />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[10.5px] font-mono font-extrabold text-[#B45E09] uppercase">
                CEFR A1 → EARLY A2 · {everydayPages} {isAr ? 'صفحة' : 'PAGES'} · 16 {isAr ? 'وحدة' : 'UNITS'}
              </p>
              <h3 className="text-base sm:text-lg font-black text-[#1F2937] truncate">
                {isAr ? 'EVERYDAY ENGLISH — كتاب المبتدئين الكامل' : 'EVERYDAY ENGLISH — Complete Beginner’s Course'}
              </h3>
              <p className="text-xs text-[#4B5563]">
                {isAr
                  ? 'يشمل 8 اختبارات مراجعة، 26 موضوع قواعد، 256 كلمة، نصوص صوتية ومفتاح إجابات كامل.'
                  : 'Includes 8 progress checks, 26 grammar refs, 256 words, audio scripts & full answer key.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenEverydayBook()}
              className="px-4 py-2 rounded-lg bg-[#D97A1B] hover:bg-[#B45E09] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'افتح الكتاب' : 'Open Book'}
            </button>
            <button
              type="button"
              onClick={() => onOpenEverydayBook({ autoPrint: true })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F2937] text-[#FFF7DC] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-[#F5B318]" />
              {isAr ? 'PDF' : 'Full PDF'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {JOURNEY_BOOKS.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-xl border border-[#E5D6BE] overflow-hidden flex flex-col hover:border-[#D97A1B] transition-colors"
            >
              <div className="h-1.5" style={{ backgroundColor: book.accentPrimary }} />
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold text-white"
                      style={{ backgroundColor: book.accentDark }}
                    >
                      {book.cefr}
                    </span>
                    <span className="text-[10px] font-mono text-[#6B7280] tabular-nums">
                      {countJourneyBookPages(book)}p
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1F2937] pt-1">
                    {isAr ? book.titleAr : book.title}
                  </h3>
                  <p className="text-[11px] text-[#4B5563]">
                    {isAr ? book.levelLabelAr : book.levelLabel} · 12 {isAr ? 'وحدة' : 'units'}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenJourneyBook(book.id)}
                    className="flex-1 py-1.5 rounded-md text-[11px] font-bold text-white cursor-pointer"
                    style={{ backgroundColor: book.accentPrimary }}
                  >
                    {isAr ? 'افتح' : 'Open'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenJourneyBook(book.id, { autoPrint: true })}
                    className="px-2 py-1.5 rounded-md border border-[#E5D6BE] hover:border-[#D97A1B] text-[#374151] cursor-pointer"
                    title={`Print / Save ${book.code} PDF`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Kanari Idioms Part 2 */}
          <div className="bg-[#0D2348] text-white rounded-xl border-2 border-[#D4A017] overflow-hidden flex flex-col">
            <div className="h-1.5 bg-[#F0C75E]" />
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-[#F0C75E] text-[#0D2348]">
                    B1–B2
                  </span>
                  <span className="text-[10px] font-mono text-slate-300 tabular-nums">85p</span>
                </div>
                <h3 className="text-sm font-extrabold pt-1">
                  {isAr ? 'كناري للتعبيرات 2' : 'Kanari Idioms 2'}
                </h3>
                <p className="text-[11px] text-slate-300">
                  {isAr ? 'متوسط · 5 وحدات' : 'Intermediate · 5 units'}
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenPdfPage(1)}
                  className="flex-1 py-1.5 rounded-md text-[11px] font-extrabold bg-[#F0C75E] text-[#0D2348] cursor-pointer"
                >
                  {isAr ? 'افتح' : 'Open'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPdfPage(1, true)}
                  className="px-2 py-1.5 rounded-md border border-[#F0C75E]/60 text-[#F0C75E] cursor-pointer"
                  title="Print / Save Book 2 PDF"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CORE DIGITAL SKILLS ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Headphones, title: isAr ? 'محادثات واستماع' : 'Conversations & Audio', desc: isAr ? 'صوت أمريكي واضح مع تحكم بالسرعة' : 'Multi-speaker audio & fill-in blanks', bg: '#EFF4FB', border: '#C6D7EE', color: '#3B6EA5', onClick: () => onOpenChapter('ch1') },
            { icon: Mic, title: isAr ? 'مختبر النطق' : 'Speaking & Role-Play', desc: isAr ? 'تسجيل صوتك وتصحيح النطق فوراً' : 'Voice recording & AI clarity feedback', bg: '#FFF8DF', border: '#EBD18A', color: '#B45E09', onClick: () => onNavigate('chapters') },
            { icon: PenLine, title: isAr ? 'القواعد والكتابة' : 'Grammar Focus & Plus', desc: isAr ? 'إطارات زرقاء واضحة مع مفتاح إجابات' : 'Blue focus boxes & dotted practice', bg: '#EBF6EE', border: '#B8DBC2', color: '#1E7E4E', onClick: () => onNavigate('idioms') },
            { icon: MessageSquare, title: isAr ? 'المعلم الذكي' : 'Personal AI Tutor', desc: isAr ? 'يشرح ويمثّل الحوار ويجيبك فوراً' : 'Instant explanations & practice quizzes', bg: '#FEF0E4', border: '#ECC7A6', color: '#9A4A06', onClick: onOpenTutor },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="text-start rounded-xl p-5 border transition-all hover:shadow-sm cursor-pointer"
                style={{ backgroundColor: item.bg, borderColor: item.border }}
              >
                <Icon className="w-5 h-5 mb-3" style={{ color: item.color }} />
                <p className="text-sm font-bold text-[#1F2937]">{item.title}</p>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ============ 5 UNITS OVERVIEW ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6">
        <InterchangeSectionHeader
          label="SCOPE & SEQUENCE"
          title={isAr ? 'وحدات الكتاب الخمس' : 'Five Units, One Clear Rhythm'}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('qr')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A4A06] hover:underline cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              {isAr ? 'رموز QR للطباعة' : 'Printable QR Hub'}
            </button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {IDIOM_CHAPTERS.map((ch) => {
            const cur = getUnitCurriculum(ch.id);
            const topicsCount = ALL_TOPICS.filter((t) => t.chapterId === ch.id).length;
            const quiz = IDIOM_QUIZZES.find((q) => q.id === ch.quizId);
            return (
              <div
                key={ch.id}
                className="bg-white rounded-xl border border-[#E5D6BE] overflow-hidden flex flex-col hover:border-[#D97A1B] transition-colors"
              >
                <div className="h-1.5 bg-gradient-to-r from-[#D97A1B] via-[#F5B318] to-[#FBE5C4]" />
                <div className="aspect-[16/9] overflow-hidden bg-slate-100 relative">
                  <img
                    src={cur.theme.image}
                    alt={ch.title}
                    className="w-full h-full object-cover block"
                    referrerPolicy="no-referrer"
                  />
                  <span className="ic-badge-num absolute top-3 left-3 w-8 h-8 rounded-lg text-white text-sm font-black flex items-center justify-center shadow">
                    {ch.number}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span className="text-[#B45E09]">Unit {ch.number}</span>
                      <span className="text-[#3B6EA5] font-mono">{cur.theme.levelTag}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1F2937] mt-1 leading-snug">
                      {isAr ? ch.titleAr : ch.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                      {isAr ? ch.subtitleAr : ch.subtitle}
                    </p>
                    <p className="text-[11px] font-mono text-[#6B7280] mt-2 tabular-nums">
                      {topicsCount} {isAr ? 'موضوعات' : 'lessons'} · {ch.bookPageRange}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#F2E9D9]">
                    <button
                      type="button"
                      onClick={() => onOpenChapter(ch.id)}
                      className="flex-1 py-2 text-xs font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-md cursor-pointer transition-colors"
                    >
                      {isAr ? 'ادرس الوحدة' : 'Open Unit'}
                    </button>
                    {quiz && (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(quiz.id)}
                        className="px-3 py-2 text-xs font-semibold border border-[#E5D6BE] text-[#374151] hover:border-[#D97A1B] rounded-md cursor-pointer"
                      >
                        {quiz.code}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Final Exam Card */}
          <div className="bg-[#3B6EA5] text-white rounded-xl p-6 flex flex-col justify-between space-y-5 border border-[#2D5888]">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
                {isAr ? 'التقييم الشامل الرسمي' : 'Comprehensive Assessment'}
              </p>
              <h3 className="text-2xl font-extrabold leading-tight">
                {isAr ? FINAL_EXAM_MODEL_A.titleAr : FINAL_EXAM_MODEL_A.title}
              </h3>
              <p className="text-sm text-sky-100 leading-relaxed">
                {isAr
                  ? '30 درجة موزّعة على 6 أقسام (اختيار متعدد، بنك كلمات، مطابقة، صح/خطأ، تصحيح، إعادة صياغة) مع تصحيح فوري.'
                  : '30 marks across 6 structured sections (Multiple Choice, Word Bank, Matching, True/False, Fix the Idiom, and Rewrite) with instant grading.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="w-full py-2.5 text-sm font-bold text-[#9A4A06] bg-[#FFF7DC] hover:bg-white rounded-lg cursor-pointer transition-colors"
            >
              {isAr ? 'ابدأ الاختبار النهائي' : 'Take Final Exam'}
            </button>
          </div>
        </div>
      </section>

      {/* ============ REVIEWERS & KANARI COLLECTION ============ */}
      <section className="bg-white border-t border-[#E5D6BE] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#3B6EA5]">
              {isAr ? 'المراجعة والمصادر' : 'Academic Review'}
            </p>
            <h2 className="text-2xl font-bold text-[#1F2937]">
              {isAr ? 'مُراجع وموثّق من مراجع معتمدة' : 'Reviewed by English Specialists'}
            </h2>
            <div className="space-y-2.5 pt-2">
              {BOOK_INFO.reviewers.map((r) => (
                <div key={r.name} className="p-4 bg-[#FFFDF8] border border-[#E5D6BE] rounded-lg">
                  <p className="text-sm font-bold text-[#1F2937]">
                    {r.name} <span className="font-mono text-xs text-[#B45E09] font-normal">· {r.qualification}</span>
                  </p>
                  <p className="text-xs text-[#4B5563] mt-1">
                    {isAr ? r.experienceAr : r.experience}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#6B7280] pt-1">
              {isAr ? 'المراجع: ' : 'References: '}
              {BOOK_INFO.references.join(' · ')}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#B45E09]">
              {isAr ? 'سلسلة كناري الإنجليزية' : 'Kanari English Collection'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {KANARI_SERIES_CATALOG.map((book) => (
                <div
                  key={book.id}
                  className={`p-4 rounded-lg border ${
                    book.isCurrent
                      ? 'bg-[#FFF7DC] border-[#D97A1B]'
                      : 'bg-[#FFFDF8] border-[#E5D6BE]'
                  }`}
                >
                  <p className="text-sm font-bold text-[#1F2937]">{book.title}</p>
                  <p className="text-xs text-[#4B5563] mt-1">
                    {isAr ? book.subtitleAr : book.subtitle}
                  </p>
                </div>
              ))}
            </div>
            <p className="inline-flex items-center gap-2 text-xs font-mono text-[#4B5563] pt-1">
              <Phone className="w-3.5 h-3.5 text-[#D97A1B]" />
              {BOOK_INFO.phone} · {BOOK_INFO.author}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
