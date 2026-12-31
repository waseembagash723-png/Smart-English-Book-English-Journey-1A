import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  FileText,
  GraduationCap,
  Headphones,
  List,
  Maximize2,
  Minimize2,
  QrCode,
  RectangleVertical,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
  Award,
} from 'lucide-react';
import type { Lang } from '../types';
import {
  ALL_IDIOMS,
  ALL_TOPICS,
  BOOK_INFO,
  BOOK_PDF_URL,
  FINAL_EXAM_MODEL_A,
  IDIOM_CHAPTERS,
  IDIOM_QUIZZES,
} from '../data/idiomsIndex';
import { speakLine, stopAllAudio } from '../lib/audio';
import QrCodeBadge from './QrCodeBadge';

interface BookPdfViewerProps {
  lang: Lang;
  initialPage?: number;
  onOpenTopic?: (topicId: string) => void;
  onOpenQuiz?: (quizId: string) => void;
  onOpenExam?: () => void;
}

function getPageSrc(pageNum: number): string {
  return `/assets/kanari/pages/page-${String(pageNum).padStart(3, '0')}.jpg`;
}

export default function BookPdfViewer({
  lang,
  initialPage = 1,
  onOpenTopic,
  onOpenQuiz,
  onOpenExam,
}: BookPdfViewerProps) {
  const isAr = lang === 'ar';
  const total = BOOK_INFO.totalPdfPages;

  const [page, setPage] = useState<number>(() => Math.max(1, Math.min(total, initialPage)));
  const [inputVal, setInputVal] = useState<string>(String(Math.max(1, Math.min(total, initialPage))));
  const [spreadMode, setSpreadMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [zoom, setZoom] = useState<number>(1);
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);
  const [turnKey, setTurnKey] = useState<number>(0);
  const [showToc, setShowToc] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [speakingIdiomId, setSpeakingIdiomId] = useState<string | null>(null);

  const touchStartX = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    const safe = Math.max(1, Math.min(total, initialPage));
    setPage(safe);
    setInputVal(String(safe));
  }, [initialPage, total]);

  // Adjust visible spread pages: Page 1 (cover) is always standalone; after that (2,3), (4,5), ...
  const visiblePages = useMemo(() => {
    if (!spreadMode || page === 1) return [page];
    const left = page % 2 === 0 ? page : page - 1;
    const right = left + 1;
    return right <= total ? [left, right] : [left];
  }, [page, spreadMode, total]);

  // Preload adjacent pages for instantaneous flipping
  useEffect(() => {
    const last = visiblePages[visiblePages.length - 1];
    const first = visiblePages[0];
    [first - 2, first - 1, last + 1, last + 2].forEach((p) => {
      if (p >= 1 && p <= total) {
        const img = new Image();
        img.src = getPageSrc(p);
      }
    });
  }, [visiblePages, total]);

  const jumpTo = (target: number, dir?: 'next' | 'prev') => {
    const safe = Math.max(1, Math.min(total, target));
    if (safe === page) return;
    setTurnDir(dir ?? (safe > page ? 'next' : 'prev'));
    setTurnKey((k) => k + 1);
    setPage(safe);
    setInputVal(String(safe));
  };

  const goNext = () => {
    const step = spreadMode && page > 1 ? 2 : 1;
    const next = visiblePages[visiblePages.length - 1] + 1;
    if (next <= total) jumpTo(Math.min(total, page === 1 ? 2 : page + step), 'next');
  };

  const goPrev = () => {
    if (visiblePages[0] <= 1) return;
    if (!spreadMode) {
      jumpTo(page - 1, 'prev');
    } else if (visiblePages[0] === 2) {
      jumpTo(1, 'prev');
    } else {
      jumpTo(visiblePages[0] - 2, 'prev');
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape' && fullscreen) setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Touch swipe navigation on mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  // Detect matching interactive companions for the currently open page(s)
  const matchingTopics = useMemo(
    () => ALL_TOPICS.filter((t) => visiblePages.includes(t.pdfPage)),
    [visiblePages]
  );
  const matchingIdioms = useMemo(() => {
    if (matchingTopics.length === 0) return [];
    const topicIds = new Set(matchingTopics.map((t) => t.id));
    return ALL_IDIOMS.filter((item) => topicIds.has(item.topicId)).slice(0, 8);
  }, [matchingTopics]);
  const matchingQuizzes = useMemo(
    () => IDIOM_QUIZZES.filter((q) => visiblePages.includes(q.pdfPage)),
    [visiblePages]
  );
  const isExamPage = visiblePages.some((p) => p >= 104 && p <= 106);

  const handlePlayIdiom = async (id: string, idiomText: string) => {
    if (speakingIdiomId === id) {
      stopAllAudio();
      setSpeakingIdiomId(null);
      return;
    }
    setSpeakingIdiomId(id);
    try {
      await speakLine({ text: idiomText, engine: 'studio' });
    } finally {
      setSpeakingIdiomId((cur) => (cur === id ? null : cur));
    }
  };

  const bookmarks = [
    { label: isAr ? 'الغلاف الأمامي' : 'Front Cover', page: 1 },
    { label: isAr ? 'فهرس المحتويات' : 'Table of Contents', page: 2 },
    { label: isAr ? 'المراجعة والمصادر' : 'Reviewers & Credits', page: 3 },
    { label: isAr ? 'مقدمة الكتاب' : 'Introduction', page: 4 },
    ...IDIOM_CHAPTERS.map((ch) => ({
      label: isAr ? `الفصل ${ch.number}: ${ch.titleAr}` : `Ch. ${ch.number}: ${ch.title}`,
      page: ch.pdfStartPage,
    })),
    ...IDIOM_QUIZZES.map((q) => ({
      label: `${q.code} — ${isAr ? q.titleAr : q.title}`,
      page: q.pdfPage,
    })),
    { label: isAr ? 'الاختبار النهائي (نموذج أ)' : 'Final Exam — Model A', page: FINAL_EXAM_MODEL_A.pdfStartPage },
    { label: isAr ? 'صفحة التواصل QR' : 'Kanari Contact QR', page: 107 },
    { label: isAr ? 'سلسلة كناري الإنجليزية' : 'Kanari Series Catalog', page: 108 },
  ];

  const progressPct = (visiblePages[visiblePages.length - 1] / total) * 100;
  const atStart = visiblePages[0] <= 1;
  const atEnd = visiblePages[visiblePages.length - 1] >= total;

  return (
    <div
      ref={containerRef}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 bg-[#081731] flex flex-col overflow-hidden'
          : 'min-h-[calc(100vh-4rem)] bg-[#0B1E3F] text-white flex flex-col'
      }
      dir="ltr"
    >
      {/* ============ TOP BOOK READER TOOLBAR ============ */}
      <div className="bg-[#081731] border-b border-[#C9972C]/30 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Left: TOC + Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setShowToc((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer shrink-0 ${
              showToc
                ? 'bg-[#DFB451] text-[#0B1E3F] border-[#DFB451]'
                : 'bg-white/5 text-white border-white/20 hover:border-[#DFB451]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>{isAr ? 'الفهرس' : 'Contents'}</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-xs text-white/85 truncate">
            <BookOpen className="w-3.5 h-3.5 text-[#DFB451] shrink-0" />
            <span className="font-display font-medium truncate">
              English Idioms — Part 2
            </span>
          </div>
        </div>

        {/* Center: Page Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = parseInt(inputVal, 10);
            if (!Number.isNaN(parsed)) jumpTo(parsed);
          }}
          className="flex items-center gap-2 text-xs"
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className="p-1.5 rounded bg-white/5 border border-white/15 hover:border-[#DFB451] disabled:opacity-30 cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4 text-white" />
          </button>
          <div className="flex items-center gap-1.5 font-mono tabular-nums">
            <input
              type="number"
              min={1}
              max={total}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-12 text-center py-1 px-1.5 bg-[#0B1E3F] border border-[#C9972C]/50 rounded text-[#DFB451] text-xs focus:outline-none focus:border-[#DFB451]"
              aria-label="Page number"
            />
            <span className="text-white/60">
              {visiblePages.length === 2 ? `(${visiblePages[0]}–${visiblePages[1]})` : ''} / {total}
            </span>
          </div>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            className="p-1.5 rounded bg-white/5 border border-white/15 hover:border-[#DFB451] disabled:opacity-30 cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
        </form>

        {/* Right: Spread / Zoom / QR / Download */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSpreadMode((s) => !s)}
            title={spreadMode ? 'Switch to single page' : 'Switch to two-page book spread'}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white/5 border border-white/20 hover:border-[#DFB451] rounded-md text-white/90 cursor-pointer"
          >
            {spreadMode ? (
              <>
                <Columns2 className="w-3.5 h-3.5 text-[#DFB451]" />
                <span>{isAr ? 'صفحتان' : 'Spread'}</span>
              </>
            ) : (
              <>
                <RectangleVertical className="w-3.5 h-3.5 text-[#DFB451]" />
                <span>{isAr ? 'صفحة' : 'Single'}</span>
              </>
            )}
          </button>

          <div className="hidden md:flex items-center border border-white/20 rounded-md overflow-hidden bg-white/5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 hover:bg-white/10 cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5 text-white/85" />
            </button>
            <span className="px-2 font-mono text-[11px] text-[#DFB451] tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 hover:bg-white/10 cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5 text-white/85" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowQrModal((v) => !v)}
            className="p-1.5 bg-white/5 border border-white/20 hover:border-[#DFB451] rounded-md text-[#DFB451] cursor-pointer"
            title={isAr ? 'رمز QR للصفحة' : 'Page QR Code'}
          >
            <QrCode className="w-4 h-4" />
          </button>

          <a
            href={BOOK_PDF_URL}
            download="Kanari-English-Idioms-Part-2.pdf"
            className="p-1.5 bg-white/5 border border-white/20 hover:border-[#DFB451] rounded-md text-white/85 hover:text-[#DFB451]"
            title={isAr ? 'تحميل الكتاب PDF' : 'Download full PDF'}
          >
            <Download className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="p-1.5 bg-white/5 border border-white/20 hover:border-[#DFB451] rounded-md text-white/85 hover:text-[#DFB451] cursor-pointer"
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen reading'}
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ============ MAIN READING DESK WITH OPEN BOOK ============ */}
      <div className="relative flex-1 flex overflow-hidden min-h-[540px]">
        {/* Collapsible Book Contents Drawer */}
        {showToc && (
          <aside className="absolute sm:static inset-y-0 left-0 z-30 w-72 bg-[#081731] border-r border-[#C9972C]/30 flex flex-col shadow-2xl shrink-0">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DFB451]">
                {isAr ? 'أبواب الكتاب' : 'Book Contents'}
              </span>
              <button
                type="button"
                onClick={() => setShowToc(false)}
                className="p-1 text-white/60 hover:text-white cursor-pointer"
                aria-label="Close contents"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {bookmarks.map((bm) => {
                const active = visiblePages.includes(bm.page);
                return (
                  <button
                    key={`${bm.label}-${bm.page}`}
                    type="button"
                    onClick={() => {
                      jumpTo(bm.page);
                      if (window.innerWidth < 640) setShowToc(false);
                    }}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C9972C]/20 border border-[#DFB451]/50 text-[#DFB451]'
                        : 'hover:bg-white/5 text-white/85 border border-transparent'
                    }`}
                  >
                    <img
                      src={getPageSrc(bm.page)}
                      alt=""
                      loading="lazy"
                      className="w-9 h-12 object-cover rounded-sm border border-white/20 shrink-0 bg-white"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate">{bm.label}</p>
                      <p className="font-mono text-[10px] opacity-65 tabular-nums mt-0.5">
                        Page {bm.page}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Reading Desk Canvas */}
        <div
          className="flex-1 relative flex items-center justify-center overflow-auto p-3 sm:p-6 lg:p-8"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 50% 42%, #16305C 0%, #0B1E3F 58%, #061124 100%)',
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Floating Left Turn Button */}
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            aria-label="Previous book page"
            className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#081731]/85 border border-[#C9972C]/45 text-[#DFB451] hover:bg-[#DFB451] hover:text-[#0B1E3F] disabled:opacity-20 disabled:cursor-not-allowed transition-colors shadow-lg cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* The Open Physical Book */}
          <div
            key={turnKey}
            className={`relative flex items-stretch justify-center select-none ${
              turnDir === 'next'
                ? 'animate-turn-next'
                : turnDir === 'prev'
                ? 'animate-turn-prev'
                : ''
            }`}
            style={{
              transform: zoom !== 1 ? `scale(${zoom})` : undefined,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease',
            }}
          >
            {/* Outer book cover backing + realistic paper edges */}
            <div className="relative bg-[#07142B] p-1.5 sm:p-2.5 rounded-lg border border-[#C9972C]/55 book-spread-shadow flex items-stretch">
              {visiblePages.length === 1 ? (
                <div className="relative bg-white rounded-[3px] overflow-hidden">
                  <img
                    src={getPageSrc(visiblePages[0])}
                    alt={`English Idioms Part 2 — Page ${visiblePages[0]}`}
                    className="block max-h-[68vh] sm:max-h-[73vh] w-auto max-w-[90vw] object-contain bg-white"
                  />
                  {/* Subtle right-side stacked paper thickness on front cover */}
                  {visiblePages[0] === 1 && (
                    <div className="hidden sm:block absolute top-0 bottom-0 right-0 w-2 bg-gradient-to-l from-[#e7decb] via-white to-transparent pointer-events-none" />
                  )}
                  {/* Tap left/right edges to turn */}
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={atStart}
                    aria-label="Turn back"
                    className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize disabled:cursor-default"
                  />
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={atEnd}
                    aria-label="Turn forward"
                    className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize disabled:cursor-default"
                  />
                </div>
              ) : (
                <div className="relative flex items-stretch bg-white rounded-[3px] overflow-hidden">
                  {/* Left Page */}
                  <div className="relative bg-white book-page-left border-r border-[#d9ceb8]">
                    <img
                      src={getPageSrc(visiblePages[0])}
                      alt={`English Idioms Part 2 — Page ${visiblePages[0]}`}
                      className="block max-h-[71vh] w-auto max-w-[42vw] object-contain"
                    />
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={atStart}
                      aria-label="Previous spread"
                      className="absolute inset-0 cursor-w-resize disabled:cursor-default"
                    />
                    <span className="absolute bottom-2 left-3 text-[10px] font-mono text-[#0B1E3F]/50 bg-white/80 px-1.5 py-0.5 rounded tabular-nums pointer-events-none">
                      {visiblePages[0]}
                    </span>
                  </div>

                  {/* Center Spine Crease */}
                  <div className="w-[3px] bg-gradient-to-r from-[#0B1E3F]/30 via-[#0B1E3F]/55 to-[#0B1E3F]/30 shrink-0 pointer-events-none" />

                  {/* Right Page */}
                  <div className="relative bg-white book-page-right">
                    <img
                      src={getPageSrc(visiblePages[1])}
                      alt={`English Idioms Part 2 — Page ${visiblePages[1]}`}
                      className="block max-h-[71vh] w-auto max-w-[42vw] object-contain"
                    />
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={atEnd}
                      aria-label="Next spread"
                      className="absolute inset-0 cursor-e-resize disabled:cursor-default"
                    />
                    <span className="absolute bottom-2 right-3 text-[10px] font-mono text-[#0B1E3F]/50 bg-white/80 px-1.5 py-0.5 rounded tabular-nums pointer-events-none">
                      {visiblePages[1]}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Right Turn Button */}
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            aria-label="Next book page"
            className="hidden sm:flex items-center justify-center absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#081731]/85 border border-[#C9972C]/45 text-[#DFB451] hover:bg-[#DFB451] hover:text-[#0B1E3F] disabled:opacity-20 disabled:cursor-not-allowed transition-colors shadow-lg cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Optional QR Popover */}
          {showQrModal && (
            <div className="absolute top-4 right-4 z-30 bg-white text-[#0B1E3F] rounded-xl border-2 border-[#C9972C] p-4 shadow-2xl w-64 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  {isAr ? `رمز صفحة ${page}` : `QR for Page ${page}`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  className="p-1 text-[#0B1E3F]/60 hover:text-[#0B1E3F] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <QrCodeBadge
                slug={
                  matchingQuizzes[0]?.qrSlug ||
                  matchingTopics[0]?.qrSlug ||
                  (isExamPage ? FINAL_EXAM_MODEL_A.qrSlug : `kanari-page-${page}`)
                }
                label={`Book PDF Page ${page}`}
                size={140}
              />
            </div>
          )}
        </div>
      </div>

      {/* ============ BOTTOM PAGE SCRUBBER & INTERACTIVE COMPANION BAR ============ */}
      <div className="bg-[#081731] border-t border-[#C9972C]/30 px-4 sm:px-6 py-3 space-y-2.5 shrink-0">
        {/* Companion Interactive Shortcuts for Current Page(s) */}
        {(matchingTopics.length > 0 || matchingQuizzes.length > 0 || isExamPage) && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-white/60 me-1">
                {isAr ? 'مرتبط بهذه الصفحة:' : 'Interactive companion:'}
              </span>
              {matchingTopics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onOpenTopic?.(topic.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#DFB451] hover:bg-[#C9972C] text-[#0B1E3F] font-semibold rounded-md cursor-pointer transition-colors"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  {isAr ? `استمع وتدرّب: ${topic.titleAr}` : `Audio & Flashcards: ${topic.title}`}
                </button>
              ))}
              {matchingQuizzes.map((quiz) => (
                <button
                  key={quiz.id}
                  type="button"
                  onClick={() => onOpenQuiz?.(quiz.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C9972C]/20 hover:bg-[#DFB451] text-[#DFB451] hover:text-[#0B1E3F] border border-[#DFB451]/50 font-semibold rounded-md cursor-pointer transition-colors"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  {isAr ? `ابدأ ${quiz.code} تفاعلياً` : `Take Interactive ${quiz.code}`}
                </button>
              ))}
              {isExamPage && (
                <button
                  type="button"
                  onClick={() => onOpenExam?.()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#DFB451] hover:bg-[#C9972C] text-[#0B1E3F] font-semibold rounded-md cursor-pointer transition-colors"
                >
                  <Award className="w-3.5 h-3.5" />
                  {isAr ? 'افتح الاختبار النهائي التفاعلي (30 درجة)' : 'Open Interactive Final Exam (30 Marks)'}
                </button>
              )}
            </div>
            {matchingIdioms.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                <span className="text-white/50 me-0.5">
                  {isAr ? 'استمع مباشرة:' : 'Tap to hear:'}
                </span>
                {matchingIdioms.map((item) => {
                  const active = speakingIdiomId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePlayIdiom(item.id, item.idiom)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#DFB451] text-[#0B1E3F] border-[#DFB451] font-semibold'
                          : 'bg-white/5 text-white/85 border-white/15 hover:border-[#DFB451] hover:text-[#DFB451]'
                      }`}
                      title={item.meaningAr}
                    >
                      <Volume2 className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[180px]">{item.idiom}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Scrubber Slider & Mobile Turn Buttons */}
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white/10 text-white rounded disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            {isAr ? 'السابق' : 'Prev'}
          </button>

          <span className="hidden sm:inline font-mono text-[11px] text-white/55 tabular-nums w-8">
            1
          </span>
          <input
            type="range"
            min={1}
            max={total}
            value={page}
            onChange={(e) => jumpTo(Number(e.target.value))}
            className="flex-1 accent-[#DFB451] cursor-pointer h-1.5"
            aria-label="Scrub through book pages"
          />
          <span className="hidden sm:inline font-mono text-[11px] text-[#DFB451] tabular-nums w-12 text-right">
            {Math.round(progressPct)}%
          </span>

          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#DFB451] text-[#0B1E3F] font-semibold rounded disabled:opacity-30 cursor-pointer"
          >
            {isAr ? 'التالي' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </button>

          <a
            href={`${BOOK_PDF_URL}#page=${page}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1 text-[11px] text-white/65 hover:text-[#DFB451] whitespace-nowrap"
          >
            <FileText className="w-3 h-3" />
            PDF
          </a>
        </div>
      </div>
    </div>
  );
}
