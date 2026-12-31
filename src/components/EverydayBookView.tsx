import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  EyeOff,
  Headphones,
  List,
  MessageSquare,
  Printer,
  QrCode,
  RectangleVertical,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { Lang } from '../types';
import type {
  EverydayConversation,
  EverydayGrammarRefItem,
  EverydayProgressCheck,
  EverydayUnit,
  EverydayWordItem,
} from '../data/everydayTypes';
import {
  ENGLISH_LEARNING_TIPS,
  EVERYDAY_GRAMMAR_REF,
  EVERYDAY_PROGRESS_CHECKS,
  PRONUNCIATION_GUIDE,
} from '../data/everydayBackMatter';
import {
  EVERYDAY_BOOK_META,
  EVERYDAY_UNITS,
  getEverydayUnitArt,
  getEverydayVocabAlphabetical,
  getEverydayVocabByCategory,
} from '../data/everydayIndex';
import {
  playConversationSequence,
  speakLine,
  stopAllAudio,
  type AudioEngineMode,
} from '../lib/audio';
import {
  AudioTrackBadge,
  GrammarFocusBox,
  InterchangeSectionHeader,
  InterchangeTipBox,
  InterchangeTopRibbon,
  InterchangeUnitHeading,
} from './InterchangeUI';
import QrCodeBadge from './QrCodeBadge';

type EverydayPageItem =
  | { id: string; pageNum: number; kind: 'cover'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'inside-cover'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'welcome'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'how-to-use'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'toc-1'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'toc-2'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'objectives'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p1'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p2'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p3'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p4'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p5'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p6'; unit: EverydayUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'progress-check'; check: EverydayProgressCheck; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'activities'; units: EverydayUnit[]; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-ref'; items: EverydayGrammarRefItem[]; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'vocab-alpha'; items: Array<EverydayWordItem & { unitNumber: number }>; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'vocab-cat'; categories: Array<[string, Array<EverydayWordItem & { unitNumber: number }>]>; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'pronunciation-ref'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'audio-scripts'; units: EverydayUnit[]; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'answer-key'; units: EverydayUnit[]; checks: EverydayProgressCheck[]; part: number; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'final-tips'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'credits'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'back-cover'; label: string; labelAr: string };

function buildEverydayPages(): EverydayPageItem[] {
  const pages: EverydayPageItem[] = [];
  let n = 1;

  // Front Matter (7 pages)
  pages.push({ id: 'cover', pageNum: n++, kind: 'cover', label: 'Front Cover', labelAr: 'الغلاف الأمامي' });
  pages.push({ id: 'inside-cover', pageNum: n++, kind: 'inside-cover', label: 'Inside Cover & Credits', labelAr: 'الغلاف الداخلي' });
  pages.push({ id: 'welcome', pageNum: n++, kind: 'welcome', label: 'Welcome to the Course', labelAr: 'مرحباً بك في الدورة' });
  pages.push({ id: 'how-to-use', pageNum: n++, kind: 'how-to-use', label: 'How to Use This Book', labelAr: 'كيف تستخدم الكتاب' });
  pages.push({ id: 'toc-1', pageNum: n++, kind: 'toc-1', label: 'Table of Contents (Units 1–8)', labelAr: 'فهرس المحتويات (1–8)' });
  pages.push({ id: 'toc-2', pageNum: n++, kind: 'toc-2', label: 'Table of Contents (Units 9–16)', labelAr: 'فهرس المحتويات (9–16)' });
  pages.push({ id: 'objectives', pageNum: n++, kind: 'objectives', label: 'Course Learning Objectives', labelAr: 'أهداف الدورة' });

  // 16 Units (6 pages each) + 8 Progress Checks (after every 2 units)
  EVERYDAY_UNITS.forEach((unit) => {
    pages.push({ id: `${unit.id}-p1`, pageNum: n++, kind: 'unit-p1', unit, label: `Unit ${unit.number}: ${unit.title}`, labelAr: `الوحدة ${unit.number}: ${unit.titleAr}` });
    pages.push({ id: `${unit.id}-p2`, pageNum: n++, kind: 'unit-p2', unit, label: `U${unit.number} Conversations`, labelAr: `و${unit.number} المحادثات` });
    pages.push({ id: `${unit.id}-p3`, pageNum: n++, kind: 'unit-p3', unit, label: `U${unit.number} Grammar Focus`, labelAr: `و${unit.number} القواعد` });
    pages.push({ id: `${unit.id}-p4`, pageNum: n++, kind: 'unit-p4', unit, label: `U${unit.number} Pronunciation & Word Power`, labelAr: `و${unit.number} النطق والمفردات` });
    pages.push({ id: `${unit.id}-p5`, pageNum: n++, kind: 'unit-p5', unit, label: `U${unit.number} Listening & Speaking`, labelAr: `و${unit.number} الاستماع والتحدث` });
    pages.push({ id: `${unit.id}-p6`, pageNum: n++, kind: 'unit-p6', unit, label: `U${unit.number} Reading, Writing & Activity`, labelAr: `و${unit.number} القراءة والكتابة والنشاط` });

    if (unit.number % 2 === 0) {
      const check = EVERYDAY_PROGRESS_CHECKS.find((c) => c.number === unit.number / 2);
      if (check) {
        pages.push({
          id: `check-${check.number}`,
          pageNum: n++,
          kind: 'progress-check',
          check,
          label: `Progress Check ${check.number} (${check.unitsCovered})`,
          labelAr: `مراجعة التقدم ${check.number} (${check.unitsCovered})`,
        });
      }
    }
  });

  // Back Matter: 16 Interactive Activities (4 pages)
  for (let i = 0; i < 4; i++) {
    const slice = EVERYDAY_UNITS.slice(i * 4, i * 4 + 4);
    pages.push({
      id: `activities-${i + 1}`,
      pageNum: n++,
      kind: 'activities',
      units: slice,
      part: i + 1,
      label: `Communication Activities (${slice[0].number}–${slice[slice.length - 1].number})`,
      labelAr: `الأنشطة التفاعلية (${slice[0].number}–${slice[slice.length - 1].number})`,
    });
  }

  // Grammar Reference (26 topics across 5 pages: 6, 5, 5, 5, 5)
  const gramChunks = [
    EVERYDAY_GRAMMAR_REF.slice(0, 6),
    EVERYDAY_GRAMMAR_REF.slice(6, 11),
    EVERYDAY_GRAMMAR_REF.slice(11, 16),
    EVERYDAY_GRAMMAR_REF.slice(16, 21),
    EVERYDAY_GRAMMAR_REF.slice(21, 26),
  ];
  gramChunks.forEach((items, idx) => {
    pages.push({
      id: `grammar-ref-${idx + 1}`,
      pageNum: n++,
      kind: 'grammar-ref',
      items,
      part: idx + 1,
      label: `Grammar Reference (#${items[0].number}–#${items[items.length - 1].number})`,
      labelAr: `مرجع القواعد (#${items[0].number}–#${items[items.length - 1].number})`,
    });
  });

  // Vocabulary Reference — Alphabetical (2 pages)
  const allVocab = getEverydayVocabAlphabetical();
  const midAlpha = Math.ceil(allVocab.length / 2);
  pages.push({
    id: 'vocab-alpha-1',
    pageNum: n++,
    kind: 'vocab-alpha',
    items: allVocab.slice(0, midAlpha),
    part: 1,
    label: 'Vocabulary Index A–Z (Part 1)',
    labelAr: 'مسرد المفردات أبجدياً (1)',
  });
  pages.push({
    id: 'vocab-alpha-2',
    pageNum: n++,
    kind: 'vocab-alpha',
    items: allVocab.slice(midAlpha),
    part: 2,
    label: 'Vocabulary Index A–Z (Part 2)',
    labelAr: 'مسرد المفردات أبجدياً (2)',
  });

  // Vocabulary Reference — Categorized (2 pages)
  const catEntries = Object.entries(getEverydayVocabByCategory());
  const midCat = Math.ceil(catEntries.length / 2);
  pages.push({
    id: 'vocab-cat-1',
    pageNum: n++,
    kind: 'vocab-cat',
    categories: catEntries.slice(0, midCat),
    part: 1,
    label: 'Vocabulary by Category (Part 1)',
    labelAr: 'المفردات حسب التصنيف (1)',
  });
  pages.push({
    id: 'vocab-cat-2',
    pageNum: n++,
    kind: 'vocab-cat',
    categories: catEntries.slice(midCat),
    part: 2,
    label: 'Vocabulary by Category (Part 2)',
    labelAr: 'المفردات حسب التصنيف (2)',
  });

  // Pronunciation Reference (1 page)
  pages.push({
    id: 'pronunciation-ref',
    pageNum: n++,
    kind: 'pronunciation-ref',
    label: 'Pronunciation Reference',
    labelAr: 'مرجع النطق والصوتيات',
  });

  // Audio Production Plan & Scripts (4 pages, 4 units each)
  for (let i = 0; i < 4; i++) {
    const slice = EVERYDAY_UNITS.slice(i * 4, i * 4 + 4);
    pages.push({
      id: `audio-scripts-${i + 1}`,
      pageNum: n++,
      kind: 'audio-scripts',
      units: slice,
      part: i + 1,
      label: `Audio Plan & Scripts (U${slice[0].number}–U${slice[slice.length - 1].number})`,
      labelAr: `نصوص الصوتيات (و${slice[0].number}–و${slice[slice.length - 1].number})`,
    });
  }

  // Complete Answer Key (4 pages: 4 units + 2 progress checks each)
  for (let i = 0; i < 4; i++) {
    const sliceU = EVERYDAY_UNITS.slice(i * 4, i * 4 + 4);
    const sliceC = EVERYDAY_PROGRESS_CHECKS.slice(i * 2, i * 2 + 2);
    pages.push({
      id: `answer-key-${i + 1}`,
      pageNum: n++,
      kind: 'answer-key',
      units: sliceU,
      checks: sliceC,
      part: i + 1,
      label: `Answer Key (U${sliceU[0].number}–U${sliceU[sliceU.length - 1].number})`,
      labelAr: `مفتاح الإجابات (و${sliceU[0].number}–و${sliceU[sliceU.length - 1].number})`,
    });
  }

  // Final Self-Assessment & Tips, Credits, Back Cover (3 pages)
  pages.push({ id: 'final-tips', pageNum: n++, kind: 'final-tips', label: 'Final Self-Assessment & Tips', labelAr: 'التقييم الذاتي ونصائح التعلم' });
  pages.push({ id: 'credits', pageNum: n++, kind: 'credits', label: 'Acknowledgments & Credits', labelAr: 'الشكر والاعتمادات' });
  pages.push({ id: 'back-cover', pageNum: n++, kind: 'back-cover', label: 'Back Cover', labelAr: 'الغلاف الخلفي' });

  return pages;
}

interface EverydayBookViewProps {
  lang: Lang;
  initialUnitNumber?: number;
  autoPrint?: boolean;
  onBackToLibrary: () => void;
  onOpenTutor?: (context: { title: string; topic: string; idioms: string[]; summary: string }) => void;
}

export default function EverydayBookView({
  lang,
  initialUnitNumber,
  autoPrint = false,
  onBackToLibrary,
  onOpenTutor,
}: EverydayBookViewProps) {
  const isAr = lang === 'ar';
  const pages = useMemo(() => buildEverydayPages(), []);
  const total = pages.length;

  const unitStartPages = useMemo(() => {
    const map: Record<number, number> = {};
    pages.forEach((p) => {
      if (p.kind === 'unit-p1') map[p.unit.number] = p.pageNum;
    });
    return map;
  }, [pages]);

  const checkStartPages = useMemo(() => {
    const map: Record<number, number> = {};
    pages.forEach((p) => {
      if (p.kind === 'progress-check') map[p.check.number] = p.pageNum;
    });
    return map;
  }, [pages]);

  const sectionStart = useMemo(() => {
    const get = (id: string) => pages.find((p) => p.id === id)?.pageNum ?? 1;
    return {
      objectives: get('objectives'),
      activities: get('activities-1'),
      grammarRef: get('grammar-ref-1'),
      vocabAlpha: get('vocab-alpha-1'),
      vocabCat: get('vocab-cat-1'),
      pronRef: get('pronunciation-ref'),
      audioScripts: get('audio-scripts-1'),
      answerKey: get('answer-key-1'),
      finalTips: get('final-tips'),
      credits: get('credits'),
    };
  }, [pages]);

  const initialPage = useMemo(() => {
    if (initialUnitNumber && unitStartPages[initialUnitNumber]) {
      return unitStartPages[initialUnitNumber];
    }
    return 1;
  }, [initialUnitNumber, unitStartPages]);

  const [page, setPage] = useState(initialPage);
  const [inputVal, setInputVal] = useState(String(initialPage));
  const [spreadMode, setSpreadMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1120 : true
  );
  const [showToc, setShowToc] = useState(false);
  const [tocTab, setTocTab] = useState<'pages' | 'units' | 'audio'>('units');
  const [showQr, setShowQr] = useState(false);
  const [audioEngine, setAudioEngine] = useState<AudioEngineMode>('studio');
  const [audioRate, setAudioRate] = useState<number>(1);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [hideScriptMap, setHideScriptMap] = useState<Record<string, boolean>>({});
  const [showArMap, setShowArMap] = useState<Record<string, boolean>>({});
  const [showKeyMap, setShowKeyMap] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [selfAssess, setSelfAssess] = useState<Record<string, number>>({});
  const [printAllReady, setPrintAllReady] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setPage(initialPage);
    setInputVal(String(initialPage));
  }, [initialPage]);

  useEffect(() => () => stopAllAudio(), []);

  const triggerFullBookPdf = () => {
    stopAllAudio();
    const prevTitle = document.title;
    document.title = EVERYDAY_BOOK_META.pdfFilename;
    setPrintAllReady(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
        setPrintAllReady(false);
      }, 400);
    }, 200);
  };

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => triggerFullBookPdf(), 450);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint]);

  const goTo = (next: number) => {
    const clamped = Math.max(1, Math.min(total, next));
    setPage(clamped);
    setInputVal(String(clamped));
  };

  const stepSize = spreadMode ? (page === 1 ? 1 : 2) : 1;
  const goNext = () => goTo(page + stepSize);
  const goPrev = () => goTo(page - (spreadMode && page > 2 ? 2 : 1));

  const leftPage = pages[page - 1];
  const rightPage =
    spreadMode && page > 1 && page < total ? pages[page] : null;

  const activeUnit: EverydayUnit = useMemo(() => {
    if (leftPage && 'unit' in leftPage) return leftPage.unit;
    if (leftPage && leftPage.kind === 'progress-check') {
      return EVERYDAY_UNITS[leftPage.check.unitNumbers[0] - 1];
    }
    return EVERYDAY_UNITS[0];
  }, [leftPage]);

  const playOneLine = async (key: string, text: string, gender: 'M' | 'F' = 'F') => {
    if (playingKey === key) {
      stopAllAudio();
      setPlayingKey(null);
      setActiveLineId(null);
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    try {
      await speakLine({
        text,
        voice: gender === 'M' ? 'Puck' : 'Zephyr',
        rate: audioRate,
        engine: audioEngine,
      });
    } finally {
      setPlayingKey(null);
    }
  };

  const playDialogue = async (
    key: string,
    lines: Array<{ speaker: string; gender: 'M' | 'F'; text: string }>
  ) => {
    if (playingKey === key) {
      stopAllAudio();
      setPlayingKey(null);
      setActiveLineId(null);
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    try {
      await playConversationSequence({
        lines: lines.map((l, idx) => ({
          id: `${key}-l${idx}`,
          speaker: l.speaker,
          text: l.text,
          voice: l.gender === 'M' ? 'Puck' : 'Zephyr',
        })),
        rate: audioRate,
        engine: audioEngine,
        onActiveLine: (id) => setActiveLineId(id),
      });
    } finally {
      setPlayingKey(null);
      setActiveLineId(null);
    }
  };

  const renderFooter = (pNum: number, runningTitle: string, isPrint: boolean) => (
    <div
      className={`mt-auto pt-2 border-t border-[#E5D6BE] flex items-center justify-between text-[9.5px] font-mono text-[#6B7280] ${
        isPrint ? 'px-1' : ''
      }`}
    >
      <span className="truncate">{runningTitle}</span>
      <span className="font-bold text-[#9A4A06] tabular-nums shrink-0">
        {EVERYDAY_BOOK_META.title} · {pNum} / {total}
      </span>
    </div>
  );

  const renderConversationCard = (
    unit: EverydayUnit,
    convo: EverydayConversation,
    idx: number,
    isPrint: boolean
  ) => {
    const key = `ee-u${unit.number}-c${idx}`;
    const hidden = !isPrint && Boolean(hideScriptMap[key]);
    const showAr = isPrint || Boolean(showArMap[key]);
    const showAns = isPrint || Boolean(showKeyMap[key]);
    const track = `${String(unit.number).padStart(2, '0')}.${idx + 2}`;

    return (
      <div
        key={key}
        className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF9] p-3.5 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E9D9] pb-2">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#B45E09]">
              Conversation {idx + 1} · {convo.setting}
            </p>
            <h4 className="text-sm font-extrabold text-[#1F2937] leading-snug">
              {convo.title}
            </h4>
          </div>
          {!isPrint && (
            <div className="flex items-center gap-1.5 shrink-0">
              <AudioTrackBadge
                track={track}
                label={playingKey === key ? 'Stop' : 'Listen'}
                playing={playingKey === key}
                onClick={() => playDialogue(key, convo.lines)}
              />
              <button
                type="button"
                onClick={() => setHideScriptMap((m) => ({ ...m, [key]: !m[key] }))}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-[#D6C7AE] text-[#374151] hover:border-[#D97A1B] cursor-pointer"
                title="Hide or show conversation script"
              >
                {hidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {hidden ? 'Show' : 'Hide'}
              </button>
              <button
                type="button"
                onClick={() => setShowArMap((m) => ({ ...m, [key]: !m[key] }))}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                  showAr
                    ? 'bg-[#FFF4D6] border-[#D97A1B] text-[#9A4A06]'
                    : 'border-[#D6C7AE] text-[#4B5563]'
                }`}
              >
                AR
              </button>
            </div>
          )}
          {isPrint && <AudioTrackBadge track={track} />}
        </div>

        {hidden ? (
          <div className="py-5 text-center rounded-lg bg-[#F5F2EC] border border-dashed border-[#D6C7AE] text-xs text-[#6B7280]">
            Script hidden for listening practice. Tap <strong>Listen</strong> above, then click <strong>Show</strong> to check.
          </div>
        ) : (
          <div className="space-y-1.5">
            {convo.lines.map((line, lIdx) => {
              const lineId = `${key}-l${lIdx}`;
              const isActive = activeLineId === lineId;
              return (
                <div
                  key={lineId}
                  className={`flex items-start gap-2 rounded-lg px-2 py-1 text-[11.5px] leading-snug transition-colors ${
                    isActive ? 'bg-[#FFF4D6] ring-1 ring-[#D97A1B]' : 'hover:bg-[#FAF6EF]'
                  }`}
                >
                  <button
                    type="button"
                    disabled={isPrint}
                    onClick={() => playOneLine(lineId, line.text, line.gender)}
                    className={`mt-0.5 shrink-0 font-extrabold text-[10px] uppercase w-16 text-start ${
                      line.gender === 'M' ? 'text-[#284E79]' : 'text-[#B45E09]'
                    } ${!isPrint ? 'cursor-pointer hover:underline' : ''}`}
                    dir="ltr"
                  >
                    {line.speaker}:
                  </button>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-[#1F2937]" dir="ltr">
                      {line.text}
                    </p>
                    {showAr && (
                      <p className="text-[10px] text-[#6B7280] leading-snug" dir="rtl">
                        {line.ar}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick exercises under each conversation */}
        <div className="pt-2 border-t border-[#F2E9D9] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
          <div className="bg-[#EAF2FB]/70 border border-[#C6D7EE] rounded-lg p-2">
            <p className="font-bold text-[#284E79]">Fill in the missing word:</p>
            <p className="text-[#1F2937] mt-0.5" dir="ltr">
              {convo.missingWordPrompt}
            </p>
            {showAns && (
              <p className="text-[10px] font-bold text-[#1E7E4E] mt-1" dir="ltr">
                Ans: {convo.missingWordAnswer}
              </p>
            )}
          </div>
          <div className="bg-[#FFF7DC]/80 border border-[#EBD18A] rounded-lg p-2">
            <p className="font-bold text-[#7A3F05]">Comprehension Check:</p>
            <p className="text-[#1F2937] mt-0.5" dir="ltr">
              {convo.comprehensionQ}
            </p>
            {showAns && (
              <p className="text-[10px] font-bold text-[#1E7E4E] mt-1" dir="ltr">
                Ans: {convo.comprehensionA}
              </p>
            )}
          </div>
        </div>

        {!isPrint && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowKeyMap((m) => ({ ...m, [key]: !m[key] }))}
              className="text-[10px] font-bold text-[#3B6EA5] hover:underline cursor-pointer"
            >
              {showAns ? 'Hide answers' : 'Check answers'}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderPage = (item: EverydayPageItem, isPrint = false) => {
    const pad = isPrint ? 'p-5' : 'p-5 sm:p-7';

    // ---------------- 1. FRONT COVER ----------------
    if (item.kind === 'cover') {
      return (
        <div
          className={`flex flex-col justify-between bg-[#FFFDF7] text-[#1F2937] border-2 border-[#D97A1B] relative overflow-hidden ${
            isPrint ? 'h-full p-7' : 'min-h-[760px] p-6 sm:p-8'
          }`}
        >
          <InterchangeTopRibbon height={28} label="STUDENT'S BOOK" subLabel={EVERYDAY_BOOK_META.edition} />

          {/* Top Title Block */}
          <div className="text-center pt-5 pb-3 space-y-2 relative z-10">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#3B6EA5]">
              {EVERYDAY_BOOK_META.publisher}
            </p>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#1F2937] leading-[1.02]">
              EVERYDAY
              <span className="block text-[#D97A1B]">ENGLISH</span>
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#374151]">
              {EVERYDAY_BOOK_META.subtitle}
            </p>
            <div className="pt-1 flex items-center justify-center gap-2">
              <span className="px-3.5 py-1 rounded-md bg-[#1F2937] text-[#FFF7DC] text-xs font-mono font-extrabold tracking-widest">
                BEGINNER · CEFR A1 → EARLY A2
              </span>
            </div>
          </div>

          {/* Bespoke Editorial Cover Artwork */}
          <div className="my-3 rounded-2xl overflow-hidden border-2 border-[#E5D6BE] shadow-lg bg-[#FFF7DC] flex-1 max-h-[370px]">
            <img
              src={EVERYDAY_BOOK_META.coverImage}
              alt="Everyday English Textbook Cover Illustration"
              className="w-full h-full object-cover object-center block"
            />
          </div>

          {/* Bottom Publishing Strip */}
          <div className="pt-3 border-t-2 border-[#D97A1B] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-start">
              <p className="text-xs font-extrabold text-[#1F2937]">
                16 Complete Units · 8 Progress Checks · 256 Core Words
              </p>
              <p className="text-[11px] text-[#4B5563]">
                Audio Scripts · QR Digital Companion · 26-Topic Grammar Reference · Answer Key
              </p>
            </div>
            <div className="bg-white border border-[#E5D6BE] p-1 rounded-lg">
              <QrCodeBadge slug="ee-u1" label="Start U1" size={56} />
            </div>
          </div>
        </div>
      );
    }

    // ---------------- 2. INSIDE COVER ----------------
    if (item.kind === 'inside-cover') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-6">
            <InterchangeTopRibbon height={22} label="INSIDE COVER" subLabel="PUBLICATION DETAILS" />
            <div className="space-y-2 border-b border-[#E5D6BE] pb-5">
              <h2 className="text-3xl font-black text-[#1F2937]">EVERYDAY ENGLISH</h2>
              <p className="text-sm font-semibold text-[#B45E09]">
                A Complete Beginner’s Course · CEFR A1 to Early A2
              </p>
              <p className="text-xs text-[#4B5563]">
                {EVERYDAY_BOOK_META.publisher} · {EVERYDAY_BOOK_META.edition}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#FFFDF8] border border-[#E5D6BE] p-4 space-y-2">
                <p className="font-extrabold uppercase tracking-wider text-[#B45E09]">Course Specifications</p>
                <ul className="space-y-1 text-[#374151]">
                  <li>• <strong>Level:</strong> Beginner (CEFR A1 → Early A2)</li>
                  <li>• <strong>Length:</strong> {total} A4 printable textbook pages</li>
                  <li>• <strong>Units:</strong> 16 complete communicative units</li>
                  <li>• <strong>Checks:</strong> 8 Progress Checks (every 2 units)</li>
                  <li>• <strong>Vocabulary:</strong> 256 practical words with IPA &amp; Arabic</li>
                  <li>• <strong>Grammar:</strong> 26-topic reference + exercises A–F</li>
                </ul>
              </div>
              <div className="rounded-xl bg-[#EAF2FB] border border-[#B6C8DF] p-4 space-y-2">
                <p className="font-extrabold uppercase tracking-wider text-[#284E79]">Original Curriculum Notice</p>
                <p className="text-[#1F2937] leading-relaxed">
                  Every dialogue, reading passage, character, exercise, pronunciation drill, listening script,
                  and communication activity in <strong>Everyday English</strong> is 100% original and written
                  for modern international learners.
                </p>
                <p className="text-[#374151] leading-relaxed" dir="rtl">
                  جميع المحادثات والتمارين والنصوص أصلية 100% ومصممة للطلاب المبتدئين بوضوح وترتيب عالمي.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#1F2937] text-white p-4 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F5B318]">
                Learning Pathway (CEFR A1 → B2)
              </p>
              <div className="grid grid-cols-4 gap-2 text-center text-[10.5px]">
                {[
                  { code: 'A1', name: 'Units 1–8', active: true },
                  { code: 'A2', name: 'Units 9–16', active: true },
                  { code: 'A2+', name: 'Journey 2B', active: false },
                  { code: 'B1–B2', name: 'Kanari Idioms 2', active: false },
                ].map((lv) => (
                  <div
                    key={lv.code}
                    className={`rounded-lg py-2 px-1 border ${
                      lv.active
                        ? 'bg-[#D97A1B] border-[#F5B318] text-white font-bold'
                        : 'bg-white/10 border-white/20 text-slate-200'
                    }`}
                  >
                    <p className="font-mono font-extrabold">{lv.code}</p>
                    <p className="text-[9.5px] opacity-90">{lv.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-[#6B7280] space-y-1">
              <p><strong>Editorial Board:</strong> International ESL Curriculum Design Team</p>
              <p><strong>Digital Companion:</strong> Smart English Book QR &amp; Multi-Speaker Audio System</p>
              <p><strong>Target Audience:</strong> Teenagers, university students, adults, and self-study beginners.</p>
            </div>
          </div>
          {renderFooter(item.pageNum, 'Inside Cover', isPrint)}
        </div>
      );
    }

    // ---------------- 3. WELCOME ----------------
    if (item.kind === 'welcome') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-5">
            <InterchangeTopRibbon height={22} label="WELCOME" subLabel="TO EVERYDAY ENGLISH" />
            <InterchangeSectionHeader number="★" label="WELCOME TO THE COURSE" title="Your First Real Step in English" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
              <div className="space-y-3 text-[#374151]">
                <p>
                  <strong>Welcome!</strong> You do not need to memorize hundreds of difficult rules to speak English.
                  <strong> Everyday English</strong> teaches you how real people greet, shop, travel, study, work,
                  describe feelings, ask for directions, and tell stories about their lives.
                </p>
                <p>
                  Every unit follows a calm, predictable 10-step rhythm from warm-up snapshots to real-life conversations,
                  visual grammar tables, clear pronunciation, useful vocabulary, listening, speaking, reading, writing,
                  and a fun partner activity.
                </p>
                <p>
                  Arabic notes appear only where they truly help beginners understand faster—so your brain gradually
                  starts thinking directly in natural English!
                </p>
              </div>
              <div className="space-y-3 bg-[#FFFDF8] border border-[#E5D6BE] rounded-xl p-4" dir="rtl">
                <p className="font-extrabold text-[#B45E09]">مرحباً بك في كتاب Everyday English!</p>
                <p className="text-[#374151]">
                  صُمّم هذا الكتاب ليعلمك الإنجليزية الحقيقية خطوة بخطوة من مستوى المبتدئ الكامل (A1) إلى بداية المستوى
                  الابتدائي المتقدم (A2)، بأسلوب منظم ومريح وسهل الفهم يشبه أرقى السلاسل العالمية.
                </p>
                <p className="text-[#374151]">
                  كل وحدة تضم محادثات صوتية أصلية، شروحات قواعد واضحة مع تمارين متدرجة، 16 كلمة أساسية، استماع،
                  تحدث، قراءة، كتابة، ونشاط تفاعلي، إضافةً إلى 8 اختبارات مراجعة ومفتاح إجابات كامل.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3B6EA5]">
                Meet the Friendly Recurring Characters
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                {[
                  { name: 'Layla', role: 'University student from Yemen', color: '#D97A1B' },
                  { name: 'David', role: 'Friendly tour guide in Boston', color: '#3B6EA5' },
                  { name: 'Nadia', role: 'Graphic designer & café fan', color: '#1E7E4E' },
                  { name: 'Omar', role: 'Engineering student & cyclist', color: '#1F2937' },
                ].map((c) => (
                  <div key={c.name} className="rounded-xl border border-[#E5D6BE] p-3 bg-[#FFFDF9]">
                    <div
                      className="w-7 h-7 rounded-full text-white font-black text-xs flex items-center justify-center mb-1.5"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.name[0]}
                    </div>
                    <p className="font-extrabold text-[#1F2937]">{c.name}</p>
                    <p className="text-[10px] text-[#6B7280] leading-snug">{c.role}</p>
                  </div>
                ))}
              </div>
            </div>

            <InterchangeTipBox title="Our Golden Promise" variant="cream">
              Read aloud every day, scan QR codes for slow audio, celebrate mistakes, and keep going one unit at a time!
            </InterchangeTipBox>
          </div>
          {renderFooter(item.pageNum, 'Welcome to the Course', isPrint)}
        </div>
      );
    }

    // ---------------- 4. HOW TO USE ----------------
    if (item.kind === 'how-to-use') {
      const steps = [
        ['A', 'Unit Opener & Snapshot', 'Warm up with key goals, preview words, and a visual real-world scene.'],
        ['B', 'Two Conversations', 'Listen to natural male & female voices. Hide the script to test your ear!'],
        ['C', 'Grammar Focus', 'Study the blue chart + table, check the common mistake, and finish exercises A–F.'],
        ['D', 'Pronunciation', 'Master stress, endings (-s, -ed), numbers, and natural question intonation.'],
        ['E', 'Word Power', 'Learn 16 high-frequency words with IPA, English definitions, Arabic meanings, and examples.'],
        ['F', 'Listening Practice', 'Follow realistic audio scripts with Choose, Complete, and Answer tasks.'],
        ['G', 'Speaking Tasks', 'Move from Individual → Pair → Group communication naturally.'],
        ['H', 'Reading Passage', 'Build speed with True/False, Multiple Choice, Blank, and Short Question checks.'],
        ['I', 'Guided Writing', 'Write short real messages using the starter frame and check the sample answer.'],
        ['J', 'Communication Activity', 'Turn to the back matter for fun pair role-plays and classroom games!'],
      ];
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            <InterchangeTopRibbon height={22} label="USER GUIDE" subLabel="SECTIONS A – J" />
            <InterchangeSectionHeader number="?" label="HOW TO USE THIS BOOK" title="One Clear Structure in Every Unit" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              {steps.map(([letter, title, desc]) => (
                <div key={letter} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-[#E5D6BE] bg-[#FFFDF9]">
                  <span className="ic-badge-num w-6 h-6 rounded-md text-white text-xs font-black flex items-center justify-center shrink-0">
                    {letter}
                  </span>
                  <div>
                    <p className="font-extrabold text-[#1F2937]">{title}</p>
                    <p className="text-[#4B5563] text-[10.5px] leading-snug mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[10.5px]">
              <div className="rounded-xl bg-[#EAF2FB] border border-[#B6C8DF] p-3">
                <p className="font-extrabold text-[#284E79] flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5" /> Audio Tracks
                </p>
                <p className="mt-1 text-[#374151]">Tap any Track pill to listen at 0.75×, 1.0×, or 1.2× speed with distinct voices.</p>
              </div>
              <div className="rounded-xl bg-[#FFF7DC] border border-[#EBD18A] p-3">
                <p className="font-extrabold text-[#7A3F05] flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5" /> Permanent QR Links
                </p>
                <p className="mt-1 text-[#374151]">Every unit has a printed QR code (ee-u1 to ee-u16) that opens audio instantly.</p>
              </div>
              <div className="rounded-xl bg-[#EBF6EE] border border-[#B8DBC2] p-3">
                <p className="font-extrabold text-[#1E7E4E] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Progress Checks
                </p>
                <p className="mt-1 text-[#374151]">After every 2 units, test yourself and rate each skill: Very well / OK / Needs practice.</p>
              </div>
            </div>
          </div>
          {renderFooter(item.pageNum, 'How to Use This Book', isPrint)}
        </div>
      );
    }

    // ---------------- 5 & 6. TABLE OF CONTENTS (2 PAGES) ----------------
    if (item.kind === 'toc-1' || item.kind === 'toc-2') {
      const slice = item.kind === 'toc-1' ? EVERYDAY_UNITS.slice(0, 8) : EVERYDAY_UNITS.slice(8, 16);
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            <InterchangeTopRibbon
              height={22}
              label="TABLE OF CONTENTS"
              subLabel={item.kind === 'toc-1' ? 'UNITS 1–8' : 'UNITS 9–16 & REFERENCE'}
            />
            <InterchangeSectionHeader
              number={item.kind === 'toc-1' ? '1' : '2'}
              label="PLAN OF EVERYDAY ENGLISH"
              title={item.kind === 'toc-1' ? 'Foundation Units 1–8' : 'Everyday Mastery Units 9–16'}
            />

            <div className="rounded-xl border border-[#E5D6BE] overflow-hidden text-[10.5px]">
              <div className="bg-[#1F2937] text-white grid grid-cols-12 px-3 py-2 font-extrabold uppercase tracking-wider text-[9.5px]">
                <span className="col-span-4">Unit &amp; Title</span>
                <span className="col-span-4">Grammar Focus</span>
                <span className="col-span-3">Word Power</span>
                <span className="col-span-1 text-end">Page</span>
              </div>
              <div className="divide-y divide-[#EFE4D0]">
                {slice.map((u) => (
                  <div key={u.id}>
                    <button
                      type="button"
                      disabled={isPrint}
                      onClick={() => goTo(unitStartPages[u.number])}
                      className={`w-full text-start grid grid-cols-12 items-center px-3 py-2 hover:bg-[#FFF8DF] transition-colors ${
                        !isPrint ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="col-span-4 pr-2">
                        <p className="font-extrabold text-[#1F2937]">
                          <span className="text-[#D97A1B] font-mono mr-1">U{u.number}</span>
                          {u.title}
                        </p>
                        <p className="text-[9.5px] text-[#6B7280]">{u.topic}</p>
                      </div>
                      <span className="col-span-4 text-[#284E79] font-medium pr-2 leading-snug">
                        {u.grammar.title}
                      </span>
                      <span className="col-span-3 text-[#4B5563] pr-2 leading-snug">
                        {u.wordPower.theme}
                      </span>
                      <span className="col-span-1 text-end font-mono font-extrabold text-[#B45E09] tabular-nums">
                        {unitStartPages[u.number]}
                      </span>
                    </button>
                    {u.number % 2 === 0 && (
                      <button
                        type="button"
                        disabled={isPrint}
                        onClick={() => goTo(checkStartPages[u.number / 2])}
                        className={`w-full bg-[#FFF7DC] grid grid-cols-12 px-3 py-1.5 text-[10px] font-bold text-[#7A3F05] border-t border-[#EBD18A] ${
                          !isPrint ? 'cursor-pointer hover:bg-[#FCEFB8]' : ''
                        }`}
                      >
                        <span className="col-span-11">
                          Progress Check {u.number / 2} — Review of Units {u.number - 1}–{u.number}
                        </span>
                        <span className="col-span-1 text-end font-mono tabular-nums">
                          {checkStartPages[u.number / 2]}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {item.kind === 'toc-2' && (
              <div className="rounded-xl border border-[#B6C8DF] bg-[#EAF2FB]/60 p-3 space-y-1.5 text-[10.5px]">
                <p className="font-extrabold uppercase tracking-wider text-[#284E79]">
                  Reference &amp; Back Matter
                </p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {[
                    ['16 Interactive Communication Activities', sectionStart.activities],
                    ['Comprehensive Grammar Reference (26 Topics)', sectionStart.grammarRef],
                    ['Vocabulary Reference (A–Z)', sectionStart.vocabAlpha],
                    ['Vocabulary Reference (By Category)', sectionStart.vocabCat],
                    ['Pronunciation Reference', sectionStart.pronRef],
                    ['Audio Production Plan & Scripts', sectionStart.audioScripts],
                    ['Complete Answer Key & Writing Samples', sectionStart.answerKey],
                    ['Final Self-Assessment & Learning Tips', sectionStart.finalTips],
                    ['Acknowledgments & Credits', sectionStart.credits],
                  ].map(([title, p]) => (
                    <button
                      key={String(title)}
                      type="button"
                      disabled={isPrint}
                      onClick={() => goTo(Number(p))}
                      className={`flex items-center justify-between border-b border-[#D2DFEE] py-0.5 text-start ${
                        !isPrint ? 'cursor-pointer hover:text-[#B45E09]' : ''
                      }`}
                    >
                      <span className="truncate pr-2">{title}</span>
                      <span className="font-mono font-bold text-[#284E79] tabular-nums">{p}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {renderFooter(item.pageNum, 'Table of Contents', isPrint)}
        </div>
      );
    }

    // ---------------- 7. COURSE LEARNING OBJECTIVES ----------------
    if (item.kind === 'objectives') {
      const cols = [
        {
          skill: 'Listening',
          color: '#3B6EA5',
          bg: '#EAF2FB',
          items: [
            'Catch names, spelled words, phone numbers, and times',
            'Follow slow, natural everyday dialogues on familiar topics',
            'Understand directions, health advice, and weekend stories',
          ],
        },
        {
          skill: 'Speaking',
          color: '#D97A1B',
          bg: '#FFF7DC',
          items: [
            'Introduce yourself, family, job, home, and daily routines',
            'Ask polite WH- and Yes/No questions in everyday life',
            'Give directions, accept/decline invitations, and take phone messages',
          ],
        },
        {
          skill: 'Reading',
          color: '#1E7E4E',
          bg: '#EBF6EE',
          items: [
            'Understand short bios, notes, menus, ads, and street signs',
            'Identify main ideas and key facts in beginner paragraphs',
            'Follow simple emails, messages, and neighborhood guides',
          ],
        },
        {
          skill: 'Writing',
          color: '#1F2937',
          bg: '#F3F4F6',
          items: [
            'Write clear sentences using BE, Simple Present, Continuous, and Past',
            'Link ideas smoothly with and, but, and so',
            'Compose short introductions, routines, plans, and thank-you notes',
          ],
        },
      ];
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-5">
            <InterchangeTopRibbon height={22} label="LEARNING OBJECTIVES" subLabel="CEFR A1 → EARLY A2" />
            <InterchangeSectionHeader number="◎" label="COURSE OBJECTIVES" title="What You Will Be Able to Do" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              {cols.map((c) => (
                <div
                  key={c.skill}
                  className="rounded-xl border p-4 space-y-2"
                  style={{ backgroundColor: c.bg, borderColor: c.color }}
                >
                  <p className="font-extrabold uppercase tracking-wider text-xs" style={{ color: c.color }}>
                    {c.skill} Goals
                  </p>
                  <ul className="space-y-1.5 text-[#1F2937] text-[11px] leading-snug">
                    {c.items.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: c.color }} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-4 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45E09]">
                Target Knowledge By Completion (Unit 16)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-1">
                {[
                  ['256', 'Core Words'],
                  ['32', 'Original Dialogues'],
                  ['26', 'Grammar Topics'],
                  ['16', 'Real-Life Role-Plays'],
                ].map(([num, lbl]) => (
                  <div key={lbl} className="bg-white rounded-lg border border-[#E5D6BE] py-2.5">
                    <p className="text-xl font-black text-[#D97A1B] tabular-nums">{num}</p>
                    <p className="text-[10px] font-semibold text-[#4B5563]">{lbl}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {renderFooter(item.pageNum, 'Course Learning Objectives', isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 1: OPENER + A. SNAPSHOT ----------------
    if (item.kind === 'unit-p1') {
      const u = item.unit;
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            <InterchangeTopRibbon height={20} label={`UNIT ${u.number}`} subLabel={u.topic.toUpperCase()} />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <InterchangeUnitHeading
                number={u.number}
                title={u.title}
                subtitle={`${u.titleAr} · ${u.topic}`}
                compact
              />
              <div className="bg-white border border-[#E5D6BE] p-1 rounded-lg shrink-0">
                <QrCodeBadge slug={u.qrSlug} label={`U${u.number} Audio`} size={50} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
              <div className="sm:col-span-5 rounded-xl overflow-hidden border border-[#E5D6BE] bg-[#FFF7DC]">
                <img
                  src={getEverydayUnitArt(u.number)}
                  alt={u.title}
                  className="w-full h-44 sm:h-full object-cover block"
                />
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <div className="rounded-xl bg-[#EAF2FB] border border-[#B6C8DF] p-3 text-[11px]">
                  <p className="font-extrabold uppercase tracking-wider text-[#284E79] text-[10px] mb-1">
                    Unit Objectives · أهداف الوحدة
                  </p>
                  <ul className="space-y-1 text-[#1F2937]">
                    {u.objectives.map((o) => (
                      <li key={o} className="flex items-start gap-1.5">
                        <span className="text-[#D97A1B] font-bold">•</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#FFF7DC] border border-[#EBD18A] p-3 text-[11px]">
                  <p className="font-extrabold uppercase tracking-wider text-[#7A3F05] text-[10px] mb-1">
                    Warm-Up Question
                  </p>
                  <p className="font-semibold text-[#1F2937]" dir="ltr">{u.introQuestion}</p>
                  <p className="text-[10.5px] text-[#6B7280] mt-0.5" dir="rtl">{u.introQuestionAr}</p>
                </div>

                <div className="text-[10.5px] flex flex-wrap gap-1.5 items-center">
                  <span className="font-extrabold uppercase text-[#B45E09] text-[9.5px] tracking-wider">Key Words:</span>
                  {u.keyVocabPreview.map((w) => (
                    <span key={w} className="px-2 py-0.5 rounded bg-[#F5F2EC] border border-[#E5D6BE] font-semibold text-[#374151]">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Section A: SNAPSHOT */}
            <div className="space-y-2.5 pt-1">
              <InterchangeSectionHeader
                number="A"
                label="SNAPSHOT"
                title={u.snapshot.title}
                rightSlot={
                  !isPrint ? (
                    <AudioTrackBadge
                      track={`${String(u.number).padStart(2, '0')}.01`}
                      label="Listen"
                      playing={playingKey === `ee-u${u.number}-snap`}
                      onClick={() => playOneLine(`ee-u${u.number}-snap`, u.snapshot.scenario, 'F')}
                    />
                  ) : (
                    <AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.01`} />
                  )
                }
              />

              <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-3.5 space-y-2.5 text-[11.5px]">
                <p className="text-[#1F2937] leading-relaxed">{u.snapshot.scenario}</p>
                <div className="flex flex-wrap gap-2">
                  {u.snapshot.labels.map((lb) => (
                    <span
                      key={lb}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#D97A1B]/40 font-semibold text-[#9A4A06] text-[10.5px]"
                    >
                      {lb}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#F2E9D9] space-y-1 text-[11px]">
                  {u.snapshot.questions.map((q, i) => (
                    <p key={q} className="text-[#374151]">
                      <strong className="text-[#B45E09]">{i + 1}.</strong> {q}
                    </p>
                  ))}
                  <p className="text-[#284E79] font-semibold pt-1">
                    Pair Prompt: {u.snapshot.pairPrompt}
                  </p>
                </div>
              </div>
            </div>
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · ${u.title}`, isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 2: B. CONVERSATIONS ----------------
    if (item.kind === 'unit-p2') {
      const u = item.unit;
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3.5">
            <InterchangeSectionHeader
              number="B"
              label="CONVERSATIONS"
              title={`Unit ${u.number} · Listen & Practice`}
            />
            {renderConversationCard(u, u.conversations[0], 0, isPrint)}
            {renderConversationCard(u, u.conversations[1], 1, isPrint)}
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · Conversations`, isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 3: C. GRAMMAR FOCUS ----------------
    if (item.kind === 'unit-p3') {
      const u = item.unit;
      const g = u.grammar;
      const showKey = isPrint || Boolean(showKeyMap[`ee-u${u.number}-gram`]);
      const choiceKey = `ee-u${u.number}-gram-mc`;
      const selectedChoice = quizAnswers[choiceKey];

      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3.5">
            <InterchangeSectionHeader number="C" label="GRAMMAR FOCUS" title={g.title} />

            <GrammarFocusBox
              title={`Unit ${u.number} · ${g.title}`}
              audioPlaying={playingKey === `ee-u${u.number}-gram`}
              onPlayAudio={
                !isPrint
                  ? () =>
                      playOneLine(
                        `ee-u${u.number}-gram`,
                        `${g.title}. Positive: ${g.positive}. Negative: ${g.negative}. Question: ${g.question}`,
                        'M'
                      )
                  : undefined
              }
            >
              <div className="space-y-2.5 text-[11px]">
                <p className="text-[#1F2937] leading-snug">{g.explanation}</p>
                <p className="text-[10.5px] text-[#3B6EA5] font-medium" dir="rtl">{g.explanationAr}</p>
                <div className="bg-white rounded-lg border border-[#B6C8DF] px-2.5 py-1.5 font-mono text-[10.5px] font-bold text-[#284E79]">
                  Pattern: {g.structure}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10.5px]">
                  <div className="bg-white/90 rounded p-1.5 border border-[#C6D7EE]">
                    <span className="font-extrabold text-[#1E7E4E]">+ Positive:</span>
                    <p>{g.positive}</p>
                  </div>
                  <div className="bg-white/90 rounded p-1.5 border border-[#C6D7EE]">
                    <span className="font-extrabold text-[#B91C1C]">– Negative:</span>
                    <p>{g.negative}</p>
                  </div>
                  <div className="bg-white/90 rounded p-1.5 border border-[#C6D7EE]">
                    <span className="font-extrabold text-[#284E79]">? Question:</span>
                    <p>{g.question}</p>
                  </div>
                  <div className="bg-white/90 rounded p-1.5 border border-[#C6D7EE]">
                    <span className="font-extrabold text-[#9A4A06]">Short Ans:</span>
                    <p>{g.shortAnswer}</p>
                  </div>
                </div>

                {/* Comparison Table */}
                <div className="rounded-lg overflow-hidden border border-[#B6C8DF] bg-white">
                  <div className="grid grid-cols-3 bg-[#3B6EA5] text-white text-[9.5px] font-extrabold uppercase px-2.5 py-1">
                    {g.tableHeaders.map((h) => (
                      <span key={h}>{h}</span>
                    ))}
                  </div>
                  <div className="divide-y divide-[#E6EEF7]">
                    {g.tableRows.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-3 px-2.5 py-1 text-[10.5px]">
                        <span className="font-semibold text-[#1F2937]">{row[0]}</span>
                        <span className="text-[#374151]">{row[1]}</span>
                        <span className="text-[#284E79]">{row[2]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF7DC] border border-[#EBD18A] rounded-lg px-2.5 py-1.5 text-[10.5px]">
                  <span className="text-[#991B1B]">
                    <strong>Avoid:</strong> <span className="line-through">{g.commonMistake}</span>
                  </span>
                  <span className="text-[#1E7E4E]">
                    <strong>Say:</strong> {g.correction}
                  </span>
                </div>
              </div>
            </GrammarFocusBox>

            {/* Exercises A–F */}
            <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF9] p-3.5 space-y-2 text-[10.8px]">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#B45E09]">
                  Grammar Practice (A–F)
                </p>
                {!isPrint && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowKeyMap((m) => ({ ...m, [`ee-u${u.number}-gram`]: !m[`ee-u${u.number}-gram`] }))
                    }
                    className="text-[10px] font-bold text-[#3B6EA5] hover:underline cursor-pointer"
                  >
                    {showKey ? 'Hide key' : 'Show key'}
                  </button>
                )}
              </div>
              <p><strong>A. Complete:</strong> {g.exercises.complete.prompt}</p>
              <div className="space-y-1">
                <p><strong>B. Choose:</strong> {g.exercises.choose.prompt}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.exercises.choose.options.map((opt, idx) => {
                    const picked = selectedChoice === idx;
                    const correct = idx === g.exercises.choose.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isPrint}
                        onClick={() => setQuizAnswers((q) => ({ ...q, [choiceKey]: idx }))}
                        className={`px-2.5 py-0.5 rounded border text-[10.5px] font-semibold ${
                          !isPrint && picked
                            ? correct
                              ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#1E7E4E]'
                              : 'bg-red-50 border-red-400 text-red-700'
                            : 'bg-white border-[#D6C7AE] text-[#1F2937]'
                        } ${!isPrint ? 'cursor-pointer' : ''}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p><strong>C. Correct the mistake:</strong> <span className="italic">{g.exercises.correctMistake.wrong}</span></p>
              <p><strong>D. Put in order:</strong> {g.exercises.wordOrder.scrambled}</p>
              <p><strong>E. Write your own:</strong> {g.exercises.writeOwn}</p>
              <p><strong>F. Partner practice:</strong> {g.exercises.partnerPractice}</p>
              {showKey && (
                <div className="mt-1 pt-1.5 border-t border-[#EBD18A] bg-[#EBF6EE]/70 rounded px-2 py-1 text-[10px] text-[#166534]">
                  <strong>Key:</strong> A) {g.exercises.complete.answer} · B) {g.exercises.choose.options[g.exercises.choose.answer]} · C) {g.exercises.correctMistake.right} · D) {g.exercises.wordOrder.answer}
                </div>
              )}
            </div>
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · Grammar Focus`, isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 4: D. PRONUNCIATION + E. WORD POWER ----------------
    if (item.kind === 'unit-p4') {
      const u = item.unit;
      const p = u.pronunciation;
      const wp = u.wordPower;
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3">
            {/* D. Pronunciation */}
            <InterchangeSectionHeader
              number="D"
              label="PRONUNCIATION"
              title={p.focus}
              rightSlot={
                !isPrint ? (
                  <AudioTrackBadge
                    track={`${String(u.number).padStart(2, '0')}.04`}
                    label="Drill"
                    playing={playingKey === `ee-u${u.number}-pron`}
                    onClick={() => playOneLine(`ee-u${u.number}-pron`, p.listenDrill, 'F')}
                  />
                ) : (
                  <AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.04`} />
                )
              }
            />
            <div className="rounded-xl bg-[#EAF2FB]/70 border border-[#B6C8DF] p-3 text-[10.8px] space-y-1.5">
              <p className="text-[#1F2937]">{p.explanation}</p>
              <p className="text-[#991B1B] text-[10px]"><strong>Tip:</strong> {p.commonMistake}</p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {p.examples.map((ex, idx) => (
                  <button
                    key={ex}
                    type="button"
                    disabled={isPrint}
                    onClick={() => playOneLine(`ee-u${u.number}-pe${idx}`, ex, 'F')}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#9CB8D8] font-mono text-[10px] font-semibold text-[#284E79] ${
                      !isPrint ? 'cursor-pointer hover:bg-[#DCE8F7]' : ''
                    }`}
                  >
                    {!isPrint && <Volume2 className="w-2.5 h-2.5" />}
                    {ex}
                  </button>
                ))}
              </div>
              <p className="text-[10px] italic text-[#374151]">Repeat: “{p.listenDrill}”</p>
            </div>

            {/* E. Word Power (16 words) */}
            <InterchangeSectionHeader number="E" label="WORD POWER" title={`${wp.theme} (${wp.words.length} Words)`} />
            <div className="grid grid-cols-2 gap-1.5 text-[9.6px]">
              {wp.words.map((w, idx) => (
                <div
                  key={w.word}
                  className="rounded-lg border border-[#E5D6BE] bg-[#FFFDF9] px-2 py-1 flex items-start justify-between gap-1.5"
                >
                  <div className="min-w-0 leading-tight">
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        disabled={isPrint}
                        onClick={() => playOneLine(`ee-u${u.number}-w${idx}`, w.word, 'F')}
                        className={`font-extrabold text-[#1F2937] ${!isPrint ? 'cursor-pointer hover:text-[#D97A1B]' : ''}`}
                      >
                        {w.word}
                      </button>
                      <span className="text-[8.5px] text-[#3B6EA5] font-mono">{w.ipa}</span>
                      <span className="text-[8.5px] italic text-[#6B7280]">{w.pos}</span>
                    </div>
                    <p className="text-[#4B5563] text-[9px] truncate">{w.defEn}</p>
                    <p className="text-[#6B7280] text-[9px] italic truncate">“{w.example}”</p>
                  </div>
                  <span className="text-[9.5px] font-bold text-[#9A4A06] shrink-0 text-end" dir="rtl">
                    {w.ar}
                  </span>
                </div>
              ))}
            </div>

            {/* Mini Matching */}
            <div className="rounded-lg bg-[#FFF7DC] border border-[#EBD18A] px-3 py-1.5 text-[10px] flex flex-wrap gap-x-4 gap-y-0.5">
              <strong className="text-[#7A3F05]">Match:</strong>
              {wp.matchTask.map((m, i) => (
                <span key={m.clue}>
                  {i + 1}. {m.clue} {isPrint ? `(${m.answer})` : '________'}
                </span>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · Pronunciation & Word Power`, isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 5: F. LISTENING + G. SPEAKING ----------------
    if (item.kind === 'unit-p5') {
      const u = item.unit;
      const lis = u.listening;
      const lKey = `ee-u${u.number}-lis`;
      const showScript = isPrint || Boolean(hideScriptMap[lKey]);
      const showKey = isPrint || Boolean(showKeyMap[lKey]);
      const mcKey = `${lKey}-mc`;
      const selected = quizAnswers[mcKey];

      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            {/* F. Listening */}
            <InterchangeSectionHeader
              number="F"
              label="LISTENING"
              title={lis.title}
              rightSlot={
                !isPrint ? (
                  <AudioTrackBadge
                    track={`${String(u.number).padStart(2, '0')}.05`}
                    label={playingKey === lKey ? 'Stop' : 'Play Track'}
                    playing={playingKey === lKey}
                    onClick={() => playDialogue(lKey, lis.script)}
                  />
                ) : (
                  <AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.05`} />
                )
              }
            />

            <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF9] p-3.5 space-y-2.5 text-[11px]">
              <p className="text-[#374151]"><strong>Instructions:</strong> {lis.instructions}</p>
              <p className="text-[10px] text-[#3B6EA5] font-semibold">{lis.speedNote}</p>

              <div className="space-y-2 pt-1 border-t border-[#F2E9D9]">
                <div>
                  <p><strong>1. Choose the best answer:</strong> {lis.choose.question}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {lis.choose.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={isPrint}
                        onClick={() => setQuizAnswers((q) => ({ ...q, [mcKey]: idx }))}
                        className={`px-2.5 py-1 rounded border text-[10.5px] font-medium ${
                          !isPrint && selected === idx
                            ? idx === lis.choose.answer
                              ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#1E7E4E] font-bold'
                              : 'bg-red-50 border-red-400 text-red-700'
                            : 'bg-white border-[#D6C7AE]'
                        } ${!isPrint ? 'cursor-pointer' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                <p><strong>2. Complete the sentence:</strong> {lis.complete.prompt}</p>
                <p><strong>3. Answer the question:</strong> {lis.answerQ.question}</p>
              </div>

              {!isPrint && (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setHideScriptMap((m) => ({ ...m, [lKey]: !m[lKey] }))}
                    className="text-[10px] font-bold text-[#B45E09] hover:underline cursor-pointer"
                  >
                    {showScript ? 'Hide transcript' : 'Show transcript'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowKeyMap((m) => ({ ...m, [lKey]: !m[lKey] }))}
                    className="text-[10px] font-bold text-[#3B6EA5] hover:underline cursor-pointer"
                  >
                    {showKey ? 'Hide answers' : 'Check answers'}
                  </button>
                </div>
              )}

              {showScript && (
                <div className="rounded-lg bg-[#F5F2EC] border border-[#E5D6BE] p-2.5 space-y-1 text-[10.5px]">
                  <p className="font-extrabold uppercase text-[9.5px] text-[#6B7280]">Audio Transcript</p>
                  {lis.script.map((s, i) => (
                    <p key={i}>
                      <strong className={s.gender === 'M' ? 'text-[#284E79]' : 'text-[#B45E09]'}>{s.speaker}:</strong>{' '}
                      {s.text}
                    </p>
                  ))}
                </div>
              )}

              {showKey && (
                <div className="rounded-lg bg-[#EBF6EE] border border-[#B8DBC2] px-2.5 py-1.5 text-[10px] text-[#166534]">
                  <strong>Key:</strong> 1) {lis.choose.options[lis.choose.answer]} · 2) {lis.complete.answer} · 3) {lis.answerQ.answer}
                </div>
              )}
            </div>

            {/* G. Speaking */}
            <InterchangeSectionHeader number="G" label="SPEAKING" title={u.speaking.title} />
            <div className="grid grid-cols-1 gap-2.5 text-[11px]">
              {[
                ['Individual Practice', u.speaking.individual, '#FFF7DC', '#EBD18A', '#7A3F05'],
                ['Pair Work', u.speaking.pair, '#EAF2FB', '#B6C8DF', '#284E79'],
                ['Group Activity', u.speaking.group, '#EBF6EE', '#B8DBC2', '#1E7E4E'],
              ].map(([lbl, text, bg, bd, tx]) => (
                <div key={lbl} className="rounded-xl border p-3" style={{ backgroundColor: bg, borderColor: bd }}>
                  <p className="font-extrabold uppercase tracking-wider text-[10px]" style={{ color: tx }}>
                    {lbl}
                  </p>
                  <p className="text-[#1F2937] mt-0.5 leading-snug">{text}</p>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · Listening & Speaking`, isPrint)}
        </div>
      );
    }

    // ---------------- UNIT PAGE 6: H. READING + I. WRITING + J. ACTIVITY ----------------
    if (item.kind === 'unit-p6') {
      const u = item.unit;
      const r = u.reading;
      const rKey = `ee-u${u.number}-read`;
      const showKey = isPrint || Boolean(showKeyMap[rKey]);
      const mcKey = `${rKey}-mc`;

      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3">
            <InterchangeSectionHeader
              number="H"
              label="READING"
              title={r.title}
              rightSlot={
                !isPrint ? (
                  <AudioTrackBadge
                    track={`${String(u.number).padStart(2, '0')}.06`}
                    label="Read Aloud"
                    playing={playingKey === rKey}
                    onClick={() => playOneLine(rKey, r.passage, 'F')}
                  />
                ) : (
                  <AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.06`} />
                )
              }
            />
            <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-3 text-[11px] space-y-2">
              <p className="text-[#1F2937] leading-relaxed">{r.passage}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#F2E9D9] text-[10.5px]">
                <div className="space-y-1">
                  <p className="font-bold text-[#B45E09]">True or False:</p>
                  {r.trueFalse.map((tf, i) => {
                    const tKey = `${rKey}-tf-${i}`;
                    const val = tfAnswers[tKey];
                    return (
                      <div key={i} className="flex items-start justify-between gap-2">
                        <span>{tf.statement}</span>
                        {!isPrint && (
                          <span className="flex gap-1 shrink-0">
                            {[true, false].map((b) => (
                              <button
                                key={String(b)}
                                type="button"
                                onClick={() => setTfAnswers((m) => ({ ...m, [tKey]: b }))}
                                className={`px-1.5 py-0.5 rounded border text-[9px] font-bold cursor-pointer ${
                                  val === b
                                    ? val === tf.answer
                                      ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#1E7E4E]'
                                      : 'bg-red-50 border-red-400 text-red-700'
                                    : 'border-[#D6C7AE]'
                                }`}
                              >
                                {b ? 'T' : 'F'}
                              </button>
                            ))}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-[#284E79]">Check:</p>
                  <p>{r.mcq.question}</p>
                  <div className="flex flex-wrap gap-1">
                    {r.mcq.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={isPrint}
                        onClick={() => setQuizAnswers((q) => ({ ...q, [mcKey]: idx }))}
                        className={`px-2 py-0.5 rounded border text-[10px] ${
                          !isPrint && quizAnswers[mcKey] === idx
                            ? idx === r.mcq.answer
                              ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#1E7E4E] font-bold'
                              : 'bg-red-50 border-red-400 text-red-700'
                            : 'bg-white border-[#D6C7AE]'
                        } ${!isPrint ? 'cursor-pointer' : ''}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <p className="pt-0.5"><strong>Fill in:</strong> {r.blank.prompt}</p>
                  <p><strong>Short Q:</strong> {r.shortQ.question}</p>
                </div>
              </div>
              {showKey && (
                <div className="text-[9.8px] text-[#166534] bg-[#EBF6EE] rounded px-2 py-1">
                  <strong>Key:</strong> TF: {r.trueFalse.map((t) => (t.answer ? 'T' : 'F')).join('/')} · MCQ: {r.mcq.options[r.mcq.answer]} · Blank: {r.blank.answer} · Q: {r.shortQ.answer}
                </div>
              )}
              {!isPrint && (
                <button
                  type="button"
                  onClick={() => setShowKeyMap((m) => ({ ...m, [rKey]: !m[rKey] }))}
                  className="text-[10px] font-bold text-[#3B6EA5] hover:underline cursor-pointer"
                >
                  {showKey ? 'Hide answers' : 'Check reading answers'}
                </button>
              )}
            </div>

            {/* I. Writing */}
            <InterchangeSectionHeader number="I" label="WRITING" title={`${u.writing.title} (min ${u.writing.minWords} words)`} />
            <div className="rounded-xl border border-[#E5D6BE] p-3 space-y-1.5 text-[10.8px]">
              <p className="text-[#1F2937]">{u.writing.task}</p>
              <p className="text-[#284E79] italic text-[10px]">Starter: {u.writing.starter}</p>
              <div className="space-y-3 pt-1">
                <div className="border-b border-dotted border-[#9CA3AF]" />
                <div className="border-b border-dotted border-[#9CA3AF]" />
                <div className="border-b border-dotted border-[#9CA3AF]" />
              </div>
              {showKey && (
                <p className="text-[10px] text-[#166534] bg-[#EBF6EE] rounded px-2 py-1 mt-1">
                  <strong>Sample:</strong> {u.writing.sampleAnswer}
                </p>
              )}
            </div>

            {/* J. Communication Activity Preview */}
            <InterchangeSectionHeader number="J" label="INTERACTIVE ACTIVITY" title={u.activity.title} />
            <div className="rounded-xl bg-[#FFF7DC] border border-[#EBD18A] p-2.5 flex items-center justify-between gap-3 text-[10.5px]">
              <div>
                <p className="font-bold text-[#7A3F05]">{u.activity.type} — {u.activity.objective}</p>
                <p className="text-[#374151] text-[10px] mt-0.5">{u.activity.materials}</p>
              </div>
              {!isPrint && (
                <button
                  type="button"
                  onClick={() => goTo(sectionStart.activities + Math.floor((u.number - 1) / 4))}
                  className="px-2.5 py-1.5 rounded-lg bg-[#D97A1B] text-white font-bold text-[10px] shrink-0 cursor-pointer"
                >
                  Open Game →
                </button>
              )}
            </div>
          </div>
          {renderFooter(item.pageNum, `Unit ${u.number} · Reading, Writing & Activity`, isPrint)}
        </div>
      );
    }

    // ---------------- PROGRESS CHECK (AFTER EVERY 2 UNITS) ----------------
    if (item.kind === 'progress-check') {
      const c = item.check;
      const key = `ee-check-${c.number}`;
      const showKey = isPrint || Boolean(showKeyMap[key]);
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3">
            <InterchangeTopRibbon height={22} label={`PROGRESS CHECK ${c.number}`} subLabel={c.unitsCovered.toUpperCase()} />
            <InterchangeSectionHeader number={c.number} label={`PROGRESS CHECK · ${c.unitsCovered}`} title={c.title} />

            {/* 3-level Self-Assessment */}
            <div className="rounded-xl border border-[#B6C8DF] bg-[#EAF2FB]/60 overflow-hidden text-[10.5px]">
              <div className="grid grid-cols-12 bg-[#3B6EA5] text-white px-3 py-1.5 font-extrabold text-[9.5px] uppercase">
                <span className="col-span-6">SELF-ASSESSMENT: I can...</span>
                <span className="col-span-2 text-center">Very well</span>
                <span className="col-span-2 text-center">OK</span>
                <span className="col-span-2 text-center">Needs practice</span>
              </div>
              <div className="divide-y divide-[#D2DFEE]">
                {c.canDo.map((skill, idx) => {
                  const sk = `${key}-can-${idx}`;
                  const chosen = selfAssess[sk];
                  return (
                    <div key={skill} className="grid grid-cols-12 items-center px-3 py-1.5">
                      <span className="col-span-6 pr-2 text-[#1F2937]">{skill}</span>
                      {[1, 2, 3].map((lvl) => (
                        <div key={lvl} className="col-span-2 flex justify-center">
                          <button
                            type="button"
                            disabled={isPrint}
                            onClick={() => setSelfAssess((m) => ({ ...m, [sk]: lvl }))}
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              chosen === lvl
                                ? lvl === 1
                                  ? 'bg-[#1E7E4E] border-[#1E7E4E] text-white'
                                  : lvl === 2
                                  ? 'bg-[#D97A1B] border-[#D97A1B] text-white'
                                  : 'bg-[#B91C1C] border-[#B91C1C] text-white'
                                : 'bg-white border-[#9CA3AF]'
                            } ${!isPrint ? 'cursor-pointer' : ''}`}
                          >
                            {chosen === lvl ? '✓' : ''}
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grammar MCQ */}
            <div className="rounded-xl border border-[#E5D6BE] p-3 space-y-2 text-[10.8px]">
              <div className="flex justify-between items-center">
                <p className="font-extrabold text-[#B45E09] uppercase text-[10px]">1. Grammar Review</p>
                {!isPrint && (
                  <button
                    type="button"
                    onClick={() => setShowKeyMap((m) => ({ ...m, [key]: !m[key] }))}
                    className="text-[10px] font-bold text-[#3B6EA5] hover:underline cursor-pointer"
                  >
                    {showKey ? 'Hide key' : 'Check answers'}
                  </button>
                )}
              </div>
              {c.grammarItems.map((g, idx) => {
                const mk = `${key}-g-${idx}`;
                const sel = quizAnswers[mk];
                return (
                  <div key={g.prompt} className="flex flex-wrap items-center justify-between gap-2">
                    <span><strong>{idx + 1}.</strong> {g.prompt}</span>
                    <div className="flex gap-1">
                      {g.options.map((opt, oi) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={isPrint}
                          onClick={() => setQuizAnswers((q) => ({ ...q, [mk]: oi }))}
                          className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                            !isPrint && sel === oi
                              ? oi === g.answer
                                ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#1E7E4E]'
                                : 'bg-red-50 border-red-400 text-red-700'
                              : 'bg-white border-[#D6C7AE]'
                          } ${!isPrint ? 'cursor-pointer' : ''}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vocab Match + Completion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
              <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-3 space-y-1">
                <p className="font-extrabold text-[#B45E09] uppercase text-[9.5px]">2. Vocabulary Match</p>
                {c.vocabMatch.map((vm, i) => (
                  <p key={vm.word}>
                    {i + 1}. {vm.definition} → <strong>{showKey ? vm.word : '________'}</strong>
                  </p>
                ))}
              </div>
              <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-3 space-y-1">
                <p className="font-extrabold text-[#B45E09] uppercase text-[9.5px]">3. Sentence Completion</p>
                {c.sentenceCompletion.map((sc, i) => (
                  <p key={sc.prompt}>
                    {i + 1}. {sc.prompt} {showKey && <strong className="text-[#1E7E4E]">({sc.answer})</strong>}
                  </p>
                ))}
              </div>
            </div>

            {/* Listening & Reading Mini */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
              <div className="rounded-xl bg-[#EAF2FB]/60 border border-[#B6C8DF] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-[#284E79] uppercase text-[9.5px]">4. Listening Mini</p>
                  {!isPrint && (
                    <button
                      type="button"
                      onClick={() => playOneLine(`${key}-lis`, c.listeningMini.script, 'F')}
                      className="text-[9.5px] font-bold text-[#284E79] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" /> Play
                    </button>
                  )}
                </div>
                <p>Q: {c.listeningMini.question}</p>
                {showKey && <p className="text-[#166534] font-semibold">Ans: {c.listeningMini.answer}</p>}
              </div>
              <div className="rounded-xl bg-[#FFFDF8] border border-[#E5D6BE] p-3 space-y-1">
                <p className="font-extrabold text-[#B45E09] uppercase text-[9.5px]">5. Reading Mini</p>
                <p className="italic text-[#374151]">{c.readingMini.text}</p>
                <p>Q: {c.readingMini.question}</p>
                {showKey && <p className="text-[#166534] font-semibold">Ans: {c.readingMini.answer}</p>}
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF7DC] border border-[#D97A1B] p-3 space-y-1 text-[10.5px]">
              <p><strong>6. Conversation Task:</strong> {c.conversationTask}</p>
              <p className="text-[#7A3F05]"><strong>WHAT’S NEXT?</strong> {c.whatsNext}</p>
            </div>
          </div>
          {renderFooter(item.pageNum, `Progress Check ${c.number} · ${c.unitsCovered}`, isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: INTERACTIVE ACTIVITIES ----------------
    if (item.kind === 'activities') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3">
            <InterchangeTopRibbon height={20} label="COMMUNICATION ACTIVITIES" subLabel={`PART ${item.part} OF 4`} />
            <InterchangeSectionHeader number="J" label="INTERACTIVE ACTIVITIES" title={`Units ${item.units[0].number}–${item.units[item.units.length - 1].number}`} />
            <div className="space-y-2.5 text-[10.5px]">
              {item.units.map((u) => (
                <div key={u.id} className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF9] p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-[#1F2937]">
                      <span className="text-[#D97A1B] font-mono mr-1">Activity {u.number}:</span>
                      {u.activity.title}
                    </p>
                    <span className="px-2 py-0.5 rounded bg-[#EAF2FB] text-[#284E79] text-[9.5px] font-bold">
                      {u.activity.type}
                    </span>
                  </div>
                  <p className="text-[#374151]"><strong>Goal:</strong> {u.activity.objective} · <strong>Materials:</strong> {u.activity.materials}</p>
                  <p className="text-[#1F2937]">{u.activity.instructions}</p>
                  <div className="bg-[#FFF7DC] border border-[#EBD18A] rounded px-2.5 py-1 text-[10px]">
                    <strong>Model:</strong> “{u.activity.exampleDialogue[0]}” — “{u.activity.exampleDialogue[1]}”
                  </div>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, 'Interactive Communication Activities', isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: GRAMMAR REFERENCE ----------------
    if (item.kind === 'grammar-ref') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-3">
            <InterchangeTopRibbon height={20} label="GRAMMAR REFERENCE" subLabel={`PART ${item.part} OF 5 · 26 TOPICS`} />
            <InterchangeSectionHeader number="G" label="COMPREHENSIVE GRAMMAR REFERENCE" title={`Topics #${item.items[0].number}–#${item.items[item.items.length - 1].number}`} />
            <div className="space-y-2 text-[10.2px]">
              {item.items.map((g) => (
                <div key={g.number} className="rounded-xl border border-[#B6C8DF] bg-[#F7FAFE] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-[#284E79]">#{g.number} {g.title}</p>
                    <span className="font-mono text-[9.5px] text-[#9A4A06] font-bold">{g.structure}</span>
                  </div>
                  <p className="text-[#374151]">{g.explanation}</p>
                  <p className="text-[#1F2937]">
                    <span className="text-[#1E7E4E] font-bold">+</span> {g.positive} ·{' '}
                    <span className="text-[#B91C1C] font-bold">–</span> {g.negative} ·{' '}
                    <span className="text-[#284E79] font-bold">?</span> {g.question}
                  </p>
                  <div className="flex flex-wrap justify-between gap-2 text-[9.8px] text-[#4B5563]">
                    <span><strong className="text-[#991B1B]">Avoid:</strong> {g.commonMistake}</span>
                    <span><strong>Try:</strong> {g.quickPractice} → <strong className="text-[#1E7E4E]">{g.answer}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Grammar Reference · Part ${item.part}`, isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: VOCAB ALPHABETICAL ----------------
    if (item.kind === 'vocab-alpha') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-2.5">
            <InterchangeTopRibbon height={18} label="VOCABULARY REFERENCE" subLabel={`A–Z · PART ${item.part} OF 2`} />
            <InterchangeSectionHeader number="V" label="ALPHABETICAL WORD LIST" title={`${item.items.length} Entries (with Unit # & Arabic)`} />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-0.5 text-[8.4px] leading-tight">
              {item.items.map((w) => (
                <div key={`${w.unitNumber}-${w.word}`} className="flex items-center justify-between border-b border-[#EFE4D0] py-0.5 gap-1">
                  <span className="truncate">
                    <strong className="text-[#1F2937]">{w.word}</strong>{' '}
                    <span className="text-[#6B7280] font-mono">U{w.unitNumber}</span>
                  </span>
                  <span className="text-[#9A4A06] font-semibold shrink-0" dir="rtl">{w.ar}</span>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Vocabulary Index A–Z · Part ${item.part}`, isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: VOCAB BY CATEGORY ----------------
    if (item.kind === 'vocab-cat') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-2.5">
            <InterchangeTopRibbon height={18} label="VOCABULARY BY CATEGORY" subLabel={`PART ${item.part} OF 2`} />
            <InterchangeSectionHeader number="C" label="THEMATIC WORD GROUPS" title="Organized for Fast Review" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[9px]">
              {item.categories.map(([cat, words]) => (
                <div key={cat} className="rounded-lg border border-[#E5D6BE] bg-[#FFFDF9] p-2">
                  <p className="font-extrabold uppercase text-[#B45E09] text-[8.5px] tracking-wider mb-0.5">
                    {cat} ({words.length})
                  </p>
                  <p className="text-[#374151] leading-snug">
                    {words.map((w) => `${w.word} (${w.ar})`).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Vocabulary by Category · Part ${item.part}`, isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: PRONUNCIATION GUIDE ----------------
    if (item.kind === 'pronunciation-ref') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            <InterchangeTopRibbon height={22} label="PRONUNCIATION REFERENCE" subLabel="SOUNDS · STRESS · INTONATION" />
            <InterchangeSectionHeader number="P" label="PRONUNCIATION GUIDE" title="Speak Clearly & Confidently" />
            <div className="space-y-2.5 text-xs">
              {PRONUNCIATION_GUIDE.map((itemP, i) => (
                <div key={itemP.topic} className="rounded-xl border border-[#B6C8DF] bg-[#EAF2FB]/60 p-3 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#3B6EA5] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-extrabold text-[#1F2937]">{itemP.topic}</p>
                    <p className="text-[#374151] text-[11px] leading-snug">{itemP.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, 'Pronunciation Reference', isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: AUDIO PRODUCTION PLAN & SCRIPTS ----------------
    if (item.kind === 'audio-scripts') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-2.5">
            <InterchangeTopRibbon height={18} label="AUDIO PRODUCTION SCRIPTS" subLabel={`PART ${item.part} OF 4`} />
            <InterchangeSectionHeader number="♪" label="AUDIO SCRIPTS" title={`Units ${item.units[0].number}–${item.units[item.units.length - 1].number}`} />
            <div className="space-y-2 text-[9px] leading-snug">
              {item.units.map((u) => (
                <div key={u.id} className="rounded-lg border border-[#E5D6BE] bg-[#FFFDF9] p-2 space-y-1">
                  <p className="font-extrabold text-[#9A4A06] text-[9.5px]">
                    Unit {u.number}: {u.title} (Tracks {String(u.number).padStart(2, '0')}.01–06 · QR: {u.qrSlug})
                  </p>
                  <p className="text-[#374151]">
                    <strong>Conv 1 ({u.conversations[0].title}):</strong>{' '}
                    {u.conversations[0].lines.map((l) => `${l.speaker}: ${l.text}`).join(' ')}
                  </p>
                  <p className="text-[#374151]">
                    <strong>Listening ({u.listening.title}):</strong>{' '}
                    {u.listening.script.map((l) => `${l.speaker}: ${l.text}`).join(' ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, `Audio Scripts · Part ${item.part}`, isPrint)}
        </div>
      );
    }

    // ---------------- BACK MATTER: COMPLETE ANSWER KEY ----------------
    if (item.kind === 'answer-key') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-2.5">
            <InterchangeTopRibbon height={18} label="COMPLETE ANSWER KEY" subLabel={`PART ${item.part} OF 4`} />
            <InterchangeSectionHeader number="✓" label="ANSWER KEY & WRITING SAMPLES" title={`Units ${item.units[0].number}–${item.units[item.units.length - 1].number}`} />
            <div className="space-y-2 text-[9.1px] leading-snug">
              {item.units.map((u) => (
                <div key={u.id} className="rounded-lg border border-[#B8DBC2] bg-[#F4FBF6] p-2 space-y-0.5">
                  <p className="font-extrabold text-[#166534]">Unit {u.number} — {u.title}</p>
                  <p>
                    <strong>Grammar:</strong> A) {u.grammar.exercises.complete.answer} · B) {u.grammar.exercises.choose.options[u.grammar.exercises.choose.answer]} · C) {u.grammar.exercises.correctMistake.right} · D) {u.grammar.exercises.wordOrder.answer}
                  </p>
                  <p>
                    <strong>Listening:</strong> 1) {u.listening.choose.options[u.listening.choose.answer]} · 2) {u.listening.complete.answer} · 3) {u.listening.answerQ.answer}
                  </p>
                  <p>
                    <strong>Reading:</strong> TF {u.reading.trueFalse.map((t) => (t.answer ? 'T' : 'F')).join('/')} · MCQ {u.reading.mcq.options[u.reading.mcq.answer]} · Blank {u.reading.blank.answer} · Q {u.reading.shortQ.answer}
                  </p>
                  <p className="italic text-[#374151]"><strong>Writing Sample:</strong> {u.writing.sampleAnswer}</p>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                {item.checks.map((c) => (
                  <div key={c.number} className="rounded-lg border border-[#EBD18A] bg-[#FFFDF2] p-2">
                    <p className="font-extrabold text-[#7A3F05]">Progress Check {c.number} ({c.unitsCovered})</p>
                    <p>
                      G: {c.grammarItems.map((g) => g.options[g.answer]).join(' / ')} · V: {c.vocabMatch.map((v) => v.word).join(', ')}
                    </p>
                    <p>
                      Comp: {c.sentenceCompletion.map((s) => s.answer).join(' / ')} · L: {c.listeningMini.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {renderFooter(item.pageNum, `Answer Key · Part ${item.part}`, isPrint)}
        </div>
      );
    }

    // ---------------- FINAL SELF-ASSESSMENT & TIPS ----------------
    if (item.kind === 'final-tips') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-4">
            <InterchangeTopRibbon height={22} label="FINAL REVIEW" subLabel="SELF-ASSESSMENT & STUDY TIPS" />
            <InterchangeSectionHeader number="★" label="FINAL SELF-ASSESSMENT" title="Celebrate Your Beginner Achievement!" />
            <div className="rounded-xl border border-[#E5D6BE] bg-[#FFFDF8] p-4 space-y-1.5 text-[11px]">
              {[
                'I can introduce myself, ask personal questions, and share contact details.',
                'I can describe rooms, clothes, weather, jobs, food habits, and daily routines.',
                'I can give clear street directions and ask polite questions.',
                'I can talk about future plans (be going to) and past weekends (Simple Past).',
                'I can take polite phone messages and respond to invitations.',
              ].map((line, i) => (
                <div key={line} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded border border-[#D97A1B] inline-flex items-center justify-center text-[10px] font-bold text-[#D97A1B]">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </div>

            <InterchangeSectionHeader number="!" label="ENGLISH LEARNING TIPS" title="Six Habits of Confident Speakers" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              {ENGLISH_LEARNING_TIPS.map((tip, i) => (
                <div key={tip} className="rounded-xl border border-[#B6C8DF] bg-[#EAF2FB]/60 p-3 flex items-start gap-2">
                  <span className="font-mono font-black text-[#3B6EA5]">{i + 1}.</span>
                  <span className="text-[#1F2937]">{tip}</span>
                </div>
              ))}
            </div>
          </div>
          {renderFooter(item.pageNum, 'Final Self-Assessment & Tips', isPrint)}
        </div>
      );
    }

    // ---------------- CREDITS ----------------
    if (item.kind === 'credits') {
      return (
        <div className={`flex flex-col justify-between bg-white h-full ${pad}`}>
          <div className="space-y-5">
            <InterchangeTopRibbon height={22} label="ACKNOWLEDGMENTS" subLabel="CREDITS & EDITION NOTES" />
            <InterchangeSectionHeader number="©" label="ACKNOWLEDGMENTS & CREDITS" title="Everyday English · First Edition" />
            <div className="space-y-3 text-xs text-[#374151] leading-relaxed">
              <p>
                <strong>Everyday English: A Complete Beginner’s Course</strong> was designed to give learners and
                teachers a complete, joyful, print-ready coursebook that connects classroom clarity with instant
                digital audio, QR links, and interactive practice.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                <div className="rounded-xl border border-[#E5D6BE] p-3.5 bg-[#FFFDF8]">
                  <p className="font-extrabold text-[#B45E09] uppercase text-[10px]">Production Credits</p>
                  <p className="mt-1">Curriculum Architecture &amp; Content: Smart English Press</p>
                  <p>Design System: Modern International Publishing Palette</p>
                  <p>Audio Cast: Dual American English Voice Tracks (Puck / Zephyr)</p>
                </div>
                <div className="rounded-xl border border-[#E5D6BE] p-3.5 bg-[#FFFDF8]">
                  <p className="font-extrabold text-[#284E79] uppercase text-[10px]">Series Continuation</p>
                  <p className="mt-1">After Unit 16, learners are ready for:</p>
                  <p>• English Journey 2B (A2+)</p>
                  <p>• Kanari English Idioms — Part 2 (B1–B2)</p>
                </div>
              </div>
              <p className="text-[11px] text-[#6B7280]" dir="rtl">
                شكر وتقدير لكل طالب ومعلم يسعى لتعلم اللغة الإنجليزية بخطوات واثقة ومنهجية واضحة.
              </p>
            </div>
          </div>
          {renderFooter(item.pageNum, 'Acknowledgments & Credits', isPrint)}
        </div>
      );
    }

    // ---------------- BACK COVER ----------------
    return (
      <div
        className={`flex flex-col justify-between bg-[#1F2937] text-white border-2 border-[#D97A1B] ${
          isPrint ? 'h-full p-7' : 'min-h-[760px] p-7'
        }`}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#D97A1B]/60 pb-3">
            <span className="text-xl font-black tracking-tight text-[#F5B318]">EVERYDAY ENGLISH</span>
            <span className="text-xs font-mono font-bold text-[#FFF7DC]">CEFR A1 → EARLY A2</span>
          </div>
          <h2 className="text-3xl font-extrabold leading-tight">
            A Complete Beginner’s Course for Real-World Communication
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed max-w-xl">
            From your very first greeting to confident everyday conversations, past weekend stories, directions,
            phone messages, and invitations — <strong>Everyday English</strong> gives you everything inside one
            beautifully organized, printable {total}-page student textbook.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              ['16', 'Full Units'],
              ['8', 'Progress Checks'],
              ['256', 'Core Words'],
              ['26', 'Grammar Topics'],
            ].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/10 border border-white/20 py-3">
                <p className="text-2xl font-black text-[#F5B318] tabular-nums">{n}</p>
                <p className="text-[11px] text-slate-200">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-5 border-t border-[#D97A1B]/60 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="font-bold text-[#F5B318]">{EVERYDAY_BOOK_META.publisher}</p>
            <p className="text-slate-300">{EVERYDAY_BOOK_META.edition} · Printable A4 Edition</p>
            <p className="text-slate-400 text-[11px]">Includes complete Audio Scripts &amp; Answer Key</p>
          </div>
          <div className="bg-white p-1.5 rounded-lg">
            <QrCodeBadge slug="ee-u1" label="Digital Audio" size={72} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Screen Interactive Textbook Reader */}
      <div className="screen-reader-only flex flex-col flex-1 bg-[#EAE5DC] min-h-[calc(100vh-4rem)]">
        {/* Top Toolbar */}
        <div className="no-print sticky top-16 z-30 bg-[#1F2937] text-white border-b border-[#D97A1B]/60 px-3 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onBackToLibrary}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {isAr ? 'المكتبة' : 'Library'}
              </button>
              <button
                type="button"
                onClick={() => setShowToc((s) => !s)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                <List className="w-3.5 h-3.5 text-[#F5B318]" />
                {isAr ? 'الفهرس' : 'Contents'}
              </button>
              <span className="hidden lg:inline text-xs font-bold text-[#FFF7DC] truncate max-w-[200px]">
                EVERYDAY ENGLISH · A1–A2
              </span>
            </div>

            {/* Page Nav */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = parseInt(inputVal, 10);
                  if (!Number.isNaN(num)) goTo(num);
                }}
                className="flex items-center gap-1 text-xs font-mono"
              >
                <input
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="w-12 text-center bg-white text-[#1F2937] font-bold rounded py-1 text-xs"
                  aria-label="Page number"
                />
                <span className="text-slate-300">/ {total}</span>
              </form>
              <button
                type="button"
                onClick={goNext}
                disabled={page >= total}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setAudioEngine((e) => (e === 'studio' ? 'device' : 'studio'))}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer hidden sm:inline"
                title="Switch voice quality"
              >
                {audioEngine === 'studio' ? 'AI Voice' : 'Fast Voice'}
              </button>
              <button
                type="button"
                onClick={() => setAudioRate((r) => (r === 1 ? 0.75 : r === 0.75 ? 1.2 : 1))}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono font-bold cursor-pointer"
              >
                {audioRate}×
              </button>
              {playingKey && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setPlayingKey(null);
                    setActiveLineId(null);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" /> Stop
                </button>
              )}
              <button
                type="button"
                onClick={() => setSpreadMode((s) => !s)}
                className="hidden md:inline-flex p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                title={spreadMode ? 'Single page view' : 'Two-page spread'}
              >
                {spreadMode ? <RectangleVertical className="w-4 h-4" /> : <Columns2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowQr((q) => !q)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                title="Unit QR code"
              >
                <QrCode className="w-4 h-4 text-[#F5B318]" />
              </button>
              {onOpenTutor && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor({
                      title: `Everyday English — Unit ${activeUnit.number}: ${activeUnit.title}`,
                      topic: `${activeUnit.topic} (${activeUnit.grammar.title})`,
                      idioms: activeUnit.wordPower.words.slice(0, 10).map((w) => w.word),
                      summary: activeUnit.objectives.join(' '),
                    })
                  }
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  title="Ask AI Tutor about this unit"
                >
                  <MessageSquare className="w-4 h-4 text-[#93C5FD]" />
                </button>
              )}
              <button
                type="button"
                onClick={triggerFullBookPdf}
                disabled={printAllReady}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97A1B] hover:bg-[#B45E09] text-white text-xs font-extrabold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {printAllReady ? (isAr ? 'جاري التجهيز...' : 'Preparing...') : isAr ? 'PDF كامل' : 'Full PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Unit QR Popover */}
        {showQr && (
          <div className="no-print fixed top-32 right-4 z-50 bg-white border-2 border-[#D97A1B] rounded-2xl shadow-2xl p-4 w-56 space-y-2 text-center">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1F2937]">Unit {activeUnit.number} QR</span>
              <button type="button" onClick={() => setShowQr(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <div className="flex justify-center">
              <QrCodeBadge slug={activeUnit.qrSlug} label={activeUnit.title} size={132} />
            </div>
            <p className="text-[10.5px] font-mono text-[#6B7280]">/q/{activeUnit.qrSlug}</p>
          </div>
        )}

        {/* Contents Drawer */}
        {showToc && (
          <div className="no-print fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setShowToc(false)} />
            <aside className="relative z-10 w-80 max-w-[88vw] bg-white h-full shadow-2xl flex flex-col">
              <div className="p-4 bg-[#1F2937] text-white flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono text-[#F5B318]">EVERYDAY ENGLISH</p>
                  <p className="font-extrabold text-sm">{total} Pages · 16 Units</p>
                </div>
                <button type="button" onClick={() => setShowToc(false)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-3 border-b border-[#E5D6BE] text-xs font-bold">
                {(['units', 'pages', 'audio'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTocTab(t)}
                    className={`py-2.5 capitalize cursor-pointer ${
                      tocTab === t ? 'text-[#D97A1B] border-b-2 border-[#D97A1B]' : 'text-[#6B7280]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs">
                {tocTab === 'units' &&
                  EVERYDAY_UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        goTo(unitStartPages[u.number]);
                        setShowToc(false);
                      }}
                      className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#FFF7DC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[#1F2937]">
                        <span className="font-mono text-[#D97A1B] mr-1">U{u.number}</span>
                        {isAr ? u.titleAr : u.title}
                      </span>
                      <span className="font-mono text-[#6B7280] tabular-nums">{unitStartPages[u.number]}</span>
                    </button>
                  ))}
                {tocTab === 'pages' &&
                  pages.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        goTo(p.pageNum);
                        setShowToc(false);
                      }}
                      className={`w-full text-start px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 cursor-pointer ${
                        page === p.pageNum ? 'bg-[#FFF4D6] text-[#9A4A06] font-bold' : 'hover:bg-[#F5F2EC]'
                      }`}
                    >
                      <span className="truncate">{isAr ? p.labelAr : p.label}</span>
                      <span className="font-mono text-[#6B7280] tabular-nums">{p.pageNum}</span>
                    </button>
                  ))}
                {tocTab === 'audio' &&
                  EVERYDAY_UNITS.map((u) => (
                    <div key={u.id} className="px-3 py-2 border-b border-[#F2E9D9] space-y-1">
                      <p className="font-bold text-[#1F2937]">Unit {u.number}: {u.title}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <AudioTrackBadge
                          track={`${String(u.number).padStart(2, '0')}.02`}
                          label="Conv 1"
                          playing={playingKey === `ee-u${u.number}-c0`}
                          onClick={() => playDialogue(`ee-u${u.number}-c0`, u.conversations[0].lines)}
                        />
                        <AudioTrackBadge
                          track={`${String(u.number).padStart(2, '0')}.03`}
                          label="Conv 2"
                          playing={playingKey === `ee-u${u.number}-c1`}
                          onClick={() => playDialogue(`ee-u${u.number}-c1`, u.conversations[1].lines)}
                        />
                        <AudioTrackBadge
                          track={`${String(u.number).padStart(2, '0')}.05`}
                          label="Listen"
                          playing={playingKey === `ee-u${u.number}-lis`}
                          onClick={() => playDialogue(`ee-u${u.number}-lis`, u.listening.script)}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </aside>
          </div>
        )}

        {/* Open Book Stage */}
        <div
          className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 flex flex-col items-center justify-center"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (dx < -60) goNext();
            if (dx > 60) goPrev();
            touchStartX.current = null;
          }}
        >
          <div
            className={`w-full grid gap-0 shadow-2xl rounded-xl overflow-hidden border border-[#C9BCAA] bg-white ${
              rightPage ? 'grid-cols-1 lg:grid-cols-2 max-w-[1340px]' : 'grid-cols-1 max-w-[700px]'
            }`}
          >
            <div className={rightPage ? 'lg:border-r-2 lg:border-[#D6C7AE]' : ''}>
              {leftPage && renderPage(leftPage, false)}
            </div>
            {rightPage && <div>{renderPage(rightPage, false)}</div>}
          </div>

          {/* Bottom Scrubber */}
          <div className="no-print w-full max-w-[900px] mt-5 flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#4B5563] tabular-nums">1</span>
            <input
              type="range"
              min={1}
              max={total}
              value={page}
              onChange={(e) => goTo(Number(e.target.value))}
              className="flex-1 accent-[#D97A1B] cursor-pointer"
              aria-label="Jump to page"
            />
            <span className="text-xs font-mono font-bold text-[#4B5563] tabular-nums">{total}</span>
          </div>
        </div>
      </div>

      {/* Standalone Full A4 Print-to-PDF Stack */}
      <div className="print-only-stack">
        {pages.map((p) => (
          <div key={p.id} className="a4-print-page">
            {renderPage(p, true)}
          </div>
        ))}
      </div>
    </>
  );
}
