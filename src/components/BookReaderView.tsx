import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  List,
  Printer,
  QrCode,
  RectangleVertical,
  X,
  FileText,
  Headphones,
} from 'lucide-react';
import type { Lang } from '../types';
import {
  ALL_TOPICS,
  IDIOM_CHAPTERS,
  IDIOM_QUIZZES,
} from '../data/idiomsIndex';
import { getUnitCurriculum } from '../data/unitCurriculum';
import {
  GRAMMAR_PLUS_UNITS,
  UNIT_INTERCHANGE_ACTIVITIES,
} from '../data/interchangeExtras';
import { stopAllAudio, type AudioEngineMode } from '../lib/audio';
import BookPageRenderer, { type BookPageItem } from './BookPageRenderer';
import BookPdfViewer from './BookPdfViewer';
import QrCodeBadge from './QrCodeBadge';

interface BookReaderViewProps {
  lang: Lang;
  initialUnitOrPage?: { unitId?: string; page?: number };
  autoPrint?: boolean;
  onOpenTopicStudio: (topicId: string) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenExam: () => void;
}

export function buildTextbookPages(): BookPageItem[] {
  const pages: BookPageItem[] = [];
  let num = 1;

  // Front Matter — mirroring Interchange Fourth Edition Intro (cover, ii–vii)
  pages.push({
    id: 'cover',
    pageNum: num++,
    kind: 'cover',
    label: 'Cover — English Idioms Book 2',
    labelAr: 'الغلاف — التعبيرات الاصطلاحية (الجزء الثاني)',
  });
  pages.push({
    id: 'title-page',
    pageNum: num++,
    kind: 'title-page',
    label: 'Title Page',
    labelAr: 'صفحة العنوان',
  });
  pages.push({
    id: 'welcome',
    pageNum: num++,
    kind: 'welcome',
    label: 'Welcome & Digital Guide',
    labelAr: 'مرحباً بك والدليل الرقمي',
  });
  pages.push({
    id: 'acknowledgments',
    pageNum: num++,
    kind: 'acknowledgments',
    label: 'Acknowledgments & Reviewers',
    labelAr: 'الشكر والمراجعة العلمية',
  });
  pages.push({
    id: 'classroom-language',
    pageNum: num++,
    kind: 'classroom-language',
    label: 'Classroom Language',
    labelAr: 'عبارات الدراسة والحصة',
  });
  pages.push({
    id: 'plan-left',
    pageNum: num++,
    kind: 'plan-left',
    label: 'Plan of Book 2 (Part 1)',
    labelAr: 'خطة الكتاب (1)',
  });
  pages.push({
    id: 'plan-right',
    pageNum: num++,
    kind: 'plan-right',
    label: 'Plan of Book 2 (Part 2)',
    labelAr: 'خطة الكتاب (2)',
  });

  // Units 1–5 — exact Interchange rhythm
  IDIOM_CHAPTERS.forEach((chapter) => {
    const curriculum = getUnitCurriculum(chapter.id);
    pages.push({
      id: `opener-${chapter.id}`,
      pageNum: num++,
      kind: 'unit-opener',
      chapter,
      curriculum,
      label: `Unit ${chapter.number}: ${chapter.title}`,
      labelAr: `الوحدة ${chapter.number}: ${chapter.titleAr}`,
    });

    const chTopics = ALL_TOPICS.filter((t) => t.chapterId === chapter.id);
    chTopics.forEach((topic) => {
      pages.push({
        id: `topic-${topic.id}`,
        pageNum: num++,
        kind: 'topic',
        chapter,
        curriculum,
        topic,
        label: `Word Power · ${topic.title}`,
        labelAr: `التعبيرات · ${topic.titleAr}`,
      });
    });

    pages.push({
      id: `convo-${chapter.id}`,
      pageNum: num++,
      kind: 'conversation',
      chapter,
      curriculum,
      label: `Conversation & Listening · U${chapter.number}`,
      labelAr: `المحادثة والاستماع · وحدة ${chapter.number}`,
    });
    pages.push({
      id: `gram-pron-${chapter.id}`,
      pageNum: num++,
      kind: 'grammar-pronunciation',
      chapter,
      curriculum,
      label: `Grammar Focus & Pronunciation · U${chapter.number}`,
      labelAr: `القواعد والنطق · وحدة ${chapter.number}`,
    });
    pages.push({
      id: `reading-${chapter.id}`,
      pageNum: num++,
      kind: 'reading',
      chapter,
      curriculum,
      label: `Reading · U${chapter.number}`,
      labelAr: `القراءة · وحدة ${chapter.number}`,
    });
    pages.push({
      id: `speak-write-${chapter.id}`,
      pageNum: num++,
      kind: 'speaking-writing',
      chapter,
      curriculum,
      label: `Speaking & Writing · U${chapter.number}`,
      labelAr: `التحدّث والكتابة · وحدة ${chapter.number}`,
    });

    const chQuizzes = IDIOM_QUIZZES.filter((q) => q.chapterId === chapter.id);
    chQuizzes.forEach((quiz, qi) => {
      pages.push({
        id: `quiz-${quiz.id}`,
        pageNum: num++,
        kind: 'quiz',
        chapter,
        curriculum,
        quiz,
        showSelfAssessment: qi === 0,
        label: `${quiz.code} — Progress Check`,
        labelAr: `${quiz.code} — تقييم الوحدة`,
      });
    });
  });

  // Back Matter — Interchange Activities (5 pages)
  IDIOM_CHAPTERS.forEach((chapter) => {
    const activity = UNIT_INTERCHANGE_ACTIVITIES[chapter.id];
    if (activity) {
      pages.push({
        id: `interchange-${chapter.id}`,
        pageNum: num++,
        kind: 'interchange-activity',
        chapter,
        activity,
        label: `Interchange ${activity.number}: ${activity.title}`,
        labelAr: `نشاط ${activity.number}: ${activity.titleAr}`,
      });
    }
  });

  // Final Exam Model A (3 pages)
  pages.push({
    id: 'exam-1',
    pageNum: num++,
    kind: 'exam',
    part: 1,
    label: 'Final Exam — Parts A & B',
    labelAr: 'الاختبار النهائي — القسمان A و B',
  });
  pages.push({
    id: 'exam-2',
    pageNum: num++,
    kind: 'exam',
    part: 2,
    label: 'Final Exam — Parts C & D',
    labelAr: 'الاختبار النهائي — القسمان C و D',
  });
  pages.push({
    id: 'exam-3',
    pageNum: num++,
    kind: 'exam',
    part: 3,
    label: 'Final Exam — Parts E & F',
    labelAr: 'الاختبار النهائي — القسمان E و F',
  });

  // Grammar Plus (5 pages) + Answer Key + Back Cover
  GRAMMAR_PLUS_UNITS.forEach((gpUnit) => {
    pages.push({
      id: `gp-${gpUnit.chapterId}`,
      pageNum: num++,
      kind: 'grammar-plus',
      gpUnit,
      label: `Grammar Plus · Unit ${gpUnit.unitNumber}`,
      labelAr: `إضافات القواعد · وحدة ${gpUnit.unitNumber}`,
    });
  });

  pages.push({
    id: 'answer-key',
    pageNum: num++,
    kind: 'answer-key',
    label: 'Grammar Plus & Quiz Answer Key',
    labelAr: 'مفتاح الإجابات',
  });

  pages.push({
    id: 'back',
    pageNum: num++,
    kind: 'back',
    label: 'Back Cover & CEFR Guide',
    labelAr: 'الغلاف الخلفي ودليل المستويات',
  });

  return pages;
}

export default function BookReaderView({
  lang,
  initialUnitOrPage,
  autoPrint = false,
  onOpenTopicStudio,
  onOpenQuiz,
  onOpenExam,
}: BookReaderViewProps) {
  const isAr = lang === 'ar';
  const pages = useMemo(() => buildTextbookPages(), []);
  const unitOpenerPages = useMemo(() => {
    const map: Record<string, number> = {};
    pages.forEach((p) => {
      if (p.kind === 'unit-opener') map[p.chapter.id] = p.pageNum;
    });
    return map;
  }, [pages]);
  const total = pages.length;

  const resolveInitialPage = () => {
    if (initialUnitOrPage?.unitId) {
      const idx = pages.findIndex((p) => p.id === `opener-${initialUnitOrPage.unitId}`);
      if (idx >= 0) return idx + 1;
    }
    if (initialUnitOrPage?.page) {
      return Math.max(1, Math.min(total, initialUnitOrPage.page));
    }
    return 1;
  };

  const [page, setPage] = useState<number>(resolveInitialPage);
  const [inputVal, setInputVal] = useState<string>(String(resolveInitialPage()));
  const [spreadMode, setSpreadMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1120 : true
  );
  const [showToc, setShowToc] = useState<boolean>(false);
  const [tocTab, setTocTab] = useState<'pages' | 'tracks'>('pages');
  const [showQr, setShowQr] = useState<boolean>(false);

  const audioTracks = useMemo(() => {
    const tracks: Array<{ track: string; title: string; titleAr: string; pageNum: number; unit: number }> = [];
    const clPage = pages.find((p) => p.kind === 'classroom-language');
    if (clPage) {
      tracks.push({
        track: '0.01',
        title: 'Classroom Language',
        titleAr: 'عبارات الدراسة والحصة',
        pageNum: clPage.pageNum,
        unit: 0,
      });
    }
    IDIOM_CHAPTERS.forEach((ch) => {
      const opener = pages.find((p) => p.id === `opener-${ch.id}`);
      const convo = pages.find((p) => p.id === `convo-${ch.id}`);
      const gp = pages.find((p) => p.id === `gram-pron-${ch.id}`);
      const read = pages.find((p) => p.id === `reading-${ch.id}`);
      const sp = pages.find((p) => p.id === `speak-write-${ch.id}`);
      if (opener) tracks.push({ track: `${ch.number}.01`, title: `U${ch.number} Snapshot`, titleAr: `مقدمة وحدة ${ch.number}`, pageNum: opener.pageNum, unit: ch.number });
      if (convo) {
        tracks.push({ track: `${ch.number}.02`, title: `U${ch.number} Conversation`, titleAr: `محادثة وحدة ${ch.number}`, pageNum: convo.pageNum, unit: ch.number });
        tracks.push({ track: `${ch.number}.03`, title: `U${ch.number} Listening`, titleAr: `استماع وحدة ${ch.number}`, pageNum: convo.pageNum, unit: ch.number });
      }
      if (gp) {
        tracks.push({ track: `${ch.number}.04`, title: `U${ch.number} Grammar Focus`, titleAr: `قواعد وحدة ${ch.number}`, pageNum: gp.pageNum, unit: ch.number });
        tracks.push({ track: `${ch.number}.05`, title: `U${ch.number} Pronunciation`, titleAr: `نطق وحدة ${ch.number}`, pageNum: gp.pageNum, unit: ch.number });
      }
      if (read) tracks.push({ track: `${ch.number}.06`, title: `U${ch.number} Reading`, titleAr: `قراءة وحدة ${ch.number}`, pageNum: read.pageNum, unit: ch.number });
      if (sp) tracks.push({ track: `${ch.number}.07`, title: `U${ch.number} Speaking Model`, titleAr: `نموذج محادثة وحدة ${ch.number}`, pageNum: sp.pageNum, unit: ch.number });
    });
    return tracks;
  }, [pages]);
  const [showOriginalScan, setShowOriginalScan] = useState<boolean>(false);
  const [scanStartPage, setScanStartPage] = useState<number>(1);
  const [audioEngine, setAudioEngine] = useState<AudioEngineMode>('studio');
  const [audioRate, setAudioRate] = useState<number>(1);
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);
  const [turnKey, setTurnKey] = useState(0);

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const target = resolveInitialPage();
    setPage(target);
    setInputVal(String(target));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUnitOrPage?.unitId, initialUnitOrPage?.page]);

  useEffect(() => () => stopAllAudio(), []);

  const triggerFullBookPdf = () => {
    stopAllAudio();
    const prevTitle = document.title;
    document.title = 'KANARI-ENGLISH-IDIOMS-PART-2-B1-B2';
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
      }, 400);
    }, 180);
  };

  useEffect(() => {
    if (autoPrint && !showOriginalScan) {
      const t = setTimeout(() => triggerFullBookPdf(), 450);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint]);

  const visibleIndices = useMemo(() => {
    if (!spreadMode || page === 1) return [page - 1];
    const left = page % 2 === 0 ? page : page - 1;
    const right = left + 1;
    return right <= total ? [left - 1, right - 1] : [left - 1];
  }, [page, spreadMode, total]);

  const jumpTo = (target: number, dir?: 'next' | 'prev') => {
    stopAllAudio();
    const safe = Math.max(1, Math.min(total, target));
    if (safe === page) return;
    setTurnDir(dir ?? (safe > page ? 'next' : 'prev'));
    setTurnKey((k) => k + 1);
    setPage(safe);
    setInputVal(String(safe));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goNext = () => {
    if (visibleIndices[visibleIndices.length - 1] + 1 >= total) return;
    const next = !spreadMode || page === 1 ? page + 1 : visibleIndices[visibleIndices.length - 1] + 2;
    jumpTo(Math.min(total, next), 'next');
  };

  const goPrev = () => {
    if (visibleIndices[0] <= 0) return;
    if (!spreadMode) jumpTo(page - 1, 'prev');
    else if (visibleIndices[0] === 1) jumpTo(1, 'prev');
    else jumpTo(visibleIndices[0] - 1, 'prev');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showOriginalScan) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (showOriginalScan) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="bg-white border-b border-[#E5D6BE] px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#1F2937]">
            {isAr ? 'النسخة الممسوحة الأصلية (PDF)' : 'Original Scanned Book Reference (PDF)'}
          </span>
          <button
            type="button"
            onClick={() => setShowOriginalScan(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-md cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {isAr ? 'العودة للكتاب الموحّد' : 'Back to Student’s Book'}
          </button>
        </div>
        <BookPdfViewer
          lang={lang}
          initialPage={scanStartPage}
          onOpenTopic={onOpenTopicStudio}
          onOpenQuiz={onOpenQuiz}
          onOpenExam={onOpenExam}
        />
      </div>
    );
  }

  const activePageObj = pages[visibleIndices[0]];
  const atStart = visibleIndices[0] <= 0;
  const atEnd = visibleIndices[visibleIndices.length - 1] >= total - 1;
  const pct = ((visibleIndices[visibleIndices.length - 1] + 1) / total) * 100;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#EDE8E0] flex flex-col" dir="ltr">
      {/* FULL 85-PAGE STANDALONE A4 PRINT STACK (only rendered in print/PDF output) */}
      <div className="print-only-stack">
        {pages.map((p) => (
          <div key={`print-${p.id}`} className="a4-print-page">
            <BookPageRenderer
              item={p}
              totalPages={total}
              lang={lang}
              audioEngine={audioEngine}
              audioRate={audioRate}
              onJumpToPage={jumpTo}
              onOpenTopicStudio={onOpenTopicStudio}
              onOpenQuiz={onOpenQuiz}
              onOpenExam={onOpenExam}
              onOpenOriginalPdf={(pg) => {
                setScanStartPage(pg);
                setShowOriginalScan(true);
              }}
              unitOpenerPages={unitOpenerPages}
            />
          </div>
        ))}
      </div>

      {/* Screen Reader Shell */}
      <div className="screen-reader-only flex flex-col flex-1">
      {/* Clean Light Interchange Toolbar */}
      <div className="no-print bg-white border-b border-[#E5D6BE] px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowToc((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              showToc
                ? 'bg-[#D97A1B] text-white border-[#D97A1B]'
                : 'bg-white text-[#1F2937] border-[#E5D6BE] hover:border-[#D97A1B]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>{isAr ? 'الفهرس' : 'Contents'}</span>
          </button>
          <span className="hidden lg:inline text-xs text-[#6B7280] font-medium">
            {isAr ? `الطبعة الجديدة · ${total} صفحة` : `Student’s Book · ${total} pages`}
          </span>
        </div>

        {/* Center Page Turn Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = parseInt(inputVal, 10);
            if (!Number.isNaN(n)) jumpTo(n);
          }}
          className="flex items-center gap-1.5 text-xs"
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className="p-1.5 rounded-md border border-[#E5D6BE] hover:border-[#D97A1B] disabled:opacity-30 cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="number"
            min={1}
            max={total}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-12 py-1 text-center font-mono text-xs bg-[#FFFDF8] border border-[#E5D6BE] rounded-md tabular-nums"
          />
          <span className="font-mono text-[#6B7280] tabular-nums">
            {visibleIndices.length === 2
              ? `(${visibleIndices[0] + 1}–${visibleIndices[1] + 1}) `
              : ''}
            / {total}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            className="p-1.5 rounded-md border border-[#E5D6BE] hover:border-[#D97A1B] disabled:opacity-30 cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          <select
            value={audioEngine}
            onChange={(e) => setAudioEngine(e.target.value as AudioEngineMode)}
            className="hidden sm:block py-1.5 px-2 text-xs border border-[#E5D6BE] rounded-md bg-[#FFFDF8] text-[#1F2937]"
            aria-label="Audio engine"
          >
            <option value="studio">AI Voice</option>
            <option value="device">Fast Voice</option>
          </select>
          <select
            value={audioRate}
            onChange={(e) => setAudioRate(Number(e.target.value))}
            className="hidden sm:block py-1.5 px-2 text-xs font-mono border border-[#E5D6BE] rounded-md bg-[#FFFDF8] text-[#1F2937]"
            aria-label="Speed"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1.0×</option>
            <option value={1.2}>1.2×</option>
          </select>

          <button
            type="button"
            onClick={() => setSpreadMode((s) => !s)}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E5D6BE] rounded-md hover:border-[#D97A1B] cursor-pointer text-[#1F2937]"
          >
            {spreadMode ? (
              <Columns2 className="w-3.5 h-3.5 text-[#D97A1B]" />
            ) : (
              <RectangleVertical className="w-3.5 h-3.5 text-[#D97A1B]" />
            )}
            <span>{spreadMode ? 'Spread' : 'Single'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQr((v) => !v)}
            className="p-1.5 border border-[#E5D6BE] rounded-md hover:border-[#D97A1B] text-[#B45E09] cursor-pointer"
            title="Page QR Code"
          >
            <QrCode className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={triggerFullBookPdf}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-extrabold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-md cursor-pointer shadow-sm"
            title={`Download / Print ALL ${total} pages as standalone PDF`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'PDF كامل' : 'Full PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScanStartPage(1);
              setShowOriginalScan(true);
            }}
            className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E5D6BE] rounded-md text-[#4B5563] hover:border-[#D97A1B] cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isAr ? 'النسخة القديمة' : 'Original PDF'}</span>
          </button>
        </div>
      </div>

      {/* Main Drafting Desk */}
      <div className="relative flex-1 flex overflow-hidden">
        {showToc && (
          <aside className="no-print absolute lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-[#E5D6BE] flex flex-col shadow-xl lg:shadow-none shrink-0">
            <div className="px-4 py-3 border-b border-[#E5D6BE] bg-[#FFFDF5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#B45E09]">
                  {isAr ? 'محتويات الكتاب' : 'Student Book Contents'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowToc(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#F2E9D9] text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setTocTab('pages')}
                  className={`py-1 rounded-md cursor-pointer transition-colors ${
                    tocTab === 'pages' ? 'bg-white text-[#9A4A06] shadow-sm' : 'text-[#6B7280]'
                  }`}
                >
                  {isAr ? `الصفحات (${total})` : `Pages (${total})`}
                </button>
                <button
                  type="button"
                  onClick={() => setTocTab('tracks')}
                  className={`py-1 rounded-md cursor-pointer inline-flex items-center justify-center gap-1 transition-colors ${
                    tocTab === 'tracks' ? 'bg-white text-[#284E79] shadow-sm' : 'text-[#6B7280]'
                  }`}
                >
                  <Headphones className="w-3 h-3" />
                  {isAr ? `الصوتيات (${audioTracks.length})` : `Tracks (${audioTracks.length})`}
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {tocTab === 'tracks'
                ? audioTracks.map((tr) => (
                    <button
                      key={tr.track}
                      type="button"
                      onClick={() => {
                        jumpTo(tr.pageNum);
                        if (window.innerWidth < 1024) setShowToc(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md text-xs flex items-center justify-between gap-2 hover:bg-[#EAF2FB] text-[#1F2937] cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-[#EAF2FB] border border-[#9CB8D8] font-mono text-[10px] font-bold text-[#284E79] shrink-0">
                          {tr.track}
                        </span>
                        <span className="truncate">{isAr ? tr.titleAr : tr.title}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#9A4A06] tabular-nums shrink-0">
                        p.{tr.pageNum}
                      </span>
                    </button>
                  ))
                : pages.map((p) => {
                    const isActive = visibleIndices.includes(p.pageNum - 1);
                    const isSectionLead =
                      p.kind === 'unit-opener' ||
                      p.kind === 'plan-left' ||
                      p.kind === 'interchange-activity' ||
                      p.kind === 'grammar-plus' ||
                      p.kind === 'answer-key';
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          jumpTo(p.pageNum);
                          if (window.innerWidth < 1024) setShowToc(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-[#FFF4D6] text-[#7A3F05] font-bold'
                            : isSectionLead
                            ? 'bg-[#FFFBF0] text-[#1F2937] font-semibold hover:bg-[#FFF4D6]'
                            : 'hover:bg-slate-50 text-[#4B5563]'
                        }`}
                      >
                        <span className="truncate flex items-center gap-2">
                          {p.kind === 'unit-opener' && (
                            <span className="w-2 h-2 rounded-sm bg-[#D97A1B] shrink-0" />
                          )}
                          {p.kind === 'grammar-plus' && (
                            <span className="w-2 h-2 rounded-sm bg-[#3B6EA5] shrink-0" />
                          )}
                          {isAr ? p.labelAr : p.label}
                        </span>
                        <span className="font-mono text-[10px] text-[#9A4A06] tabular-nums shrink-0">
                          {p.pageNum}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </aside>
        )}

        {/* Open Textbook Surface */}
        <div
          className="flex-1 relative overflow-auto p-3 sm:p-6 lg:p-8 flex justify-center items-start"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) < 50) return;
            if (dx < 0) goNext();
            else goPrev();
          }}
        >
          <div
            key={turnKey}
            className={`w-full ${
              visibleIndices.length === 2 ? 'max-w-[1260px]' : 'max-w-[660px]'
            } ${
              turnDir === 'next' ? 'animate-turn-next' : turnDir === 'prev' ? 'animate-turn-prev' : ''
            }`}
          >
            {visibleIndices.length === 1 ? (
              <div className="rounded-xl overflow-hidden border border-[#D6C7AE] textbook-sheet">
                <BookPageRenderer
                  item={pages[visibleIndices[0]]}
                  totalPages={total}
                  lang={lang}
                  audioEngine={audioEngine}
                  audioRate={audioRate}
                  onJumpToPage={jumpTo}
                  onOpenTopicStudio={onOpenTopicStudio}
                  onOpenQuiz={onOpenQuiz}
                  onOpenExam={onOpenExam}
                  onOpenOriginalPdf={(p) => {
                    setScanStartPage(p);
                    setShowOriginalScan(true);
                  }}
                  unitOpenerPages={unitOpenerPages}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 rounded-xl overflow-hidden border border-[#D6C7AE] book-spread-shadow bg-white">
                <div className="book-page-left border-r border-[#D6C7AE]">
                  <BookPageRenderer
                    item={pages[visibleIndices[0]]}
                    totalPages={total}
                    lang={lang}
                    audioEngine={audioEngine}
                    audioRate={audioRate}
                    onJumpToPage={jumpTo}
                    onOpenTopicStudio={onOpenTopicStudio}
                    onOpenQuiz={onOpenQuiz}
                    onOpenExam={onOpenExam}
                    onOpenOriginalPdf={(p) => {
                      setScanStartPage(p);
                      setShowOriginalScan(true);
                    }}
                    unitOpenerPages={unitOpenerPages}
                  />
                </div>
                <div className="book-page-right">
                  <BookPageRenderer
                    item={pages[visibleIndices[1]]}
                    totalPages={total}
                    lang={lang}
                    audioEngine={audioEngine}
                    audioRate={audioRate}
                    onJumpToPage={jumpTo}
                    onOpenTopicStudio={onOpenTopicStudio}
                    onOpenQuiz={onOpenQuiz}
                    onOpenExam={onOpenExam}
                    onOpenOriginalPdf={(p) => {
                      setScanStartPage(p);
                      setShowOriginalScan(true);
                    }}
                    unitOpenerPages={unitOpenerPages}
                  />
                </div>
              </div>
            )}
          </div>

          {showQr && (
            <div className="no-print absolute top-4 right-4 z-30 bg-white border border-[#E5D6BE] rounded-xl shadow-xl p-4 w-60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1F2937]">QR · Page {page}</span>
                <button
                  type="button"
                  onClick={() => setShowQr(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <QrCodeBadge
                slug={
                  activePageObj.kind === 'topic'
                    ? activePageObj.topic.qrSlug
                    : activePageObj.kind === 'quiz'
                    ? activePageObj.quiz.qrSlug
                    : activePageObj.kind === 'unit-opener'
                    ? activePageObj.chapter.qrSlug
                    : 'kanari-ch1'
                }
                label={`Book Page ${page}`}
                size={132}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Scrubber Bar */}
      <div className="no-print bg-white border-t border-[#E5D6BE] px-4 sm:px-6 py-2.5 shrink-0">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-[#E5D6BE] rounded-md disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {isAr ? 'السابق' : 'Prev'}
          </button>
          <input
            type="range"
            min={1}
            max={total}
            value={page}
            onChange={(e) => jumpTo(Number(e.target.value))}
            className="flex-1 accent-[#D97A1B] cursor-pointer h-1.5"
            aria-label="Turn through book pages"
          />
          <span className="font-mono text-[11px] font-bold text-[#9A4A06] tabular-nums w-10 text-right">
            {Math.round(pct)}%
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-md disabled:opacity-30 cursor-pointer"
          >
            {isAr ? 'التالي' : 'Next'}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
