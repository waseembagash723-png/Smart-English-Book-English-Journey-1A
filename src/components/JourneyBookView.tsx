import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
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
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { JourneyBook, JourneyUnit, Lang } from '../types';
import { buildJourneyGlossary, getJourneyUnitPhoto } from '../data/journeyIndex';
import { playConversationSequence, speakLine, stopAllAudio, type AudioEngineMode } from '../lib/audio';
import {
  AudioTrackBadge,
  GrammarFocusBox,
  InterchangeSectionHeader,
  InterchangeTipBox,
  InterchangeTopRibbon,
  InterchangeUnitHeading,
} from './InterchangeUI';
import QrCodeBadge, { ScanToListenQr } from './QrCodeBadge';
import {
  JOURNEY_1A_AUDIO_REGISTRY,
  getUnitAudioAsset,
} from '../data/journey1AAudioRegistry';
import {
  ClassroomLanguagePage,
  GrammarPlusAnswerKeyPage,
  GrammarPlusPage,
  KanariAcknowledgmentsPage,
  KanariBackCoverPage,
  KanariFrontCoverPage,
  KanariTitlePage,
  PlanOfBookSpreadPage,
  ProgressCheckPage,
  UnitActivitiesBackPage,
} from './JourneyBookExtras';
import { KANARI_CARD_THEMES } from './KanariOrnaments';

type JourneyPageItem =
  | { id: string; pageNum: number; kind: 'cover'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'title'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'acknowledgments'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'welcome'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'classroom'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'placement'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'plan-1'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'plan-2'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p1'; unit: JourneyUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p2'; unit: JourneyUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-p3'; unit: JourneyUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'progress-check'; unitA: JourneyUnit; unitB: JourneyUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'project'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'activities-1'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'activities-2'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'glossary'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-ref'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-plus-1'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-plus-2'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-plus-key'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'answer-key'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'audio-index-1'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'audio-index-2'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'back'; label: string; labelAr: string };

function buildJourneyPages(book: JourneyBook): JourneyPageItem[] {
  const pages: JourneyPageItem[] = [];
  let n = 1;
  pages.push({ id: 'cover', pageNum: n++, kind: 'cover', label: `Cover — ${book.title}`, labelAr: `الغلاف — ${book.titleAr}` });
  pages.push({ id: 'title', pageNum: n++, kind: 'title', label: 'Title Page', labelAr: 'صفحة العنوان' });
  pages.push({ id: 'acknowledgments', pageNum: n++, kind: 'acknowledgments', label: 'Copyright & Acknowledgments', labelAr: 'الحقوق والشكر والتقدير' });
  pages.push({ id: 'welcome', pageNum: n++, kind: 'welcome', label: 'Welcome & How to Use', labelAr: 'مرحباً ودليل الاستخدام' });
  pages.push({ id: 'classroom', pageNum: n++, kind: 'classroom', label: 'Classroom Language', labelAr: 'لغة الصف الدراسي' });
  pages.push({ id: 'placement', pageNum: n++, kind: 'placement', label: 'Placement Self-Check', labelAr: 'اختبار تحديد المستوى' });
  pages.push({ id: 'plan-1', pageNum: n++, kind: 'plan-1', label: 'Plan of Book (Units 1–6)', labelAr: 'خطة الكتاب (الوحدات 1–6)' });
  pages.push({ id: 'plan-2', pageNum: n++, kind: 'plan-2', label: 'Plan of Book (Units 7–12)', labelAr: 'خطة الكتاب (الوحدات 7–12)' });

  book.units.forEach((unit, idx) => {
    pages.push({ id: `${unit.id}-p1`, pageNum: n++, kind: 'unit-p1', unit, label: `Unit ${unit.number}: ${unit.title}`, labelAr: `الوحدة ${unit.number}: ${unit.titleAr}` });
    pages.push({ id: `${unit.id}-p2`, pageNum: n++, kind: 'unit-p2', unit, label: `U${unit.number} Conversation & Audio`, labelAr: `و${unit.number} المحادثة والاستماع` });
    pages.push({ id: `${unit.id}-p3`, pageNum: n++, kind: 'unit-p3', unit, label: `U${unit.number} Grammar, Read & Review`, labelAr: `و${unit.number} القواعد والقراءة والمراجعة` });

    // Interchange-style Progress Check right after every 2 units (2, 4, 6, 8, 10, 12)
    if ((idx + 1) % 2 === 0 && idx > 0) {
      const prevUnit = book.units[idx - 1];
      pages.push({
        id: `pc-${prevUnit.number}-${unit.number}`,
        pageNum: n++,
        kind: 'progress-check',
        unitA: prevUnit,
        unitB: unit,
        label: `Progress Check: Units ${prevUnit.number}–${unit.number}`,
        labelAr: `مراجعة وتقييم ذاتي: الوحدتان ${prevUnit.number}–${unit.number}`,
      });
    }
  });

  pages.push({ id: 'project', pageNum: n++, kind: 'project', label: `Final Project: ${book.finalProject.title}`, labelAr: `المشروع النهائي: ${book.finalProject.titleAr}` });
  pages.push({ id: 'activities-1', pageNum: n++, kind: 'activities-1', label: 'Class Activities (Units 1–6)', labelAr: 'أنشطة الصف (الوحدات 1–6)' });
  pages.push({ id: 'activities-2', pageNum: n++, kind: 'activities-2', label: 'Class Activities (Units 7–12)', labelAr: 'أنشطة الصف (الوحدات 7–12)' });
  pages.push({ id: 'glossary', pageNum: n++, kind: 'glossary', label: 'Vocabulary Glossary (A–Z)', labelAr: 'مسرد المفردات (A–Z)' });
  pages.push({ id: 'grammar-ref', pageNum: n++, kind: 'grammar-ref', label: 'Grammar Reference (Units 1–12)', labelAr: 'مرجع القواعد الشامل' });
  pages.push({ id: 'grammar-plus-1', pageNum: n++, kind: 'grammar-plus-1', label: 'Grammar Plus (Units 1–6)', labelAr: 'تمارين القواعد الإضافية (1–6)' });
  pages.push({ id: 'grammar-plus-2', pageNum: n++, kind: 'grammar-plus-2', label: 'Grammar Plus (Units 7–12)', labelAr: 'تمارين القواعد الإضافية (7–12)' });
  pages.push({ id: 'grammar-plus-key', pageNum: n++, kind: 'grammar-plus-key', label: 'Grammar Plus Answer Key', labelAr: 'مفتاح إجابات القواعد الإضافية' });
  pages.push({ id: 'answer-key', pageNum: n++, kind: 'answer-key', label: 'Complete Answer Key', labelAr: 'مفتاح الإجابات الكامل' });
  pages.push({ id: 'audio-index-1', pageNum: n++, kind: 'audio-index-1', label: 'QR Audio Directory (Units 1–6)', labelAr: 'دليل رموز الصوت QR (1–6)' });
  pages.push({ id: 'audio-index-2', pageNum: n++, kind: 'audio-index-2', label: 'QR Audio Directory (Units 7–12)', labelAr: 'دليل رموز الصوت QR (7–12)' });
  pages.push({ id: 'back', pageNum: n++, kind: 'back', label: 'Back Cover', labelAr: 'الغلاف الخلفي' });
  return pages;
}

interface JourneyBookViewProps {
  book: JourneyBook;
  lang: Lang;
  initialUnitNumber?: number;
  autoPrint?: boolean;
  singleBookMode?: boolean;
  onBackToLibrary: () => void;
  onOpenAudioPlayer?: (slug: string) => void;
  onOpenAudioRegistry?: () => void;
  onOpenTutor?: (context: { title: string; topic: string; idioms: string[]; summary: string }) => void;
}

export default function JourneyBookView({
  book,
  lang,
  initialUnitNumber,
  autoPrint = false,
  singleBookMode = false,
  onBackToLibrary,
  onOpenAudioPlayer,
  onOpenAudioRegistry,
  onOpenTutor,
}: JourneyBookViewProps) {
  const isAr = lang === 'ar';
  const pages = useMemo(() => buildJourneyPages(book), [book]);
  const glossary = useMemo(() => buildJourneyGlossary(book), [book]);
  const total = pages.length;

  const unitStartPages = useMemo(() => {
    const map: Record<number, number> = {};
    pages.forEach((p) => {
      if (p.kind === 'unit-p1') map[p.unit.number] = p.pageNum;
    });
    return map;
  }, [pages]);

  const progressCheckPages = useMemo(() => {
    const map: Record<number, number> = {};
    pages.forEach((p) => {
      if (p.kind === 'progress-check') map[p.unitB.number] = p.pageNum;
    });
    return map;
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
  const [tocTab, setTocTab] = useState<'pages' | 'tracks'>('pages');
  const [showQr, setShowQr] = useState(false);
  const [audioEngine, setAudioEngine] = useState<AudioEngineMode>('studio');
  const [audioRate, setAudioRate] = useState<number>(1);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [hideScriptMap, setHideScriptMap] = useState<Record<string, boolean>>({});
  const [showArMap, setShowArMap] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [selfAssess, setSelfAssess] = useState<Record<string, number>>({});
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);
  const [turnKey, setTurnKey] = useState(0);
  const [printAllReady, setPrintAllReady] = useState(false);

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setPage(initialPage);
    setInputVal(String(initialPage));
    setQuizAnswers({});
    setSelfAssess({});
  }, [book.id, initialPage]);

  useEffect(() => () => stopAllAudio(), []);

  const triggerFullBookPdf = () => {
    stopAllAudio();
    const prevTitle = document.title;
    document.title = 'ENGLISH-JOURNEY-1A-KANARI-A1-Students-Book';
    setPrintAllReady(true);
    // Allow QR data URLs and layout to settle before opening Print / Save as PDF dialog
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
        setPrintAllReady(false);
      }, 500);
    }, 450);
  };

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => triggerFullBookPdf(), 550);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint, book.id]);

  const audioTracks = useMemo(
    () =>
      JOURNEY_1A_AUDIO_REGISTRY.map((asset) => {
        const base = unitStartPages[asset.unitNumber] || 1;
        const pageOffset =
          asset.exerciseType === 'VOCABULARY'
            ? 0
            : asset.exerciseType === 'GRAMMAR' || asset.exerciseType === 'READING'
            ? 2
            : 1;
        return {
          track: asset.trackCode.replace('Track ', ''),
          title: `U${asset.unitNumber} ${asset.exerciseType}`,
          titleAr: asset.labelAr,
          pageNum: base + pageOffset,
        };
      }),
    [unitStartPages]
  );

  const visibleIndices = useMemo(() => {
    if (!spreadMode || page === 1) return [page - 1];
    const left = page % 2 === 0 ? page : page - 1;
    const right = left + 1;
    return right <= total ? [left - 1, right - 1] : [left - 1];
  }, [page, spreadMode, total]);

  const jumpTo = (target: number, dir?: 'next' | 'prev') => {
    stopAllAudio();
    setPlayingKey(null);
    const safe = Math.max(1, Math.min(total, target));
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

  const playClip = async (key: string, text: string, voiceHint: 'female' | 'male' | 'default' = 'default') => {
    if (playingKey === key) {
      stopAllAudio();
      setPlayingKey(null);
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    const voice = voiceHint === 'male' ? 'Puck' : voiceHint === 'female' ? 'Zephyr' : 'Kore';
    try {
      await speakLine({ text, engine: audioEngine, rate: audioRate, voice });
    } catch {
      // ignore playback interruption
    } finally {
      setPlayingKey((cur) => (cur === key ? null : cur));
    }
  };

  const playUnitConversation = async (unit: JourneyUnit) => {
    const key = `conv-${unit.id}`;
    if (playingKey === key) {
      stopAllAudio();
      setPlayingKey(null);
      return;
    }
    stopAllAudio();
    setPlayingKey(key);
    try {
      await playConversationSequence({
        lines: unit.conversation.map((l, idx) => ({
          id: `${unit.id}-${idx}`,
          speaker: l.speaker,
          text: l.text,
          voice: l.gender === 'M' ? 'Puck' : 'Zephyr',
        })),
        engine: audioEngine,
        rate: audioRate,
      });
    } finally {
      setPlayingKey((cur) => (cur === key ? null : cur));
    }
  };

  const renderPageFooter = (item: JourneyPageItem, unitTitle?: string) => (
    <div className="mt-auto pt-3 flex items-center gap-3 text-[9.5px] text-[#475569] font-medium">
      <span className="truncate font-editorial font-semibold text-[#071A38] max-w-[38%]">
        {unitTitle || book.title}
      </span>
      <span className="flex-1 h-[1px] bg-gradient-to-r from-[#E2E8F0] via-[#CBD5E1] to-[#C89B2B]/55" />
      <span className="w-7 h-7 rounded-full bg-[#071A38] border-[1.5px] border-[#C89B2B] text-[#ECD078] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 tabular-nums shadow-xs">
        {item.pageNum}
      </span>
      <span className="flex-1 h-[1px] bg-gradient-to-l from-[#E2E8F0] via-[#CBD5E1] to-[#C89B2B]/55" />
      <span className="uppercase tracking-[0.18em] font-mono font-bold text-[#071A38] whitespace-nowrap shrink-0">
        {book.cefr} · {book.code}
      </span>
    </div>
  );

  const renderSinglePage = (item: JourneyPageItem, forPrint = false) => {
    const heightClass = forPrint ? 'min-h-[268mm]' : 'min-h-[760px]';

    if (item.kind === 'cover') {
      return (
        <KanariFrontCoverPage
          book={book}
          totalPages={total}
          heightClass={heightClass}
          forPrint={forPrint}
        />
      );
    }

    if (item.kind === 'title') {
      return (
        <KanariTitlePage
          book={book}
          totalPages={total}
          heightClass={heightClass}
          forPrint={forPrint}
          onOpenAudioPlayer={onOpenAudioPlayer}
          renderFooter={() => renderPageFooter(item, 'Title Page')}
        />
      );
    }

    if (item.kind === 'acknowledgments') {
      return (
        <KanariAcknowledgmentsPage
          book={book}
          heightClass={heightClass}
          renderFooter={() => renderPageFooter(item, 'Copyright & Acknowledgments')}
        />
      );
    }

    if (item.kind === 'classroom') {
      return (
        <ClassroomLanguagePage
          heightClass={heightClass}
          renderFooter={() => renderPageFooter(item, 'Classroom Language')}
        />
      );
    }

    if (item.kind === 'welcome') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-6 sm:p-8 space-y-5`}>
          <InterchangeTopRibbon height={32} label="WELCOME" subLabel={`LEVEL ${book.code}`} />
          <InterchangeSectionHeader number="i" label="HOW TO USE THIS BOOK" title={book.titleAr} />
          <p className="text-sm text-[#475569] leading-relaxed">{book.description}</p>
          <p className="text-sm text-[#334155] leading-relaxed bg-gradient-to-b from-white to-[#F7F9FC] border border-[#CBD5E1] rounded-xl p-4" dir="rtl">
            {book.descriptionAr}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { n: '1', t: 'Warm Up & Objectives', ar: 'أهداف واضحة وسؤال افتتاحي بسيط' },
              { n: '2', t: 'Vocabulary + IPA + Audio', ar: 'مفردات أساسية بالنطق والمعنى العربي' },
              { n: '3', t: 'Real-Life Conversation', ar: 'محادثات أمريكية طبيعية بأصوات متعددة' },
              { n: '4', t: 'Listening & Pronunciation', ar: 'استماع ونطق وتدريبات عملية' },
              { n: '5', t: 'Grammar Focus Box', ar: 'شرح القاعدة بأمثلة صحيحة وتصحيح الأخطاء' },
              { n: '6', t: 'Reading, Writing & Review', ar: 'قراءة وكتابة ومراجعة ذاتية في كل وحدة' },
            ].map((s) => (
              <div key={s.n} className="p-3.5 rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] flex gap-3">
                <span
                  className="w-6 h-6 rounded-md text-white font-extrabold text-xs flex items-center justify-center shrink-0"
                  style={{ backgroundColor: book.accentPrimary }}
                >
                  {s.n}
                </span>
                <div className="space-y-0.5">
                  <p className="font-bold text-[#0F172A]">{s.t}</p>
                  <p className="text-[#475569]" dir="rtl">{s.ar}</p>
                </div>
              </div>
            ))}
          </div>
          <InterchangeTipBox title="Independent Printable PDF Edition" variant="blue">
            <p>
              This level ({book.code} · {book.cefr}) is <strong>100% standalone</strong>. Every page, audio track, QR link, glossary entry, grammar rule, and answer key belongs exclusively to <strong>{book.title}</strong>.
            </p>
          </InterchangeTipBox>
          {renderPageFooter(item, 'Welcome')}
        </div>
      );
    }

    if (item.kind === 'placement') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-6 sm:p-8 space-y-5`}>
          <InterchangeTopRibbon height={32} label="PLACEMENT CHECK" subLabel={`${book.cefr}`} />
          <InterchangeSectionHeader number="ii" label="QUICK SELF-CHECK" title={`Before You Start Book ${book.code}`} />
          <p className="text-xs text-[#475569]">
            {forPrint
              ? 'Circle the best answer, then check your score in the Answer Key at the back of this book.'
              : 'Tap an option to check your readiness instantly.'}
          </p>
          <div className="space-y-4">
            {book.placementCheck.map((q, qi) => {
              const qKey = `pl-${book.id}-${qi}`;
              const picked = quizAnswers[qKey];
              return (
                <div key={qKey} className="p-4 rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] space-y-2.5">
                  <p className="text-sm font-bold text-[#0F172A]">
                    <span className="font-mono text-[#0B1E42] mr-2">{qi + 1}.</span>
                    {q.q}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => {
                      const isPicked = picked === oi;
                      const isRight = oi === q.answer;
                      let cls = 'bg-white border-[#CBD5E1] text-[#334155]';
                      if (!forPrint && picked !== undefined) {
                        if (isRight) cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-bold';
                        else if (isPicked) cls = 'bg-red-50 border-red-400 text-red-700';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={forPrint}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [qKey]: oi }))}
                          className={`px-3 py-2 rounded-lg border text-left text-xs flex items-center gap-2 ${cls} ${forPrint ? '' : 'cursor-pointer'}`}
                        >
                          <span className="font-mono font-bold opacity-60">{String.fromCharCode(65 + oi)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {!forPrint && picked !== undefined && (
                    <p className="text-xs text-[#0B1E42] font-medium pt-1" dir="rtl">
                      {picked === q.answer ? '✅ إجابة صحيحة — ' : '💡 الشرح: '}
                      {q.explainAr}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {renderPageFooter(item, 'Placement Check')}
        </div>
      );
    }

    if (item.kind === 'plan-1' || item.kind === 'plan-2') {
      return (
        <PlanOfBookSpreadPage
          book={book}
          part={item.kind === 'plan-1' ? 1 : 2}
          unitStartPages={unitStartPages}
          progressCheckPages={progressCheckPages}
          heightClass={heightClass}
          forPrint={forPrint}
          onJumpTo={(p) => jumpTo(p)}
          renderFooter={() => renderPageFooter(item, `Plan of Book ${book.code}`)}
        />
      );
    }

    if (item.kind === 'progress-check') {
      return (
        <ProgressCheckPage
          unitA={item.unitA}
          unitB={item.unitB}
          heightClass={heightClass}
          forPrint={forPrint}
          quizAnswers={quizAnswers}
          onPickAnswer={(key, idx) => setQuizAnswers((p) => ({ ...p, [key]: idx }))}
          selfAssess={selfAssess}
          onPickSelfAssess={(key, level) => setSelfAssess((p) => ({ ...p, [key]: level }))}
          renderFooter={() =>
            renderPageFooter(item, `Progress Check: Units ${item.unitA.number}–${item.unitB.number}`)
          }
        />
      );
    }

    if (item.kind === 'unit-p1') {
      const u = item.unit;
      const photo = getJourneyUnitPhoto(book.id, u.number);
      const vocabText = u.vocabulary.map((v) => `${v.word}. ${v.example}`).join(' ');
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col ${forPrint ? 'p-4 space-y-3' : 'p-5 sm:p-7 space-y-4'}`}>
          <InterchangeTopRibbon height={28} label={`${book.title} · ${book.cefr}`} subLabel={`UNIT ${u.number}`} />

          <div className="flex items-start justify-between gap-3">
            <InterchangeUnitHeading number={u.number} title={u.title} subtitle={`${u.titleAr} · ${u.theme}`} compact />
            <span className="px-2.5 py-1 rounded-md bg-[#EFF6FF] border border-[#DFB95B] text-[10px] font-mono font-extrabold text-[#071A38] shrink-0">
              6 QR AUDIO TRACKS · U{String(u.number).padStart(2, '0')}
            </span>
          </div>

          {/* Photo + Objectives Snapshot */}
          <div className="grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-5 rounded-xl overflow-hidden border border-[#CBD5E1] bg-slate-50">
              <img src={photo} alt={u.title} className="w-full h-full object-cover min-h-[115px] max-h-[145px] block" />
            </div>
            <div
              className="col-span-7 rounded-xl border border-[#CBD5E1] p-3.5 space-y-1.5"
              style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F7FB 100%)' }}
            >
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B1E42]">
                Unit Learning Objectives
              </p>
              <ul className="space-y-1 text-[11px] text-[#0F172A] leading-snug">
                {u.objectives.map((o) => (
                  <li key={o} className="flex gap-1.5">
                    <span className="font-bold text-[#0B1E42]">▸</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 1 WARM UP */}
          <div className="space-y-2">
            <InterchangeSectionHeader number="1" label="WARM UP" title="Snapshot Question" />
            <div className="p-3 rounded-xl bg-gradient-to-b from-white to-[#F7F9FC] border border-[#CBD5E1] text-xs space-y-1">
              <p className="font-bold text-[#0F172A]">{u.warmUp}</p>
              <p className="text-[#64748B]" dir="rtl">{u.warmUpAr}</p>
            </div>
          </div>

          {/* 2 VOCABULARY */}
          <div className="space-y-2 flex-1">
            <InterchangeSectionHeader
              number="2"
              label="VOCABULARY"
              title="Core Words & Arabic Meanings"
              rightSlot={
                !forPrint ? (
                  <AudioTrackBadge
                    track={`${String(u.number).padStart(2, '0')}.04`}
                    playing={playingKey === `voc-${u.id}`}
                    onClick={() => playClip(`voc-${u.id}`, vocabText)}
                  />
                ) : (
                  <AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.04`} />
                )
              }
            />
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {u.vocabulary.map((v, idx) => {
                  const theme = KANARI_CARD_THEMES[idx % KANARI_CARD_THEMES.length];
                  return (
                    <div
                      key={v.word}
                      className={`rounded-lg border overflow-hidden flex flex-col ${theme.border} ${theme.softBg}`}
                    >
                      <div className={`px-2.5 py-1 flex items-center justify-between gap-2 ${theme.header}`}>
                        <span className="font-extrabold truncate">
                          {v.word}{' '}
                          <span className="font-normal italic text-[10px] opacity-90">{v.pos}</span>
                        </span>
                        {!forPrint && (
                          <button
                            type="button"
                            onClick={() => playClip(`w-${u.id}-${v.word}`, `${v.word}. ${v.example}`)}
                            className="p-0.5 rounded hover:bg-white/20 text-white cursor-pointer shrink-0"
                            title={`Pronounce ${v.word}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="m-1.5 p-2 rounded-lg bg-white flex-1 space-y-0.5">
                        <p className="font-mono text-[9.5px] text-[#64748B]">{v.ipa}</p>
                        <p className="text-[10.5px] text-[#0F172A] leading-snug">{v.example}</p>
                      </div>
                      <p
                        className={`px-2.5 pb-1.5 text-[11px] font-extrabold text-right ${theme.meaningText}`}
                        dir="rtl"
                      >
                        {v.meaningAr}
                      </p>
                    </div>
                  );
                })}
              </div>
              {(() => {
                const vocQr = getUnitAudioAsset(u.number, 'VOCABULARY');
                return (
                  <div className="shrink-0 self-center sm:self-start">
                    <ScanToListenQr
                      slug={vocQr.slug}
                      trackLabel={`${vocQr.trackCode} – Vocabulary`}
                      fileName={vocQr.fileName}
                      size={78}
                      printSize={forPrint}
                      onOpen={onOpenAudioPlayer}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {renderPageFooter(item, `Unit ${u.number}: ${u.title}`)}
        </div>
      );
    }

    if (item.kind === 'unit-p2') {
      const u = item.unit;
      const hideScript = Boolean(hideScriptMap[u.id]) && !forPrint;
      const showAr = Boolean(showArMap[u.id]) || forPrint;
      const listenKey = `lis-${u.id}`;
      const listenPicked = quizAnswers[listenKey];

      return (
        <div className={`${heightClass} kn-paper-page flex flex-col ${forPrint ? 'p-4 space-y-3' : 'p-5 sm:p-7 space-y-5'}`}>
          {/* 3 CONVERSATION */}
          <div className="space-y-2">
            <InterchangeSectionHeader
              number="3"
              label="CONVERSATION"
              title={u.conversationTitle}
              rightSlot={
                <div className="flex items-center gap-1.5">
                  {!forPrint && (
                    <>
                      <button
                        type="button"
                        onClick={() => setHideScriptMap((m) => ({ ...m, [u.id]: !m[u.id] }))}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border border-[#CBD5E1] bg-white text-[#475569] cursor-pointer"
                        title="Hide/Show Script"
                      >
                        {hideScript ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {hideScript ? 'Show' : 'Hide'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowArMap((m) => ({ ...m, [u.id]: !m[u.id] }))}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-[#CBD5E1] bg-white text-[#0B1E42] cursor-pointer"
                      >
                        {showAr ? 'EN' : 'AR'}
                      </button>
                    </>
                  )}
                  <AudioTrackBadge
                    track={`${String(u.number).padStart(2, '0')}.01`}
                    playing={playingKey === `conv-${u.id}`}
                    onClick={forPrint ? undefined : () => playUnitConversation(u)}
                  />
                </div>
              }
            />

            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1 w-full rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] p-4 space-y-2.5">
                {hideScript ? (
                  <div className="py-8 text-center space-y-2">
                    <Headphones className="w-7 h-7 mx-auto text-[#0B1E42]" />
                    <p className="text-xs font-bold text-[#0F172A]">Listening Challenge — Script Hidden</p>
                    <p className="text-[11px] text-[#64748B]">Press Track {u.number}.01 and listen before checking the text.</p>
                  </div>
                ) : (
                  u.conversation.map((line, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      {!forPrint && (
                        <button
                          type="button"
                          onClick={() =>
                            playClip(`ln-${u.id}-${idx}`, line.text, line.gender === 'F' ? 'female' : 'male')
                          }
                          className="mt-0.5 p-1 rounded hover:bg-[#EFF6FF] text-[#0B1E42] cursor-pointer shrink-0"
                          title="Play line"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <div className="flex-1 space-y-0.5">
                        <p className="leading-snug text-[#0F172A]">
                          <strong
                            className="mr-1.5"
                            style={{ color: line.gender === 'F' ? '#0B1E42' : '#0B1E42' }}
                          >
                            {line.speaker}:
                          </strong>
                          {line.text}
                        </p>
                        {showAr && (
                          <p className="text-[11px] text-[#64748B]" dir="rtl">{line.ar}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              {(() => {
                const convQr = getUnitAudioAsset(u.number, 'CONVERSATION');
                return (
                  <div className="shrink-0 self-center sm:self-start">
                    <ScanToListenQr
                      slug={convQr.slug}
                      trackLabel={`${convQr.trackCode} – Conversation`}
                      fileName={convQr.fileName}
                      size={78}
                      printSize={forPrint}
                      onOpen={onOpenAudioPlayer}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* 4 LISTENING COMPREHENSION */}
          <div className="space-y-2">
            <InterchangeSectionHeader
              number="4"
              label="LISTENING"
              title="Listen & Choose the Best Answer"
              rightSlot={<AudioTrackBadge track={`${String(u.number).padStart(2, '0')}.03`} />}
            />
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className={`flex-1 w-full rounded-xl border border-[#93C5FD] bg-[#F4F8FD] space-y-2 text-xs ${forPrint ? 'p-3' : 'p-4'}`}>
                <p className="font-bold text-[#0F172A]">{u.listeningTask.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {u.listeningTask.options.map((opt, oi) => {
                    const picked = listenPicked === oi;
                    const right = oi === u.listeningTask.answer;
                    let cls = 'bg-white border-[#CBD5E1] text-[#0F172A]';
                    if (!forPrint && listenPicked !== undefined) {
                      if (right) cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-bold';
                      else if (picked) cls = 'bg-red-50 border-red-400 text-red-700';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={forPrint}
                        onClick={() => setQuizAnswers((p) => ({ ...p, [listenKey]: oi }))}
                        className={`px-3 py-2 rounded-lg border text-left flex items-center gap-2 ${cls} ${forPrint ? '' : 'cursor-pointer'}`}
                      >
                        <span className="font-mono font-bold text-[#0B1E42]">{String.fromCharCode(65 + oi)}.</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {(() => {
                const lisQr = getUnitAudioAsset(u.number, 'LISTENING');
                return (
                  <div className="shrink-0 self-center sm:self-start">
                    <ScanToListenQr
                      slug={lisQr.slug}
                      trackLabel={`${lisQr.trackCode} – Listening`}
                      fileName={lisQr.fileName}
                      size={78}
                      printSize={forPrint}
                      onOpen={onOpenAudioPlayer}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* 5 PRONUNCIATION */}
          <div className="space-y-2">
            <InterchangeSectionHeader
              number="5"
              label="PRONUNCIATION"
              title={u.pronunciation.focus}
              rightSlot={
                <AudioTrackBadge
                  track={`${String(u.number).padStart(2, '0')}.02`}
                  playing={playingKey === `pr-${u.id}`}
                  onClick={forPrint ? undefined : () => playClip(`pr-${u.id}`, u.pronunciation.drills.join('. '))}
                />
              }
            />
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className={`flex-1 w-full rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F4F7FB] space-y-2 text-xs ${forPrint ? 'p-3' : 'p-4'}`}>
                <p className="text-[#475569] leading-relaxed">{u.pronunciation.tip}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {u.pronunciation.drills.map((d) => (
                    <span
                      key={d}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#CBD5E1] font-mono font-semibold text-[#0B1E42]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
              {(() => {
                const pronQr = getUnitAudioAsset(u.number, 'PRONUNCIATION');
                return (
                  <div className="shrink-0 self-center sm:self-start">
                    <ScanToListenQr
                      slug={pronQr.slug}
                      trackLabel={`${pronQr.trackCode} – Pronunciation`}
                      fileName={pronQr.fileName}
                      size={78}
                      printSize={forPrint}
                      onOpen={onOpenAudioPlayer}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Everyday English Tip Box */}
          <InterchangeTipBox title="Everyday English · عبارات يومية" variant="cream">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {u.everydayEnglish.map((e) => (
                <div key={e.phrase} className="bg-white/80 rounded-lg px-3 py-2 border border-[#DFB95B]">
                  <p className="font-bold text-[#0F172A]">{e.phrase}</p>
                  <p className="text-[11px] text-[#64748B]" dir="rtl">{e.ar}</p>
                </div>
              ))}
            </div>
          </InterchangeTipBox>

          {renderPageFooter(item, `Unit ${u.number}: ${u.title}`)}
        </div>
      );
    }

    if (item.kind === 'unit-p3') {
      const u = item.unit;
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col ${forPrint ? 'p-4 space-y-2.5' : 'p-5 sm:p-7 space-y-4'}`}>
          {/* Blue GRAMMAR FOCUS Box + Dedicated Grammar Audio QR */}
          <div className="flex flex-col sm:flex-row gap-3 items-start">
            <div className="flex-1 w-full">
              <GrammarFocusBox
                title={`GRAMMAR FOCUS · ${u.grammar.title}`}
                audioPlaying={playingKey === `gr-${u.id}`}
                onPlayAudio={forPrint ? undefined : () => playClip(`gr-${u.id}`, u.grammar.examples.join('. '))}
              >
                <div className="space-y-2 text-xs">
                  <p className="font-medium text-[#0F172A]">{u.grammar.rule}</p>
                  <p className="text-[#0B1E42] font-medium" dir="rtl">{u.grammar.ruleAr}</p>
                  <ul className="space-y-1 pt-1">
                    {u.grammar.examples.map((ex) => (
                      <li key={ex} className="font-semibold text-[#0F172A]">▸ {ex}</li>
                    ))}
                  </ul>
                  <div className="mt-2 pt-2 border-t border-[#93C5FD] flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="text-red-700 font-semibold inline-flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      NOT: <span className="line-through">{u.grammar.wrong}</span>
                    </span>
                    <span className="text-[#065F46] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {u.grammar.right}
                    </span>
                  </div>
                </div>
              </GrammarFocusBox>
            </div>
            {(() => {
              const gramQr = getUnitAudioAsset(u.number, 'GRAMMAR');
              return (
                <div className="shrink-0 self-center sm:self-start pt-3">
                  <ScanToListenQr
                    slug={gramQr.slug}
                    trackLabel={`${gramQr.trackCode} – Grammar`}
                    fileName={gramQr.fileName}
                    size={72}
                    printSize={forPrint}
                    onOpen={onOpenAudioPlayer}
                  />
                </div>
              );
            })()}
          </div>

          {/* 6 READING + Dedicated Reading Audio QR */}
          <div className="space-y-1.5">
            <InterchangeSectionHeader
              number="6"
              label="READING"
              title={u.reading.title}
              rightSlot={
                <AudioTrackBadge
                  track={`${String(u.number).padStart(2, '0')}.06`}
                  playing={playingKey === `rd-${u.id}`}
                  onClick={forPrint ? undefined : () => playClip(`rd-${u.id}`, u.reading.passage)}
                />
              }
            />
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1 w-full p-3.5 rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] text-xs space-y-2 leading-relaxed text-[#334155]">
                <p>{u.reading.passage}</p>
                <div className="pt-1 border-t border-[#E2E8F0] space-y-1 text-[11px]">
                  {u.reading.questions.map((rq, idx) => (
                    <p key={idx}>
                      <strong className="text-[#071A38]">{idx + 1}.</strong> {rq.q}
                      {forPrint && <span className="text-[#9CA3AF]"> ___________________</span>}
                    </p>
                  ))}
                </div>
              </div>
              {(() => {
                const rdQr = getUnitAudioAsset(u.number, 'READING');
                return (
                  <div className="shrink-0 self-center sm:self-start">
                    <ScanToListenQr
                      slug={rdQr.slug}
                      trackLabel={`${rdQr.trackCode} – Reading`}
                      fileName={rdQr.fileName}
                      size={72}
                      printSize={forPrint}
                      onOpen={onOpenAudioPlayer}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* 7 WRITING & SPEAKING */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
            <div className="sm:col-span-7 p-3 rounded-xl border border-[#CBD5E1] bg-white space-y-1.5">
              <p className="font-extrabold uppercase tracking-wider text-[10px] text-[#0B1E42]">
                7 · Writing (min {u.writing.minWords} words)
              </p>
              <p className="text-[#0F172A] font-medium">{u.writing.prompt}</p>
              <p className="italic text-[11px] text-[#64748B]">{u.writing.starter}</p>
              <div className="space-y-3 pt-1">
                <div className="kn-writing-lines h-6 rounded-sm border border-[#CBD5E1]" />
                <div className="kn-writing-lines h-6 rounded-sm border border-[#CBD5E1]" />
              </div>
            </div>
            <div className="sm:col-span-5 p-3 rounded-xl border border-[#93C5FD] bg-gradient-to-b from-[#F8FBFF] to-[#EFF6FF] space-y-1.5">
              <p className="font-extrabold uppercase tracking-wider text-[10px] text-[#0B1E42]">
                8 · Speaking Pair Work
              </p>
              <p className="text-[#0F172A] leading-snug">{u.speakingPairWork}</p>
            </div>
          </div>

          {/* 9 UNIT REVIEW MINI-QUIZ */}
          <div className="space-y-1.5">
            <InterchangeSectionHeader number="9" label="UNIT REVIEW" title="Self-Check Quiz" />
            <div className="space-y-2 text-[11px]">
              {u.reviewQuiz.map((rq, qi) => {
                const qKey = `rq-${u.id}-${qi}`;
                const picked = quizAnswers[qKey];
                return (
                  <div key={qKey} className="p-2.5 rounded-lg border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] space-y-1.5">
                    <p className="font-bold text-[#0F172A]">{qi + 1}. {rq.q}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {rq.options.map((opt, oi) => {
                        const isRight = oi === rq.answer;
                        const isPicked = picked === oi;
                        let cls = 'bg-white border-[#CBD5E1] text-[#334155]';
                        if (!forPrint && picked !== undefined) {
                          if (isRight) cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-bold';
                          else if (isPicked) cls = 'bg-red-50 border-red-400 text-red-700';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={forPrint}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [qKey]: oi }))}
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
          </div>

          {renderPageFooter(item, `Unit ${u.number}: ${u.title}`)}
        </div>
      );
    }

    if (item.kind === 'project') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-6 sm:p-8 space-y-5`}>
          <InterchangeTopRibbon height={34} label="FINAL PROJECT" subLabel={`LEVEL ${book.code}`} />
          <InterchangeSectionHeader number="★" label="CAPSTONE PROJECT" title={book.finalProject.title} />
          <p className="text-sm font-bold text-[#0B1E42]" dir="rtl">{book.finalProject.titleAr}</p>
          <div className="space-y-2.5">
            {book.finalProject.steps.map((step, i) => (
              <div key={step} className="p-3.5 rounded-xl border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] flex gap-3 text-xs">
                <span
                  className="w-6 h-6 rounded-md text-white font-extrabold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: book.accentPrimary }}
                >
                  {i + 1}
                </span>
                <p className="text-[#0F172A] leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
          <InterchangeTipBox title="Self-Assessment Checklist" variant="blue">
            <ul className="space-y-1.5 text-xs">
              {book.finalProject.rubric.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border border-[#5D82B6] rounded-sm inline-block shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </InterchangeTipBox>
          {renderPageFooter(item, 'Final Project')}
        </div>
      );
    }

    if (item.kind === 'activities-1' || item.kind === 'activities-2') {
      return (
        <UnitActivitiesBackPage
          book={book}
          part={item.kind === 'activities-1' ? 1 : 2}
          unitStartPages={unitStartPages}
          heightClass={heightClass}
          renderFooter={() => renderPageFooter(item, 'Class Activities')}
        />
      );
    }

    if (item.kind === 'grammar-plus-1' || item.kind === 'grammar-plus-2') {
      return (
        <GrammarPlusPage
          book={book}
          part={item.kind === 'grammar-plus-1' ? 1 : 2}
          heightClass={heightClass}
          renderFooter={() => renderPageFooter(item, 'Grammar Plus')}
        />
      );
    }

    if (item.kind === 'grammar-plus-key') {
      return (
        <GrammarPlusAnswerKeyPage
          book={book}
          heightClass={heightClass}
          renderFooter={() => renderPageFooter(item, 'Grammar Plus Answer Key')}
        />
      );
    }

    if (item.kind === 'glossary') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-3`}>
          <InterchangeTopRibbon height={28} label="VOCABULARY GLOSSARY" subLabel="A–Z" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 text-[10px]">
            {glossary.map((g) => (
              <div key={`${g.unitNumber}-${g.word}`} className="border-b border-[#E2E8F0] pb-1 flex items-baseline justify-between gap-1.5">
                <div className="min-w-0 truncate">
                  <strong className="text-[#0F172A]">{g.word}</strong>
                  <span className="text-[#64748B] ml-1 font-mono text-[9px]">U{g.unitNumber}</span>
                </div>
                <span className="text-[#071A38] font-semibold shrink-0" dir="rtl">{g.meaningAr}</span>
              </div>
            ))}
          </div>
          {renderPageFooter(item, 'Vocabulary Glossary')}
        </div>
      );
    }

    if (item.kind === 'grammar-ref') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-3`}>
          <InterchangeTopRibbon height={28} label="GRAMMAR REFERENCE" subLabel={`UNITS 1–${book.units.length}`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
            {book.units.map((u) => (
              <div key={u.id} className="p-2.5 rounded-lg border border-[#93C5FD] bg-[#F4F8FD] space-y-1">
                <p className="font-extrabold text-[#0B1E42]">
                  <span className="text-[#0B1E42] mr-1">▸</span> U{u.number}: {u.grammar.title}
                </p>
                <p className="text-[#334155] leading-snug">{u.grammar.rule}</p>
                <p className="text-[#065F46] font-semibold">✓ {u.grammar.right}</p>
              </div>
            ))}
          </div>
          {renderPageFooter(item, 'Grammar Reference')}
        </div>
      );
    }

    if (item.kind === 'answer-key') {
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-7 space-y-4`}>
          <InterchangeTopRibbon height={28} label="ANSWER KEY" subLabel={`BOOK ${book.code}`} />
          <div className="p-3 rounded-lg bg-gradient-to-b from-white to-[#F4F7FB] border border-[#CBD5E1] text-[11px]">
            <p className="font-extrabold text-[#0B1E42] uppercase mb-1">Placement Self-Check</p>
            <p className="font-mono font-bold text-[#0F172A]">
              {book.placementCheck.map((q, i) => `${i + 1}. ${String.fromCharCode(65 + q.answer)}`).join('   ·   ')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
            {book.units.map((u) => (
              <div key={u.id} className="p-2.5 rounded-lg border border-[#CBD5E1] bg-gradient-to-b from-white to-[#F7F9FC] space-y-1">
                <p className="font-extrabold text-[#0B1E42]">Unit {u.number} — {u.title}</p>
                <p className="text-[#334155]">
                  <strong>Listening:</strong> {String.fromCharCode(65 + u.listeningTask.answer)} ·{' '}
                  <strong>Review:</strong>{' '}
                  {u.reviewQuiz.map((q, i) => `${i + 1}${String.fromCharCode(65 + q.answer)}`).join(', ')}
                </p>
                <p className="text-[#475569]">
                  <strong>Reading:</strong> {u.reading.questions.map((rq, i) => `(${i + 1}) ${rq.a}`).join(' ')}
                </p>
              </div>
            ))}
          </div>
          {renderPageFooter(item, 'Answer Key')}
        </div>
      );
    }

    if (item.kind === 'audio-index-1' || item.kind === 'audio-index-2') {
      const startU = item.kind === 'audio-index-1' ? 1 : 7;
      const endU = item.kind === 'audio-index-1' ? 6 : 12;
      const rows = JOURNEY_1A_AUDIO_REGISTRY.filter(
        (a) => a.unitNumber >= startU && a.unitNumber <= endU
      );
      return (
        <div className={`${heightClass} kn-paper-page flex flex-col p-5 sm:p-6 space-y-2.5`}>
          <InterchangeTopRibbon
            height={26}
            label="QR AUDIO DIRECTORY"
            subLabel={`UNITS ${startU}–${endU} · 36 TRACKS`}
          />
          <p className="text-[10px] text-[#475569]">
            Every audio activity has its own unique QR code and standardized MP3 filename under{' '}
            <strong className="font-mono">AUDIO/UNIT_XX/&lt;TYPE&gt;/</strong>. Status shows{' '}
            <strong>pending_mp3</strong> until external MP3 hosting files are uploaded and verified.
          </p>
          <div className="border border-[#CBD5E1] rounded-lg overflow-hidden text-[8.5px]">
            <div className="bg-[#0B1E42] text-white grid grid-cols-12 px-2 py-1 font-extrabold uppercase">
              <span className="col-span-2">Track</span>
              <span className="col-span-4">File Name</span>
              <span className="col-span-3">QR Slug</span>
              <span className="col-span-3">Status</span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {rows.map((r) => (
                <div key={r.qrId} className="grid grid-cols-12 px-2 py-1 items-center font-mono">
                  <span className="col-span-2 font-bold text-[#071A38]">{r.trackCode}</span>
                  <span className="col-span-4 truncate text-[#0B1E42]">{r.fileName}</span>
                  <span className="col-span-3 truncate text-[#334155]">/q/{r.slug}</span>
                  <span className="col-span-3 text-[#64748B]">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
          {renderPageFooter(item, `QR Audio Directory (Units ${startU}–${endU})`)}
        </div>
      );
    }

    // Kanari Design Back Cover
    return (
      <KanariBackCoverPage
        book={book}
        totalPages={total}
        heightClass={heightClass}
        forPrint={forPrint}
        onOpenAudioPlayer={onOpenAudioPlayer}
      />
    );
  };

  const activePageObj = pages[visibleIndices[0]];
  const atStart = visibleIndices[0] <= 0;
  const atEnd = visibleIndices[visibleIndices.length - 1] >= total - 1;
  const pct = ((visibleIndices[visibleIndices.length - 1] + 1) / total) * 100;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#ECEFF4] flex flex-col" dir="ltr">
      {/* FULL-BOOK STANDALONE PRINT STACK (Hidden on screen, crisp A4 PDF on Print / Save PDF) */}
      <div className={printAllReady ? 'print-only-stack' : 'print-only-stack'}>
        {pages.map((p) => (
          <div key={`print-${p.id}`} className="a4-print-page">
            {renderSinglePage(p, true)}
          </div>
        ))}
      </div>

      {/* INTERACTIVE SCREEN READER */}
      <div className="screen-reader-only flex flex-col flex-1">
        {/* Toolbar */}
        <div className="no-print bg-white border-b border-[#CBD5E1] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {singleBookMode ? (
              onOpenAudioRegistry && (
                <button
                  type="button"
                  onClick={onOpenAudioRegistry}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold border border-[#0B1E42]/50 bg-[#EFF6FF] rounded-md text-[#071A38] hover:bg-[#93C5FD] cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isAr ? '72 باركود صوتي' : '72 QR Audio'}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onBackToLibrary}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold border border-[#CBD5E1] rounded-md text-[#0F172A] hover:border-[#0B1E42] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'المكتبة' : 'Library'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowToc((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                showToc ? 'text-white border-transparent' : 'bg-white text-[#0F172A] border-[#CBD5E1]'
              }`}
              style={showToc ? { backgroundColor: book.accentPrimary } : undefined}
            >
              <List className="w-3.5 h-3.5" />
              <span>{isAr ? 'الفهرس' : 'Contents'}</span>
            </button>
            <span
              className="hidden lg:inline px-2 py-0.5 rounded text-[11px] font-mono font-extrabold text-white"
              style={{ backgroundColor: book.accentPrimary }}
            >
              {book.code} · {book.cefr}
            </span>
          </div>

          {/* Center Page Controls */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = parseInt(inputVal, 10);
              if (!Number.isNaN(n)) jumpTo(n);
            }}
            className="flex items-center gap-1.5 text-xs"
          >
            <button type="button" onClick={goPrev} disabled={atStart} className="p-1.5 rounded-md border border-[#CBD5E1] disabled:opacity-30 cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="number"
              min={1}
              max={total}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-12 py-1 text-center font-mono text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-md tabular-nums"
            />
            <span className="font-mono text-[#64748B] tabular-nums">/ {total}</span>
            <button type="button" onClick={goNext} disabled={atEnd} className="p-1.5 rounded-md border border-[#CBD5E1] disabled:opacity-30 cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          {/* Right Controls: Audio + Spread + PDF Export */}
          <div className="flex items-center gap-1.5">
            <select
              value={audioEngine}
              onChange={(e) => setAudioEngine(e.target.value as AudioEngineMode)}
              className="hidden sm:block py-1.5 px-2 text-xs border border-[#CBD5E1] rounded-md bg-[#F8FAFC]"
            >
              <option value="studio">AI Voice</option>
              <option value="device">Fast Voice</option>
            </select>
            <select
              value={audioRate}
              onChange={(e) => setAudioRate(Number(e.target.value))}
              className="hidden sm:block py-1.5 px-2 text-xs font-mono border border-[#CBD5E1] rounded-md bg-[#F8FAFC]"
            >
              <option value={0.75}>0.75×</option>
              <option value={1}>1.0×</option>
              <option value={1.2}>1.2×</option>
            </select>
            <button
              type="button"
              onClick={() => setSpreadMode((s) => !s)}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#CBD5E1] rounded-md cursor-pointer"
            >
              {spreadMode ? <Columns2 className="w-3.5 h-3.5 text-[#0B1E42]" /> : <RectangleVertical className="w-3.5 h-3.5 text-[#0B1E42]" />}
              <span>{spreadMode ? 'Spread' : 'Single'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowQr((v) => !v)}
              className="p-1.5 border border-[#CBD5E1] rounded-md text-[#0B1E42] cursor-pointer"
              title="Page QR"
            >
              <QrCode className="w-4 h-4" />
            </button>
            {onOpenTutor && activePageObj.kind.startsWith('unit-') && (
              <button
                type="button"
                onClick={() => {
                  const u = 'unit' in activePageObj ? activePageObj.unit : book.units[0];
                  onOpenTutor({
                    title: `${book.title} — Unit ${u.number}: ${u.title}`,
                    topic: u.theme,
                    idioms: u.vocabulary.map((v) => v.word),
                    summary: `${u.grammar.title}. ${u.grammar.rule}`,
                  });
                }}
                className="hidden sm:inline-flex items-center gap-1 p-1.5 border border-[#CBD5E1] rounded-md text-[#0B1E42] cursor-pointer"
                title="AI Tutor"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={triggerFullBookPdf}
              disabled={printAllReady}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold text-white rounded-md cursor-pointer shadow-sm disabled:opacity-70"
              style={{ backgroundColor: book.accentPrimary }}
              title={`Download / Save ALL ${total} pages of ${book.title} as PDF`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>
                {printAllReady
                  ? isAr
                    ? 'جاري تجهيز PDF...'
                    : 'Preparing PDF...'
                  : isAr
                  ? `تحميل PDF كامل (${total} ص)`
                  : `Download PDF (${total}p)`}
              </span>
            </button>
          </div>
        </div>

        {/* Desk Surface */}
        <div className="relative flex-1 flex overflow-hidden">
          {showToc && (
            <aside className="no-print absolute lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-[#CBD5E1] flex flex-col shadow-xl lg:shadow-none shrink-0">
              <div className="px-4 py-3 border-b border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: book.accentDark }}>
                    {book.title}
                  </span>
                  <button type="button" onClick={() => setShowToc(false)} className="p-1 text-slate-400 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#E2E8F0] text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setTocTab('pages')}
                    className={`py-1 rounded-md cursor-pointer ${tocTab === 'pages' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-[#64748B]'}`}
                  >
                    {isAr ? `الصفحات (${total})` : `Pages (${total})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTocTab('tracks')}
                    className={`py-1 rounded-md cursor-pointer inline-flex items-center justify-center gap-1 ${tocTab === 'tracks' ? 'bg-white shadow-sm text-[#0B1E42]' : 'text-[#64748B]'}`}
                  >
                    <Headphones className="w-3 h-3" />
                    {audioTracks.length}
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {tocTab === 'tracks'
                  ? audioTracks.map((tr) => (
                      <button
                        key={tr.track}
                        type="button"
                        onClick={() => { jumpTo(tr.pageNum); if (window.innerWidth < 1024) setShowToc(false); }}
                        className="w-full text-left px-3 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 hover:bg-[#EFF6FF] cursor-pointer"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span className="px-1.5 py-0.5 rounded bg-[#EFF6FF] border border-[#7DD3FC] font-mono text-[10px] font-bold text-[#0B1E42]">{tr.track}</span>
                          <span className="truncate">{isAr ? tr.titleAr : tr.title}</span>
                        </span>
                        <span className="font-mono text-[10px] text-[#071A38] tabular-nums">p.{tr.pageNum}</span>
                      </button>
                    ))
                  : pages.map((p) => {
                      const active = visibleIndices.includes(p.pageNum - 1);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => { jumpTo(p.pageNum); if (window.innerWidth < 1024) setShowToc(false); }}
                          className={`w-full text-left px-3 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 cursor-pointer ${
                            active ? 'bg-[#DBEAFE] font-bold text-[#071A38]' : 'hover:bg-slate-50 text-[#475569]'
                          }`}
                        >
                          <span className="truncate">{isAr ? p.labelAr : p.label}</span>
                          <span className="font-mono text-[10px] text-[#071A38] tabular-nums shrink-0">{p.pageNum}</span>
                        </button>
                      );
                    })}
              </div>
            </aside>
          )}

          {/* Spread / Single Viewport */}
          <div
            className="flex-1 relative overflow-auto p-3 sm:p-6 lg:p-8 flex justify-center items-start"
            onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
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
              className={`w-full ${visibleIndices.length === 2 ? 'max-w-[1280px]' : 'max-w-[680px]'} ${
                turnDir === 'next' ? 'animate-turn-next' : turnDir === 'prev' ? 'animate-turn-prev' : ''
              }`}
            >
              {visibleIndices.length === 1 ? (
                <div className="rounded-xl overflow-hidden border border-[#CBD5E1] textbook-sheet">
                  {renderSinglePage(pages[visibleIndices[0]])}
                </div>
              ) : (
                <div className="grid grid-cols-2 rounded-xl overflow-hidden border border-[#CBD5E1] book-spread-shadow bg-white">
                  <div className="book-page-left border-r border-[#CBD5E1]">
                    {renderSinglePage(pages[visibleIndices[0]])}
                  </div>
                  <div className="book-page-right">
                    {renderSinglePage(pages[visibleIndices[1]])}
                  </div>
                </div>
              )}
            </div>

            {showQr && (
              <div className="no-print absolute top-4 right-4 z-30 bg-white border border-[#CBD5E1] rounded-xl shadow-xl p-4 w-56 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A]">QR · {book.code} p.{page}</span>
                  <button type="button" onClick={() => setShowQr(false)} className="p-1 text-slate-400 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <QrCodeBadge
                  slug={'unit' in activePageObj ? activePageObj.unit.qrSlug : book.units[0].qrSlug}
                  label={`${book.title} p.${page}`}
                  size={126}
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Scrubber */}
        <div className="no-print bg-white border-t border-[#CBD5E1] px-4 sm:px-6 py-2.5 shrink-0">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <button type="button" onClick={goPrev} disabled={atStart} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-[#CBD5E1] rounded-md disabled:opacity-30 cursor-pointer">
              <ChevronLeft className="w-3.5 h-3.5" />
              {isAr ? 'السابق' : 'Prev'}
            </button>
            <input
              type="range"
              min={1}
              max={total}
              value={page}
              onChange={(e) => jumpTo(Number(e.target.value))}
              className="flex-1 accent-[#0B1E42] cursor-pointer h-1.5"
            />
            <span className="font-mono text-[11px] font-bold text-[#071A38] tabular-nums w-10 text-right">
              {Math.round(pct)}%
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={atEnd}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white rounded-md disabled:opacity-30 cursor-pointer"
              style={{ backgroundColor: book.accentPrimary }}
            >
              {isAr ? 'التالي' : 'Next'}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Floating Stop Audio chip when playing */}
        {playingKey && (
          <button
            type="button"
            onClick={() => { stopAllAudio(); setPlayingKey(null); }}
            className="no-print fixed bottom-16 right-4 z-40 inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0F172A] text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop Audio
          </button>
        )}
      </div>
    </div>
  );
}
