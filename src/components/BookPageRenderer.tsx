import { useState } from 'react';
import {
  Volume2,
  Play,
  Square,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Mic,
  PenLine,
  GraduationCap,
  Award,
  Headphones,
  MessageSquare,
  QrCode,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { IdiomChapter, IdiomQuiz, IdiomTopic, Lang } from '../types';
import {
  BOOK_INFO,
  FINAL_EXAM_MODEL_A,
  IDIOM_CHAPTERS,
  IDIOM_QUIZZES,
} from '../data/idiomsIndex';
import {
  getUnitCurriculum,
  type UnitCurriculum,
} from '../data/unitCurriculum';
import {
  CLASSROOM_LANGUAGE,
  GRAMMAR_PLUS_UNITS,
  UNIT_INTERCHANGE_ACTIVITIES,
  UNIT_PRONUNCIATION,
  type GrammarPlusUnit,
  type InterchangeActivity,
} from '../data/interchangeExtras';
import {
  playConversationSequence,
  speakLine,
  stopAllAudio,
  type AudioEngineMode,
} from '../lib/audio';
import {
  AudioTrackBadge,
  GrammarFocusBox,
  InterchangeBackCover,
  InterchangeCover,
  InterchangeSectionHeader,
  InterchangeTipBox,
  InterchangeTopRibbon,
  InterchangeUnitHeading,
  LevelPathwayStrip,
} from './InterchangeUI';
import QrCodeBadge from './QrCodeBadge';

export type BookPageItem =
  | { id: string; pageNum: number; kind: 'cover'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'title-page'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'welcome'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'acknowledgments'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'classroom-language'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'plan-left'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'plan-right'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'unit-opener'; chapter: IdiomChapter; curriculum: UnitCurriculum; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'topic'; chapter: IdiomChapter; curriculum: UnitCurriculum; topic: IdiomTopic; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'conversation'; chapter: IdiomChapter; curriculum: UnitCurriculum; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-pronunciation'; chapter: IdiomChapter; curriculum: UnitCurriculum; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'reading'; chapter: IdiomChapter; curriculum: UnitCurriculum; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'speaking-writing'; chapter: IdiomChapter; curriculum: UnitCurriculum; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'quiz'; chapter: IdiomChapter; curriculum: UnitCurriculum; quiz: IdiomQuiz; showSelfAssessment: boolean; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'interchange-activity'; chapter: IdiomChapter; activity: InterchangeActivity; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'exam'; part: 1 | 2 | 3; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'grammar-plus'; gpUnit: GrammarPlusUnit; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'answer-key'; label: string; labelAr: string }
  | { id: string; pageNum: number; kind: 'back'; label: string; labelAr: string };

interface BookPageRendererProps {
  item: BookPageItem;
  totalPages: number;
  lang: Lang;
  audioEngine: AudioEngineMode;
  audioRate: number;
  onJumpToPage: (pageNum: number) => void;
  onOpenTopicStudio: (topicId: string) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenExam: () => void;
  onOpenOriginalPdf: (page: number) => void;
  unitOpenerPages?: Record<string, number>;
}

export default function BookPageRenderer({
  item,
  lang,
  audioEngine,
  audioRate,
  onJumpToPage,
  onOpenTopicStudio,
  onOpenQuiz,
  onOpenExam,
  onOpenOriginalPdf,
  unitOpenerPages,
}: BookPageRendererProps) {
  const isAr = lang === 'ar';
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [activeConvoLine, setActiveConvoLine] = useState<string | null>(null);
  const [hideScript, setHideScript] = useState(false);
  const [showArTrans, setShowArTrans] = useState(true);
  const [topicCheckPick, setTopicCheckPick] = useState<number | null>(null);
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({});
  const [blankChecked, setBlankChecked] = useState(false);
  const [fixAnswers, setFixAnswers] = useState<Record<string, number>>({});
  const [readAnswers, setReadAnswers] = useState<Record<string, number>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [selfAssess, setSelfAssess] = useState<Record<string, number>>({});
  const [gpAnswers, setGpAnswers] = useState<Record<string, string>>({});
  const [gpChecked, setGpChecked] = useState(false);

  const playOne = async (
    key: string,
    text: string,
    voice: 'Kore' | 'Puck' | 'Charon' | 'Zephyr' = 'Kore'
  ) => {
    if (playingKey === key) {
      stopAllAudio();
      setPlayingKey(null);
      return;
    }
    setPlayingKey(key);
    try {
      await speakLine({ text, voice, rate: audioRate, engine: audioEngine });
    } finally {
      setPlayingKey((cur) => (cur === key ? null : cur));
    }
  };

  const playFullConvo = async (curriculum: UnitCurriculum) => {
    if (activeConvoLine) {
      stopAllAudio();
      setActiveConvoLine(null);
      return;
    }
    await playConversationSequence({
      lines: curriculum.conversation.lines.map((l) => ({
        id: l.id,
        speaker: l.speaker,
        text: l.text,
        voice: l.voice,
      })),
      rate: audioRate,
      engine: audioEngine,
      onActiveLine: setActiveConvoLine,
    });
  };

  const isEven = item.pageNum % 2 === 0;

  /**
   * Standard white Student's Book page frame with Interchange top faceted ribbon
   * (optional) and authentic bottom running folio:
   *   even page:  "4 ■ Unit 1"
   *   odd page:   "Choices & Decisions ■ 5"
   */
  const PageShell = ({
    footerLabel,
    ribbon = false,
    ribbonLabel,
    ribbonSub,
    compactTop = false,
    children,
  }: {
    footerLabel: string;
    ribbon?: boolean;
    ribbonLabel?: string;
    ribbonSub?: string;
    compactTop?: boolean;
    children: React.ReactNode;
  }) => (
    <div className="flex flex-col h-full min-h-[720px] bg-white text-[#1F2937] relative">
      {ribbon ? (
        <InterchangeTopRibbon
          height={compactTop ? 36 : 48}
          label={ribbonLabel}
          subLabel={ribbonSub}
        />
      ) : (
        <div className="h-[3px] w-full bg-gradient-to-r from-[#D97A1B] via-[#F5B318] to-[#FBE5C4]" />
      )}

      <div className="flex-1 px-5 sm:px-7 py-5 space-y-4 overflow-hidden">
        {children}
      </div>

      {/* Interchange Authentic Bottom Running Folio */}
      <div
        className={`px-6 py-2.5 border-t border-[#EFE5D5] flex items-center text-[11px] font-medium text-[#4B5563] ${
          isEven ? 'justify-start' : 'justify-end'
        }`}
      >
        {isEven ? (
          <span className="inline-flex items-center gap-2">
            <strong className="font-mono text-[#1F2937] tabular-nums">{item.pageNum}</strong>
            <span className="w-2 h-2 bg-[#E68F2E] inline-block" aria-hidden="true" />
            <span className="text-[#4B5563]">{footerLabel}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <span className="text-[#4B5563]">{footerLabel}</span>
            <span className="w-2 h-2 bg-[#E68F2E] inline-block" aria-hidden="true" />
            <strong className="font-mono text-[#1F2937] tabular-nums">{item.pageNum}</strong>
          </span>
        )}
      </div>
    </div>
  );

  /* ==================== 1. COVER ==================== */
  if (item.kind === 'cover') {
    return <InterchangeCover isAr={isAr} onOpen={() => onJumpToPage(2)} />;
  }

  /* ==================== 2. TITLE PAGE (p. ii) ==================== */
  if (item.kind === 'title-page') {
    return (
      <PageShell footerLabel="Title Page" ribbon ribbonSub="Kanari Design · Interchange Interior">
        <div className="h-full flex flex-col justify-between py-6 px-3 sm:px-5 text-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0D2348] text-[#F0C75E] border border-[#D4A017] text-[10px] font-extrabold uppercase tracking-[0.22em]">
              {BOOK_INFO.brand} · Student’s Book
            </span>
          </div>

          <div className="space-y-3 my-6">
            <p className="text-5xl sm:text-6xl font-black text-[#0D2348] tracking-tight leading-none">
              English <span className="text-[#D97A1B]">Idioms</span>
            </p>
            <p className="text-xl font-light text-[#4B5563] tracking-wide">
              Common Idioms for Real-Life English
            </p>
            <div className="inline-flex items-center gap-3 mt-2 px-5 py-1.5 rounded-full bg-[#FFF7DC] border border-[#EBD18A]">
              <span className="text-sm font-extrabold text-[#9A4A06]">PART 2 / BOOK 2</span>
              <span className="text-[#D97A1B]">•</span>
              <span className="text-xs font-bold text-[#0D2348]">B1–B2</span>
            </div>
          </div>

          {/* Series Levels Pathway matching Interchange front matter */}
          <div className="space-y-2 text-start">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-center text-[#6B7280]">
              {isAr ? 'مسار المستويات في السلسلة' : 'Series Level Pathway (CEFR)'}
            </p>
            <LevelPathwayStrip />
          </div>

          <div className="space-y-3 pt-5 border-t border-[#E5D6BE]">
            <div>
              <p className="text-base font-bold text-[#0D2348]">{BOOK_INFO.author}</p>
              <p className="text-xs text-[#6B7280]" dir="rtl">
                {BOOK_INFO.authorAr} · سلسلة كناري لتعلّم اللغة الإنجليزية
              </p>
            </div>
            <p className="text-[11px] font-mono text-[#6B7280]">
              {BOOK_INFO.phone} · Tracks 0.01–5.07 · QR Codes · AI Tutor
            </p>
          </div>
        </div>
      </PageShell>
    );
  }

  /* ==================== 3. WELCOME / DIGITAL SHOWCASE (p. iii) ==================== */
  if (item.kind === 'welcome') {
    const features = [
      {
        icon: Headphones,
        title: 'Self-Study Audio & Listening',
        titleAr: 'الاستماع والصوت الأمريكي',
        desc: 'Play full conversations, tap single lines, slow playback to 0.75×, and complete listening blanks.',
        descAr: 'شغّل المحادثات الكاملة أو كل جملة منفردة مع إمكانية التبطيء وحل فراغات الاستماع.',
        bg: '#EFF4FB',
        border: '#C6D7EE',
        accent: '#3B6EA5',
      },
      {
        icon: MessageSquare,
        title: 'Personal AI English Tutor',
        titleAr: 'المعلّم الذكي التفاعلي',
        desc: 'Ask about any idiom, practice real role-plays, and get instant grammar and writing feedback.',
        descAr: 'اسأل عن أي تعبير، تدرّب على الحوار، واحصل على تصحيح فوري للكتابة والنطق.',
        bg: '#FFF8DF',
        border: '#EBD18A',
        accent: '#B45E09',
      },
      {
        icon: QrCode,
        title: 'Dynamic Printed QR Codes',
        titleAr: 'رموز QR الذكية لكل درس',
        desc: 'Every printed lesson and quiz connects directly to its live audio, exercises, and explanations.',
        descAr: 'كل صفحة مطبوعة واختبار مرتبط برمز QR يفتح مباشرة الدرس الصوتي والتمارين.',
        bg: '#EBF6EE',
        border: '#B8DBC2',
        accent: '#1E7E4E',
      },
      {
        icon: Sparkles,
        title: 'Progress Check & Exams',
        titleAr: 'التقييم الذاتي والاختبارات',
        desc: 'Self-assessment checklists, 6 unit quizzes (06–11), and the 30-mark Final Exam Model A.',
        descAr: 'قوائم تقييم ذاتي في كل وحدة مع 6 اختبارات واختبار نهائي شامل من 30 درجة.',
        bg: '#FEF0E4',
        border: '#ECC7A6',
        accent: '#B45309',
      },
    ];

    return (
      <PageShell footerLabel="Welcome to Book 2" ribbon ribbonLabel="WELCOME" ribbonSub="Student Digital Guide">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#374151]">
            {isAr ? 'مرحباً بك في الكتاب الثاني' : 'Welcome to English Idioms Book 2'}
          </h2>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            {isAr
              ? 'هذا الكتاب يجمع بين تنظيم الكتب الأمريكية المعتمدة (مثل Interchange) وأحدث أدوات التعلّم الصوتي والتفاعلي.'
              : 'Organized in the clear, step-by-step American textbook style so every student can understand, listen, speak, and review effortlessly.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl p-4 border space-y-2"
                style={{ backgroundColor: f.bg, borderColor: f.border }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center shrink-0"
                    style={{ borderColor: f.border, color: f.accent }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-xs font-extrabold text-[#1F2937]">
                    {isAr ? f.titleAr : f.title}
                  </h3>
                </div>
                <p className="text-[11px] text-[#4B5563] leading-relaxed">
                  {isAr ? f.descAr : f.desc}
                </p>
              </div>
            );
          })}
        </div>

        <InterchangeTipBox title={isAr ? 'طريقة دراسة كل وحدة' : 'HOW EVERY UNIT IS ORGANIZED'}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
            {[
              ['1', 'SNAPSHOT'],
              ['2', 'WORD POWER'],
              ['3', 'CONVERSATION'],
              ['4', 'GRAMMAR FOCUS'],
              ['5', 'READING'],
              ['6', 'PROGRESS CHECK'],
            ].map(([n, label]) => (
              <div key={n} className="flex items-center gap-1.5">
                <span className="ic-badge-num w-5 h-5 rounded text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  {n}
                </span>
                <span className="font-bold text-[#7A3F05]">{label}</span>
              </div>
            ))}
          </div>
        </InterchangeTipBox>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => onJumpToPage(6)}
            className="px-4 py-2 text-xs font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-lg cursor-pointer transition-colors"
          >
            {isAr ? 'عرض خطة الكتاب (صفحتان) →' : 'See Plan of Book 2 →'}
          </button>
        </div>
      </PageShell>
    );
  }

  /* ==================== 4. ACKNOWLEDGMENTS (p. iv) ==================== */
  if (item.kind === 'acknowledgments') {
    return (
      <PageShell footerLabel="Acknowledgments" ribbon compactTop>
        <h2 className="text-2xl font-bold text-[#374151]">
          {isAr ? 'شكر وتقدير ومراجعة علمية' : 'Acknowledgments & Reviewers'}
        </h2>
        <p className="text-xs text-[#4B5563] leading-relaxed">
          {isAr
            ? 'أُعدَّ هذا الكتاب لمساعدة المتعلّمين العرب على استخدام التعبيرات الاصطلاحية الإنجليزية بطلاقة وثقة في المواقف اليومية والأكاديمية.'
            : 'English Idioms Book 2 was created to give learners clear, natural, and reliable American and international idioms supported by structured review, authentic dialogues, and bilingual explanations.'}
        </p>

        <InterchangeSectionHeader label={isAr ? 'المراجعة الأكاديمية' : 'ACADEMIC REVIEWERS'} />
        <div className="space-y-2.5">
          {BOOK_INFO.reviewers.map((r) => (
            <div
              key={r.name}
              className="rounded-xl p-3.5 border border-[#E5D6BE] bg-[#FFFDF8] flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[#1F2937]">{r.name}</p>
                <p className="text-[11px] text-[#4B5563] mt-0.5">
                  {isAr ? r.experienceAr : r.experience}
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold text-[#9A4A06] bg-[#FFF4D6] border border-[#EBD18A] px-2 py-0.5 rounded shrink-0">
                {r.qualification}
              </span>
            </div>
          ))}
        </div>

        <InterchangeSectionHeader label={isAr ? 'المراجع والقواميس المعتمدة' : 'DICTIONARY REFERENCES'} />
        <div className="grid grid-cols-1 gap-1.5 text-xs text-[#374151]">
          {BOOK_INFO.references.map((ref) => (
            <div key={ref} className="flex items-start gap-2">
              <span className="text-[#D97A1B] font-bold">▸</span>
              <span>{ref}</span>
            </div>
          ))}
        </div>

        <InterchangeTipBox title="NOTE ON ORIGINAL EDITION" variant="blue">
          <p className="text-[11px] text-[#374151]">
            {isAr
              ? 'يمكنك في أي وقت مقارنة هذه الطبعة الجديدة بصفحات مسح الكتاب الأصلي (PDF) المكون من 108 صفحات من شريط الأدوات أو عبر الزر أدناه.'
              : 'All 32 idiom topics, 6 quizzes (06–11), and Final Exam Model A match the original 108-page Kanari PDF. You can open the original scan anytime.'}
          </p>
          <button
            type="button"
            onClick={() => onOpenOriginalPdf(1)}
            className="text-[11px] font-bold text-[#3B6EA5] underline cursor-pointer mt-1"
          >
            {isAr ? 'فتح النسخة الممسوحة الأصلية' : 'Open Original Scanned PDF →'}
          </button>
        </InterchangeTipBox>
      </PageShell>
    );
  }

  /* ==================== 5. CLASSROOM LANGUAGE (p. v) ==================== */
  if (item.kind === 'classroom-language') {
    return (
      <PageShell footerLabel="Classroom Language" ribbon ribbonLabel="CLASSROOM LANGUAGE" ribbonSub="Speaking Guide">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[#374151]">
            {isAr ? 'عبارات مفيدة أثناء الدراسة والحصة' : 'Useful Expressions for Class & Study'}
          </h2>
          <p className="text-xs text-[#6B7280]">
            {isAr ? 'اضغط على أي فقاعة للاستماع إلى النطق الأمريكي الواضح.' : 'Tap any speech bubble to hear natural American pronunciation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {CLASSROOM_LANGUAGE.map((phrase) => {
            const isTeacher = phrase.role === 'teacher';
            const playing = playingKey === phrase.id;
            return (
              <button
                key={phrase.id}
                type="button"
                onClick={() => playOne(phrase.id, phrase.en, isTeacher ? 'Charon' : 'Kore')}
                className={`text-start rounded-2xl p-3.5 border transition-colors cursor-pointer relative ${
                  isTeacher
                    ? 'bg-[#EEF3F9] border-[#B6C8DF]'
                    : 'bg-[#FFF7DC] border-[#EBD18A]'
                } ${playing ? 'ring-2 ring-[#D97A1B]' : 'hover:border-[#D97A1B]'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      isTeacher ? 'text-[#284E79]' : 'text-[#9A4A06]'
                    }`}
                  >
                    {phrase.role === 'teacher' ? 'Teacher Tip' : 'Student'} · {phrase.position}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span className="font-mono text-[9px] text-[#6B7280]">0.{phrase.id.replace('cl-', '')}</span>
                    <Volume2
                      className={`w-3.5 h-3.5 ${
                        playing ? 'text-[#D97A1B]' : 'text-[#6B7280]'
                      }`}
                    />
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1F2937] mt-1 leading-snug">
                  “{phrase.en}”
                </p>
                <p className="text-[11px] text-[#4B5563] mt-1" dir="rtl">
                  {phrase.ar}
                </p>
              </button>
            );
          })}
        </div>

        <InterchangeTipBox title="PAIR WORK & GROUP WORK">
          <p className="text-[11px] text-[#374151]">
            Throughout Book 2, look for the orange tags{' '}
            <strong className="text-[#9A4A06]">PAIR WORK</strong> and{' '}
            <strong className="text-[#9A4A06]">GROUP WORK</strong> — practice speaking each idiom out loud with a partner or record yourself in the Topic Studio.
          </p>
        </InterchangeTipBox>
      </PageShell>
    );
  }

  /* ==================== 6. PLAN OF BOOK 2 — LEFT PAGE (pp. vi–vii) ==================== */
  if (item.kind === 'plan-left') {
    return (
      <PageShell footerLabel="Plan of Book 2" ribbon ribbonLabel="PLAN OF BOOK 2" compactTop>
        <div className="grid grid-cols-12 rounded-xl overflow-hidden border border-[#E5C99A] text-[11px]">
          {/* Matrix Header */}
          <div className="col-span-5 bg-[#E68F2E] text-white font-extrabold px-2.5 py-2 uppercase tracking-wider text-[10px]">
            Titles / Topics
          </div>
          <div className="col-span-3 bg-[#E68F2E] text-white font-extrabold px-2 py-2 uppercase tracking-wider text-[10px] border-l border-white/30">
            Speaking
          </div>
          <div className="col-span-4 bg-[#E68F2E] text-white font-extrabold px-2 py-2 uppercase tracking-wider text-[10px] border-l border-white/30">
            Grammar Focus
          </div>

          {IDIOM_CHAPTERS.map((ch) => {
            const cur = getUnitCurriculum(ch.id);
            const target = unitOpenerPages?.[ch.id] ?? 8;
            return (
              <div
                key={ch.id}
                onClick={() => onJumpToPage(target)}
                className="col-span-12 grid grid-cols-12 border-t border-[#E5C99A] cursor-pointer hover:brightness-[0.98] transition-all"
              >
                <div className="col-span-5 bg-white p-2.5 space-y-1">
                  <div className="bg-[#D97A1B] text-white rounded px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider flex justify-between">
                    <span>Unit {ch.number}</span>
                    <span className="font-mono">p. {target}</span>
                  </div>
                  <p className="font-bold text-[#1F2937] leading-snug">
                    {isAr ? ch.titleAr : ch.title}
                  </p>
                  <p className="text-[10px] text-[#6B7280] leading-tight">
                    {isAr ? ch.subtitleAr : ch.subtitle}
                  </p>
                  <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#B45E09]">
                    Progress Check
                  </p>
                </div>
                <div className="col-span-3 bg-[#FFF8DC] p-2.5 border-l border-[#EED9A8] text-[#374151] leading-snug">
                  <p className="font-semibold text-[#7A3F05]">
                    {isAr ? cur.speaking.titleAr : cur.speaking.title}
                  </p>
                </div>
                <div className="col-span-4 bg-[#E7F3F8] p-2.5 border-l border-[#C5DDE7] text-[#1F2937] leading-snug">
                  <p className="font-semibold text-[#284E79]">
                    {isAr ? cur.grammarFocus.titleAr : cur.grammarFocus.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[10px] text-[#6B7280] italic">
          {isAr ? 'اضغط على أي وحدة للانتقال مباشرة إلى صفحتها الأولى.' : 'Click any unit row to jump straight to that Unit Opener.'}
        </p>
      </PageShell>
    );
  }

  /* ==================== 7. PLAN OF BOOK 2 — RIGHT PAGE ==================== */
  if (item.kind === 'plan-right') {
    return (
      <PageShell footerLabel="Scope & Sequence" ribbon ribbonLabel="SKILLS & ACTIVITIES" compactTop>
        <div className="grid grid-cols-12 rounded-xl overflow-hidden border border-[#E5C99A] text-[11px]">
          <div className="col-span-4 bg-[#3B6EA5] text-white font-extrabold px-2 py-2 uppercase tracking-wider text-[10px]">
            Pronunciation / Listening
          </div>
          <div className="col-span-4 bg-[#3B6EA5] text-white font-extrabold px-2 py-2 uppercase tracking-wider text-[10px] border-l border-white/30">
            Reading / Writing
          </div>
          <div className="col-span-4 bg-[#3B6EA5] text-white font-extrabold px-2 py-2 uppercase tracking-wider text-[10px] border-l border-white/30">
            Interchange / Studio
          </div>

          {IDIOM_CHAPTERS.map((ch) => {
            const cur = getUnitCurriculum(ch.id);
            const pr = UNIT_PRONUNCIATION[ch.id]?.[0];
            const act = UNIT_INTERCHANGE_ACTIVITIES[ch.id];
            return (
              <div
                key={ch.id}
                className="col-span-12 grid grid-cols-12 border-t border-[#E5C99A]"
              >
                <div className="col-span-4 bg-white p-2.5 space-y-1 text-[#374151] leading-snug">
                  <p className="text-[10px] font-bold text-[#B45E09]">Unit {ch.number} Audio</p>
                  <p>{pr ? pr.stressGuide : 'Stress & linking'}</p>
                  <p className="text-[10px] text-[#6B7280]">4 listening fill-ins</p>
                </div>
                <div className="col-span-4 bg-[#E7F3F8] p-2.5 border-l border-[#C5DDE7] space-y-1 text-[#1F2937] leading-snug">
                  <p className="font-semibold text-[#284E79]">
                    {isAr ? cur.reading.titleAr : cur.reading.title}
                  </p>
                  <p className="text-[10px] text-[#4B5563]">
                    Writing: {isAr ? cur.writing.titleAr : cur.writing.title}
                  </p>
                </div>
                <div className="col-span-4 bg-[#FFF8DC] p-2.5 border-l border-[#EED9A8] space-y-1 leading-snug">
                  <p className="font-bold text-[#7A3F05]">
                    Interchange {act?.number}: {isAr ? act?.titleAr : act?.title}
                  </p>
                  <p className="text-[10px] text-[#6B7280]">
                    + Grammar Plus Unit {ch.number}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <InterchangeTipBox title="BACK-OF-BOOK RESOURCES" variant="blue">
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <span className="font-semibold text-[#284E79]">• Interchange Activities</span>
            <span className="font-semibold text-[#284E79]">• Grammar Plus + Key</span>
            <span className="font-semibold text-[#284E79]">• Final Exam (30 marks)</span>
          </div>
        </InterchangeTipBox>
      </PageShell>
    );
  }

  /* ==================== 8. UNIT OPENER (INTERCHANGE LAYOUT) ==================== */
  if (item.kind === 'unit-opener') {
    const { chapter, curriculum } = item;
    const { theme, snapshot, goals, conversation } = curriculum;
    return (
      <PageShell footerLabel={`Unit ${chapter.number}`} ribbon ribbonSub={theme.levelTag} compactTop>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <InterchangeUnitHeading
              number={chapter.number}
              title={isAr ? chapter.titleAr : chapter.title}
              subtitle={isAr ? chapter.subtitleAr : chapter.subtitle}
            />
            <div className="flex flex-wrap items-center gap-2 ps-1">
              <span className="px-2 py-0.5 rounded bg-[#0D2348] text-[#F0C75E] text-[10px] font-mono font-bold">
                {theme.levelTag}
              </span>
              <AudioTrackBadge
                track={`${chapter.number}.02`}
                label={isAr ? 'معاينة المحادثة' : 'Conversation Preview'}
                playing={playingKey === `prev-${chapter.id}`}
                onClick={() =>
                  playOne(
                    `prev-${chapter.id}`,
                    conversation.lines[0]?.text || chapter.title,
                    conversation.lines[0]?.voice === 'Fenrir'
                      ? 'Charon'
                      : conversation.lines[0]?.voice || 'Kore'
                  )
                }
              />
            </div>
          </div>
          <div className="hidden sm:block shrink-0">
            <QrCodeBadge slug={chapter.qrSlug} label={`Unit ${chapter.number}`} size={66} />
          </div>
        </div>

        {/* Unit Opener Editorial Photo */}
        <div className="rounded-xl overflow-hidden border border-[#E5D6BE] aspect-[16/8] bg-slate-100">
          <img
            src={theme.image}
            alt={chapter.title}
            className="w-full h-full object-cover block"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Section 1: SNAPSHOT (pastel tint varies gently per unit) */}
        <InterchangeSectionHeader
          number={1}
          label="SNAPSHOT"
          title={isAr ? snapshot.titleAr : snapshot.title}
          rightSlot={
            <AudioTrackBadge
              track={`${chapter.number}.01`}
              playing={playingKey === `snap-${chapter.id}`}
              onClick={() =>
                playOne(
                  `snap-${chapter.id}`,
                  `${snapshot.title}. ${snapshot.items.map((x) => x.en).join('. ')}`
                )
              }
            />
          }
        />
        <div
          className="rounded-2xl p-3.5 border space-y-2"
          style={{ backgroundColor: theme.tint, borderColor: theme.border }}
        >
          <p className="text-xs text-[#374151]">
            {isAr ? snapshot.introAr : snapshot.intro}
          </p>
          <ul className="space-y-1">
            {snapshot.items.map((pt, i) => (
              <li key={i} className="text-xs text-[#1F2937] flex items-start gap-2">
                <span className="font-mono font-bold text-[#D97A1B] shrink-0">☐</span>
                <span>{isAr ? pt.ar : pt.en}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] italic text-[#4B5563] pt-1 border-t border-black/10">
            <strong>What about you?</strong> {isAr ? snapshot.questionAr : snapshot.question}
          </p>
        </div>

        {/* Unit Goals strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {goals.map((g, i) => (
            <div
              key={i}
              className="rounded-lg bg-[#FFFDF8] border border-[#E5D6BE] p-2.5 text-[11px] text-[#374151] leading-snug"
            >
              <span className="font-mono font-extrabold text-[#D97A1B] me-1">
                0{i + 1}
              </span>
              {isAr ? g.ar : g.en}
            </div>
          ))}
        </div>
      </PageShell>
    );
  }

  /* ==================== 9. WORD POWER / TOPIC PAGE (32 TOPICS) ==================== */
  if (item.kind === 'topic') {
    const { chapter, topic } = item;
    const checkTarget = topic.idioms[0];
    const checkOptions = topic.idioms.slice(0, 3).map((x) => x.idiom);
    const hasQuickCheck = checkTarget && checkOptions.length >= 2;

    return (
      <PageShell footerLabel={isAr ? chapter.titleAr : chapter.title}>
        <InterchangeSectionHeader
          number="A"
          label="WORD POWER"
          title={isAr ? topic.titleAr : topic.title}
          rightSlot={
            <div className="flex items-center gap-1.5">
              <AudioTrackBadge
                track={`${chapter.number}.01`}
                playing={playingKey === `wp-${topic.id}`}
                onClick={() =>
                  playOne(
                    `wp-${topic.id}`,
                    topic.idioms.map((x) => `${x.idiom}. ${x.meaningEn}`).join('. ')
                  )
                }
              />
              <button
                type="button"
                onClick={() => onOpenTopicStudio(topic.id)}
                className="px-2.5 py-1 text-[10px] font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded cursor-pointer whitespace-nowrap"
              >
                {isAr ? 'استوديو الدرس' : 'Full Studio'}
              </button>
            </div>
          }
        />

        <p className="text-xs text-[#4B5563]">
          {isAr ? topic.summaryAr : topic.summary}
        </p>

        <div className="space-y-2">
          {topic.idioms.map((entry, idx) => {
            const key = `tp-${entry.id}`;
            const exKey = `tp-ex-${entry.id}`;
            return (
              <div
                key={entry.id}
                className="rounded-xl border border-[#E8DEC8] bg-[#FFFDF9] p-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-extrabold text-[#B45E09] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-sm font-bold text-[#1F2937]">{entry.idiom}</h3>
                    <span className="font-mono text-[10px] text-[#6B7280]">{entry.ipa}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => playOne(key, entry.idiom)}
                    className={`p-1 rounded border cursor-pointer shrink-0 transition-colors ${
                      playingKey === key
                        ? 'bg-[#D97A1B] text-white border-[#D97A1B]'
                        : 'bg-white text-[#4B5563] border-[#E5D6BE] hover:border-[#D97A1B]'
                    }`}
                    aria-label={`Listen to ${entry.idiom}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 text-[11px]">
                  <p className="sm:col-span-7 text-[#374151] leading-snug">{entry.meaningEn}</p>
                  <p className="sm:col-span-5 font-semibold text-[#9A4A06] sm:text-end" dir="rtl">
                    {entry.meaningAr}
                  </p>
                </div>

                <div className="px-2.5 py-1 rounded bg-[#FFF7DC] border border-[#F0DCA0] flex items-center justify-between gap-2 text-[11px]">
                  <span className="italic text-[#1F2937]">“{entry.exampleEn}”</span>
                  <button
                    type="button"
                    onClick={() => playOne(exKey, entry.exampleEn)}
                    className="text-[#9A4A06] hover:text-[#D97A1B] cursor-pointer shrink-0"
                    title="Hear example"
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mini B Quick Check + useful tip */}
        {hasQuickCheck && (
          <InterchangeTipBox title={isAr ? 'تحقّق سريع — B QUICK CHECK' : 'B  QUICK CHECK · PAIR WORK'}>
            <p className="text-[11px] text-[#1F2937]">
              Which idiom means <strong>“{checkTarget.meaningEn}”</strong>?
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {checkOptions.map((opt, idx) => {
                  const isRight = idx === 0;
                  const picked = topicCheckPick === idx;
                  let cls = 'bg-white border-[#E5D6BE] text-[#1F2937]';
                  if (topicCheckPick !== null) {
                    if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                    else if (picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTopicCheckPick(idx)}
                      className={`px-2.5 py-1 text-[11px] border rounded cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => onOpenOriginalPdf(topic.pdfPage)}
                className="text-[10px] font-semibold text-[#9A4A06] underline cursor-pointer"
              >
                PDF p.{topic.pdfPage}
              </button>
            </div>
          </InterchangeTipBox>
        )}
      </PageShell>
    );
  }

  /* ==================== 10. CONVERSATION & LISTENING ==================== */
  if (item.kind === 'conversation') {
    const { chapter, curriculum } = item;
    const { conversation, listeningBlanks, theme } = curriculum;
    return (
      <PageShell footerLabel={`Unit ${chapter.number}`}>
        <InterchangeSectionHeader
          number={2}
          label="CONVERSATION"
          title={isAr ? conversation.titleAr : conversation.title}
          rightSlot={
            <div className="flex items-center gap-1">
              <AudioTrackBadge
                track={`${chapter.number}.02`}
                playing={Boolean(activeConvoLine)}
                onClick={() => playFullConvo(curriculum)}
              />
              <button
                type="button"
                onClick={() => setHideScript((h) => !h)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold border border-[#E5D6BE] bg-white rounded cursor-pointer text-[#374151]"
              >
                {hideScript ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {hideScript ? 'Show' : 'Hide'}
              </button>
              <button
                type="button"
                onClick={() => setShowArTrans((v) => !v)}
                className="px-2 py-1 text-[10px] font-semibold border border-[#E5D6BE] bg-white rounded cursor-pointer text-[#374151]"
              >
                {showArTrans ? 'AR ✓' : 'AR'}
              </button>
              <button
                type="button"
                onClick={() => playFullConvo(curriculum)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-[#D97A1B] rounded cursor-pointer"
              >
                {activeConvoLine ? (
                  <>
                    <Square className="w-2.5 h-2.5 fill-current" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5 fill-current" /> Listen
                  </>
                )}
              </button>
            </div>
          }
        />
        <p className="text-[11px] italic text-[#4B5563]">
          <strong>A Listen and practice.</strong> {isAr ? conversation.settingAr : conversation.setting}
        </p>

        <div className="rounded-xl border border-[#D4DFEC] overflow-hidden divide-y divide-[#EEF2F7]">
          {conversation.lines.map((line) => {
            const isActive = activeConvoLine === line.id || playingKey === line.id;
            return (
              <div
                key={line.id}
                onClick={() =>
                  playOne(line.id, line.text, line.voice === 'Fenrir' ? 'Charon' : line.voice)
                }
                className="px-3.5 py-2.5 flex items-start gap-3 cursor-pointer transition-colors"
                style={{ backgroundColor: isActive ? theme.tint : '#FFFFFF' }}
              >
                <span className="text-[11px] font-extrabold text-[#B45E09] w-14 shrink-0 pt-0.5">
                  {line.speaker}:
                </span>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p
                    className={`text-xs sm:text-[13px] text-[#1F2937] leading-snug ${
                      hideScript ? 'blur-sm select-none' : ''
                    }`}
                  >
                    {line.text}
                  </p>
                  {showArTrans && !hideScript && (
                    <p className="text-[11px] text-[#6B7280]" dir="rtl">
                      {line.ar}
                    </p>
                  )}
                </div>
                <Volume2
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isActive ? 'text-[#D97A1B]' : 'text-[#9CA3AF]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <InterchangeSectionHeader
          number={3}
          label="LISTENING"
          title={isAr ? 'أكمل الفراغات أثناء الاستماع' : 'Fill in the missing idioms'}
          rightSlot={
            <div className="flex items-center gap-1.5">
              <AudioTrackBadge
                track={`${chapter.number}.03`}
                playing={Boolean(activeConvoLine)}
                onClick={() => playFullConvo(curriculum)}
              />
              <button
                type="button"
                onClick={() => setBlankChecked(true)}
                className="px-2.5 py-1 text-[10px] font-bold text-white bg-[#3B6EA5] hover:bg-[#284E79] rounded cursor-pointer"
              >
                {isAr ? 'تحقّق' : 'Check'}
              </button>
            </div>
          }
        />
        <div className="bg-[#FFFDF5] border border-[#EBD18A] rounded-xl p-3.5 space-y-2.5">
          {listeningBlanks.map((lb, idx) => {
            const userVal = (blankAnswers[lb.id] || '').trim().toLowerCase();
            const isRight = userVal === lb.answer.toLowerCase();
            return (
              <div key={lb.id} className="text-xs text-[#1F2937] space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono font-bold text-[#B45E09]">{idx + 1}.</span>
                  <span>{lb.before}</span>
                  <input
                    type="text"
                    value={blankAnswers[lb.id] || ''}
                    onChange={(e) => {
                      setBlankChecked(false);
                      setBlankAnswers((p) => ({ ...p, [lb.id]: e.target.value }));
                    }}
                    placeholder={lb.hintAr}
                    className={`px-2 py-0.5 w-40 text-[11px] bg-white border rounded ${
                      blankChecked
                        ? isRight
                          ? 'border-emerald-500 text-emerald-800'
                          : 'border-rose-400 text-rose-800'
                        : 'border-[#C6B392]'
                    }`}
                  />
                  <span>{lb.after}</span>
                </div>
                {blankChecked && !isRight && (
                  <p className="text-[10px] text-emerald-700 ps-4">
                    Answer: <strong>{lb.answer}</strong>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </PageShell>
    );
  }

  /* ==================== 11. GRAMMAR FOCUS & PRONUNCIATION ==================== */
  if (item.kind === 'grammar-pronunciation') {
    const { chapter, curriculum } = item;
    const { grammarFocus } = curriculum;
    const pronItems = UNIT_PRONUNCIATION[chapter.id] || [];

    return (
      <PageShell footerLabel={isAr ? chapter.titleAr : chapter.title}>
        <InterchangeSectionHeader
          number={4}
          label="GRAMMAR FOCUS"
          title={isAr ? grammarFocus.titleAr : grammarFocus.title}
          rightSlot={
            <AudioTrackBadge
              track={`${chapter.number}.04`}
              playing={playingKey === `gf-${chapter.id}`}
              onClick={() =>
                playOne(
                  `gf-${chapter.id}`,
                  grammarFocus.comparisons.map((c) => c.correct).join('. ')
                )
              }
            />
          }
        />

        {/* Signature Blue-Framed Interchange Grammar Focus Box */}
        <GrammarFocusBox
          title={isAr ? 'GRAMMAR FOCUS · القاعدة' : 'GRAMMAR FOCUS'}
          audioPlaying={playingKey === `gf-${chapter.id}`}
          onPlayAudio={() =>
            playOne(
              `gf-${chapter.id}`,
              grammarFocus.comparisons.map((c) => c.correct).join('. ')
            )
          }
        >
          <p className="text-xs text-[#374151] mb-3 leading-relaxed">
            {isAr ? grammarFocus.ruleAr : grammarFocus.rule}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#6F93C4]/45">
            {grammarFocus.comparisons.map((c, idx) => (
              <div key={idx} className="py-2 sm:py-0 sm:px-3 first:ps-0 last:pe-0 text-[11px] space-y-1">
                <p className="font-bold text-[#1F2937]">✓ {c.correct}</p>
                <p className="text-rose-700 line-through">NOT: {c.incorrect}</p>
                <p className="text-[10px] text-[#4B5563]">{isAr ? c.noteAr : c.noteEn}</p>
              </div>
            ))}
          </div>
        </GrammarFocusBox>

        {/* Interactive A Practice */}
        <div className="space-y-2 pt-1">
          <p className="text-xs font-bold text-[#B45E09]">
            A <span className="text-[#1F2937] font-semibold">Choose the natural idiom to fix each sentence.</span>
          </p>
          <div className="space-y-2">
            {grammarFocus.fixes.map((fix, i) => (
              <div
                key={fix.id}
                className="rounded-lg border border-[#E5D6BE] bg-[#FFFDF8] p-2.5 text-[11px] space-y-1.5"
              >
                <p className="text-[#1F2937]">
                  <span className="font-mono font-bold text-[#B45E09] me-1">{i + 1}.</span>
                  {fix.wrong}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {fix.options.map((opt, idx) => {
                    const picked = fixAnswers[fix.id];
                    const cls =
                      picked === undefined
                        ? 'bg-white border-[#D6C7AE] text-[#1F2937] hover:border-[#D97A1B]'
                        : idx === fix.correctIndex
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                        : picked === idx
                        ? 'bg-rose-50 border-rose-400 text-rose-900'
                        : 'bg-white border-slate-200 text-slate-400';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFixAnswers((p) => ({ ...p, [fix.id]: idx }))}
                        className={`px-2 py-0.5 border rounded cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: PRONUNCIATION */}
        <InterchangeSectionHeader
          number={5}
          label="PRONUNCIATION"
          title={isAr ? 'النبر وربط الأصوات' : 'Stress & linked sounds'}
          rightSlot={
            <AudioTrackBadge
              track={`${chapter.number}.05`}
              playing={playingKey === `pr-all-${chapter.id}`}
              onClick={() =>
                playOne(`pr-all-${chapter.id}`, pronItems.map((x) => x.phrase).join('. '))
              }
            />
          }
        />
        <div className="grid grid-cols-1 gap-2">
          {pronItems.map((pr) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => playOne(pr.id, pr.phrase)}
              className="text-start rounded-lg border border-[#C6D7EE] bg-[#F4F8FD] hover:bg-[#EAF2FB] px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#284E79] tracking-wide">
                  {pr.stressGuide}
                </p>
                <p className="font-mono text-[10px] text-[#4B5563] mt-0.5">
                  {pr.ipa} · <span className="font-sans">{isAr ? pr.tipAr : pr.tipEn}</span>
                </p>
              </div>
              <Volume2
                className={`w-4 h-4 shrink-0 ${
                  playingKey === pr.id ? 'text-[#D97A1B]' : 'text-[#3B6EA5]'
                }`}
              />
            </button>
          ))}
        </div>
      </PageShell>
    );
  }

  /* ==================== 12. MAGAZINE-STYLE READING PAGE ==================== */
  if (item.kind === 'reading') {
    const { chapter, curriculum } = item;
    const { reading, theme } = curriculum;
    return (
      <PageShell footerLabel={`Unit ${chapter.number}`}>
        <InterchangeSectionHeader
          number={6}
          label="READING"
          title={isAr ? reading.titleAr : reading.title}
          rightSlot={
            <AudioTrackBadge
              track={`${chapter.number}.06`}
              label={isAr ? 'استمع للنص' : 'Audio Narration'}
              playing={playingKey === `read-${chapter.id}`}
              onClick={() => playOne(`read-${chapter.id}`, reading.paragraphs.join(' '))}
            />
          }
        />

        {/* Pastel-framed Magazine Article Card */}
        <div
          className="rounded-2xl border p-4 sm:p-5 space-y-3"
          style={{ backgroundColor: theme.tint, borderColor: theme.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold text-[#1F2937] leading-tight">
              {reading.title}
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F8E29E] text-[#7A3F05]">
              Scan for idioms!
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-black/10 aspect-[16/6.5] bg-slate-100">
            <img
              src={theme.image}
              alt={reading.title}
              className="w-full h-full object-cover block"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-2 text-xs text-[#1F2937] leading-relaxed">
            {reading.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="text-[11px] text-[#4B5563] border-t border-black/10 pt-2" dir="rtl">
            <strong>الخلاصة:</strong> {reading.summaryAr}
          </p>
        </div>

        {/* Comprehension Questions */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#B45E09]">
            A <span className="text-[#1F2937] font-semibold">Read the article. Choose the correct answer.</span>
          </p>
          {reading.questions.map((q, qi) => (
            <div key={q.id} className="text-[11px] space-y-1">
              <p className="font-semibold text-[#1F2937]">
                {qi + 1}. {q.prompt}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {q.options.map((opt, idx) => {
                  const picked = readAnswers[q.id];
                  const cls =
                    picked === undefined
                      ? 'bg-[#FFFDF8] border-[#E5D6BE] text-[#374151]'
                      : idx === q.correctIndex
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                      : picked === idx
                      ? 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setReadAnswers((p) => ({ ...p, [q.id]: idx }))}
                      className={`px-2 py-0.5 border rounded cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Mini Key Idioms Box */}
        <InterchangeTipBox title="KEY IDIOMS GLOSSARY">
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
            {reading.glossary.map((g) => (
              <div key={g.term} className="flex justify-between gap-2">
                <strong className="text-[#1F2937]">{g.term}</strong>
                <span className="text-[#9A4A06]" dir="rtl">{g.ar}</span>
              </div>
            ))}
          </div>
        </InterchangeTipBox>
      </PageShell>
    );
  }

  /* ==================== 13. SPEAKING & WRITING WORKSHOP ==================== */
  if (item.kind === 'speaking-writing') {
    const { chapter, curriculum } = item;
    const { speaking, writing } = curriculum;
    return (
      <PageShell footerLabel={isAr ? chapter.titleAr : chapter.title}>
        <InterchangeSectionHeader
          number={7}
          label="SPEAKING"
          tag="PAIR WORK"
          title={isAr ? speaking.titleAr : speaking.title}
          rightSlot={
            <AudioTrackBadge
              track={`${chapter.number}.07`}
              playing={playingKey === `sp-${chapter.id}`}
              onClick={() => playOne(`sp-${chapter.id}`, speaking.modelLine)}
            />
          }
        />
        <div className="rounded-2xl bg-[#FFF8DF] border border-[#EBD18A] p-4 space-y-2.5">
          <p className="text-xs text-[#374151] leading-relaxed">
            {isAr ? speaking.scenarioAr : speaking.scenario}
          </p>
          <ul className="space-y-1.5 text-xs text-[#1F2937]">
            {speaking.prompts.map((pr, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono font-bold text-[#B45E09]">{idx + 1}.</span>
                <span>{pr}</span>
              </li>
            ))}
          </ul>
          <div className="bg-white border border-[#EBD18A] rounded-lg p-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold italic text-[#1F2937]">“{speaking.modelLine}”</p>
              <p className="text-[11px] text-[#6B7280] mt-0.5" dir="rtl">{speaking.modelLineAr}</p>
            </div>
            <button
              type="button"
              onClick={() => playOne(`sp-${chapter.id}`, speaking.modelLine)}
              className="p-2 text-white bg-[#D97A1B] rounded-md cursor-pointer shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <InterchangeSectionHeader
          number={8}
          label="WRITING"
          title={isAr ? writing.titleAr : writing.title}
        />
        <div className="rounded-2xl bg-[#EEF3F9] border border-[#B6C8DF] p-4 space-y-3">
          <p className="text-xs text-[#1F2937] leading-relaxed">
            {isAr ? writing.promptAr : writing.prompt}
          </p>
          <div className="bg-white border border-[#B6C8DF] rounded-lg p-3 text-xs text-[#374151]">
            <span className="font-bold text-[#284E79]">Starter: </span>
            <span className="italic">“{writing.starter}...”</span>
          </div>
          <p className="text-[11px] text-[#374151]">
            <strong className="text-[#284E79]">{isAr ? 'استخدم التعبيرات:' : 'Include idioms:'}</strong>{' '}
            {writing.requiredIdioms.join(' · ')}
          </p>
          <div className="space-y-3 pt-1">
            <div className="ic-dotted-blank h-4" />
            <div className="ic-dotted-blank h-4" />
            <div className="ic-dotted-blank h-4" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenQuiz(chapter.quizId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-lg cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            {isAr ? 'انتقل لتقييم الوحدة' : 'Open Interactive Quiz'}
          </button>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7280]">
            <Mic className="w-3.5 h-3.5 text-[#D97A1B]" />
            <PenLine className="w-3.5 h-3.5 text-[#3B6EA5]" />
            AI feedback in Full Studio
          </span>
        </div>
      </PageShell>
    );
  }

  /* ==================== 14. PROGRESS CHECK (SELF-ASSESSMENT + QUIZ) ==================== */
  if (item.kind === 'quiz') {
    const { chapter, quiz, showSelfAssessment } = item;
    const score = quiz.questions.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const canStatements = [
      `Understand key idioms in Unit ${chapter.number} (${chapter.title})`,
      'Use them accurately in everyday sentences & speaking',
      'Recognize fixed nouns, articles, and prepositions',
    ];

    return (
      <PageShell
        footerLabel={`Unit ${chapter.number} Progress check`}
        ribbon={showSelfAssessment}
        ribbonLabel={showSelfAssessment ? `UNIT ${chapter.number} PROGRESS CHECK` : undefined}
        compactTop
      >
        {/* Authentic Interchange SELF-ASSESSMENT table */}
        {showSelfAssessment && (
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#374151]">
              Unit {chapter.number} Progress check
            </h2>
            <p className="text-[11px] font-extrabold italic uppercase tracking-wider text-[#B45E09]">
              SELF-ASSESSMENT — How well can you do these things?
            </p>
            <div className="rounded-xl overflow-hidden border border-[#E5C99A] text-[11px]">
              <div className="grid grid-cols-12 bg-[#E68F2E] text-white font-bold px-3 py-1.5">
                <span className="col-span-6">I can . . .</span>
                <span className="col-span-2 text-center">Very well</span>
                <span className="col-span-2 text-center">OK</span>
                <span className="col-span-2 text-center">A little</span>
              </div>
              {canStatements.map((st, idx) => (
                <div
                  key={st}
                  className={`grid grid-cols-12 items-center px-3 py-1.5 border-t border-[#F0DEC0] ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF5]'
                  }`}
                >
                  <span className="col-span-6 text-[#1F2937] pe-2">{st}</span>
                  {[0, 1, 2].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelfAssess((p) => ({ ...p, [`${quiz.id}-${idx}`]: col }))}
                      className="col-span-2 flex justify-center cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                          selfAssess[`${quiz.id}-${idx}`] === col
                            ? 'bg-[#D97A1B] border-[#D97A1B] text-white'
                            : 'bg-white border-[#C6B392]'
                        }`}
                      >
                        {selfAssess[`${quiz.id}-${idx}`] === col ? '✓' : ''}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <InterchangeSectionHeader
          label={quiz.code}
          title={isAr ? quiz.titleAr : quiz.title}
          rightSlot={
            !quizChecked ? (
              <button
                type="button"
                onClick={() => setQuizChecked(true)}
                className="px-3 py-1 text-[10px] font-bold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded cursor-pointer"
              >
                {isAr ? 'تصحيح' : 'Grade Quiz'}
              </button>
            ) : (
              <span className="font-mono text-xs font-extrabold text-[#9A4A06] tabular-nums">
                {score}/{quiz.questions.length}
              </span>
            )
          }
        />

        <div className="space-y-1.5">
          {quiz.questions.slice(0, showSelfAssessment ? 5 : 10).map((q) => {
            const chosen = quizAnswers[q.id];
            const ok = chosen === q.correctIndex;
            return (
              <div key={q.id} className="border border-[#E5D6BE] rounded-lg p-2 space-y-1 text-[10.5px]">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[#1F2937]">
                    <span className="font-mono font-bold text-[#B45E09] me-1">
                      {String(q.number).padStart(2, '0')}.
                    </span>
                    {q.prompt}
                  </p>
                  {quizChecked &&
                    (ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {q.options.map((opt, idx) => {
                    let cls = 'bg-[#FFFDF8] border-[#E5D6BE] text-[#374151]';
                    if (quizChecked) {
                      if (idx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (chosen === idx) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else if (chosen === idx) {
                      cls = 'border-[#3B6EA5] bg-[#EAF2FB] text-[#284E79] font-semibold';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizChecked}
                        onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: idx }))}
                        className={`text-start px-2 py-0.5 border rounded cursor-pointer truncate ${cls}`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Authentic WHAT'S NEXT footer box */}
        <div className="rounded-lg bg-[#FFF4D6] border border-[#EBD18A] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
          <p className="text-[#7A3F05]">
            <strong className="italic uppercase me-1">What’s next?</strong>
            {isAr
              ? 'راجع التقييم الذاتي أو افتح الاختبار الكامل.'
              : 'Look at your Self-assessment again. Need to review anything?'}
          </p>
          <button
            type="button"
            onClick={() => onOpenQuiz(quiz.id)}
            className="text-[10px] font-bold text-[#9A4A06] underline cursor-pointer shrink-0"
          >
            {isAr ? 'الاختبار الكامل' : 'Full 10-Q Quiz →'}
          </button>
        </div>
      </PageShell>
    );
  }

  /* ==================== 15. INTERCHANGE ACTIVITIES SECTION ==================== */
  if (item.kind === 'interchange-activity') {
    const { activity } = item;
    return (
      <PageShell footerLabel="Interchange Activities" ribbon ribbonLabel="INTERCHANGE ACTIVITIES" compactTop>
        <div className="flex flex-wrap items-center gap-3">
          <span className="ic-badge-num px-3 py-1 rounded-full text-white text-xs font-extrabold italic tracking-wide uppercase">
            interchange {activity.number}
          </span>
          <h2 className="text-xl font-extrabold italic text-[#374151] tracking-tight">
            {isAr ? activity.titleAr : activity.title}
          </h2>
        </div>
        <p className="text-xs font-semibold text-[#B45E09]">
          {isAr ? activity.subtitleAr : activity.subtitle}
        </p>
        <p className="text-xs text-[#4B5563] leading-relaxed">
          {isAr ? activity.instructionsAr : activity.instructions}
        </p>

        <div className="space-y-2.5 pt-1">
          {activity.rows.map((row, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#FFF8DC] border border-[#EBD18A] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-[#1F2937]">
                  <span className="font-mono font-bold text-[#B45E09] me-1.5">{idx + 1}.</span>
                  {isAr ? row.promptAr : row.prompt}
                </p>
                <span className="text-[10px] font-mono text-[#7A3F05] bg-white/80 border border-[#EBD18A] px-2 py-0.5 rounded shrink-0">
                  {row.hint}
                </span>
              </div>
              <div className="ic-dotted-blank h-4" />
            </div>
          ))}
        </div>

        <InterchangeTipBox title="useful expressions" variant="blue">
          <div className="grid grid-cols-2 gap-1.5 text-[11px] italic text-[#284E79]">
            {activity.usefulExpressions.map((exp) => (
              <span key={exp}>• {exp}</span>
            ))}
          </div>
        </InterchangeTipBox>
      </PageShell>
    );
  }

  /* ==================== 16. FINAL EXAM (3 PAGES) ==================== */
  if (item.kind === 'exam') {
    return (
      <PageShell footerLabel="Final Exam · Model A" ribbon ribbonLabel="FINAL EXAM · MODEL A" compactTop>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#1F2937]">
              {isAr ? FINAL_EXAM_MODEL_A.titleAr : FINAL_EXAM_MODEL_A.title}
            </h2>
            <p className="text-[11px] text-[#6B7280]">
              {item.part === 1
                ? 'Parts A & B — Multiple Choice & Word Bank (10 marks)'
                : item.part === 2
                ? 'Parts C & D — Matching & True/False (10 marks)'
                : 'Parts E & F — Error Correction & Rewrite (10 marks)'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExam}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-white bg-[#D97A1B] rounded cursor-pointer shrink-0"
          >
            <Award className="w-3.5 h-3.5" />
            {isAr ? 'الاختبار التفاعلي' : 'Take Online'}
          </button>
        </div>

        {item.part === 1 && (
          <div className="space-y-3 text-xs">
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">A. Multiple Choice (5 marks)</p>
              {FINAL_EXAM_MODEL_A.partA.map((q) => (
                <div key={q.num} className="space-y-0.5">
                  <p className="font-medium text-[#1F2937]">{q.num}. {q.prompt}</p>
                  <p className="text-[10.5px] text-[#6B7280] ps-4">
                    {q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   ·   ')}
                  </p>
                </div>
              ))}
            </div>
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">B. Complete with the Word Bank (5 marks)</p>
              <p className="text-[10.5px] bg-[#FFF7DC] border border-[#EBD18A] p-2 rounded font-mono text-[#7A3F05]">
                {FINAL_EXAM_MODEL_A.partB.wordBank.join('  ·  ')}
              </p>
              {FINAL_EXAM_MODEL_A.partB.items.map((q) => (
                <p key={q.num} className="text-[#1F2937]">{q.num}. {q.prompt}</p>
              ))}
            </div>
          </div>
        )}

        {item.part === 2 && (
          <div className="space-y-3 text-xs">
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">C. Match the Idioms & Meanings (5 marks)</p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-2">
                  {FINAL_EXAM_MODEL_A.partC.items.map((q) => (
                    <p key={q.num} className="font-medium text-[#1F2937]">{q.num}. {q.idiom} — ( ___ )</p>
                  ))}
                </div>
                <div className="space-y-2 text-[#4B5563]">
                  {FINAL_EXAM_MODEL_A.partC.definitions.map((d) => (
                    <p key={d.key}><strong className="text-[#3B6EA5]">{d.key}.</strong> {d.text}</p>
                  ))}
                </div>
              </div>
            </div>
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">D. True or False (5 marks)</p>
              {FINAL_EXAM_MODEL_A.partD.map((q) => (
                <p key={q.num} className="text-[#1F2937] flex justify-between gap-2">
                  <span>{q.num}. {q.statement}</span>
                  <span className="font-mono text-[#6B7280] shrink-0">T / F</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {item.part === 3 && (
          <div className="space-y-3 text-xs">
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">E. Correct the Idiom (5 marks)</p>
              {FINAL_EXAM_MODEL_A.partE.map((q) => (
                <p key={q.num} className="text-[#1F2937]">
                  {q.num}. <strong>{q.wrongExpression}</strong>{' '}
                  <span className="text-[#6B7280]">({q.clue})</span> → _______________
                </p>
              ))}
            </div>
            <div className="border border-[#E5D6BE] rounded-xl p-3.5 space-y-2">
              <p className="font-bold text-[#B45E09]">F. Rewrite Using the Given Idiom (5 marks)</p>
              {FINAL_EXAM_MODEL_A.partF.map((q) => (
                <div key={q.num} className="space-y-1">
                  <p className="text-[#1F2937]">
                    {q.num}. {q.originalSentence}{' '}
                    <strong className="text-[#3B6EA5]">({q.requiredIdiom})</strong>
                  </p>
                  <div className="ic-dotted-blank h-3.5" />
                </div>
              ))}
            </div>
          </div>
        )}
      </PageShell>
    );
  }

  /* ==================== 17. GRAMMAR PLUS (AUTHENTIC YELLOW ▸ RULE BOXES) ==================== */
  if (item.kind === 'grammar-plus') {
    const { gpUnit } = item;
    return (
      <PageShell footerLabel="Grammar plus" ribbon ribbonLabel="GRAMMAR PLUS" ribbonSub={`Unit ${gpUnit.unitNumber}`} compactTop>
        <div className="flex items-baseline gap-2.5">
          <span className="text-lg font-extrabold text-[#D97A1B]">Unit {gpUnit.unitNumber}</span>
          <h2 className="text-lg font-bold text-[#1F2937]">
            {isAr ? gpUnit.titleAr : gpUnit.title}
          </h2>
        </div>

        {/* Authentic Soft Yellow Grammar Plus Rule Box with Orange ▸ bullets & NOT: struck-through */}
        <div className="rounded-xl bg-[#FFF7DC] border border-[#EBD18A] p-4 space-y-3">
          {gpUnit.rules.map((r, idx) => (
            <div key={idx} className="space-y-1 text-xs">
              <p className="text-[#1F2937] font-semibold flex items-start gap-2">
                <span className="text-[#D97A1B] font-bold shrink-0">▸</span>
                <span>{r.text}</span>
              </p>
              <p className="ps-5 font-bold text-[#1F2937]">
                {r.example}
                {r.notExample && (
                  <span className="ms-2 font-normal text-rose-700">
                    (NOT: <span className="line-through">{r.notExample}</span>)
                  </span>
                )}
              </p>
              <p className="ps-5 text-[11px] text-[#7A3F05]" dir="rtl">{r.arNote}</p>
            </div>
          ))}
        </div>

        {/* Practice with authentic dotted blanks */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#1F2937]">
              Complete each sentence with the correct word.
            </p>
            <button
              type="button"
              onClick={() => setGpChecked(true)}
              className="px-3 py-1 text-[10px] font-bold text-white bg-[#3B6EA5] rounded cursor-pointer"
            >
              {isAr ? 'تحقّق' : 'Check'}
            </button>
          </div>
          {gpUnit.practice.map((p, idx) => {
            const val = (gpAnswers[p.id] || '').trim().toLowerCase();
            const ok = val === p.answer.toLowerCase();
            return (
              <div key={p.id} className="text-xs text-[#1F2937] flex flex-wrap items-center gap-1.5 py-1">
                <span className="font-mono font-bold text-[#B45E09]">{idx + 1}.</span>
                <span>{p.before}</span>
                <input
                  type="text"
                  value={gpAnswers[p.id] || ''}
                  onChange={(e) => {
                    setGpChecked(false);
                    setGpAnswers((prev) => ({ ...prev, [p.id]: e.target.value }));
                  }}
                  placeholder={p.cue}
                  className={`w-28 px-1.5 py-0.5 text-center text-xs bg-transparent border-b-2 focus:outline-none ${
                    gpChecked
                      ? ok
                        ? 'border-emerald-500 text-emerald-800 font-bold'
                        : 'border-rose-400 text-rose-800'
                      : 'border-dotted border-[#6B7280]'
                  }`}
                />
                <span>{p.after}</span>
                {gpChecked && !ok && (
                  <span className="text-[10px] font-bold text-emerald-700 ms-1">({p.answer})</span>
                )}
              </div>
            );
          })}
        </div>
      </PageShell>
    );
  }

  /* ==================== 18. GRAMMAR PLUS & QUIZ ANSWER KEY ==================== */
  if (item.kind === 'answer-key') {
    return (
      <PageShell footerLabel="Answer Key" ribbon ribbonLabel="GRAMMAR PLUS & QUIZ ANSWER KEY" compactTop>
        <div className="flex items-center gap-2 text-[#B45E09]">
          <BookOpen className="w-4 h-4" />
          <h2 className="text-xl font-bold text-[#374151]">
            {isAr ? 'مفتاح الإجابات (Grammar Plus & Quizzes)' : 'Answer Key'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
          {GRAMMAR_PLUS_UNITS.map((gp) => (
            <div key={gp.chapterId} className="rounded-xl bg-[#FFFDF5] border border-[#EBD18A] p-3 space-y-1">
              <p className="font-extrabold text-[#B45E09]">Grammar Plus — Unit {gp.unitNumber}</p>
              <p className="font-mono text-[#1F2937]">
                {gp.practice.map((p, i) => `${i + 1}. ${p.answer}`).join('  ·  ')}
              </p>
            </div>
          ))}
        </div>

        <InterchangeSectionHeader label={isAr ? 'ملخص الاختبارات (QUIZ 06–11)' : 'QUIZ 06–11 QUICK KEY'} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
          {IDIOM_QUIZZES.map((q) => (
            <div key={q.id} className="rounded-lg bg-[#EEF3F9] border border-[#C6D7EE] px-3 py-2">
              <p className="font-bold text-[#284E79]">{q.code} — Unit {q.chapterId.replace('ch', '')}</p>
              <p className="font-mono text-[#374151] mt-0.5">
                {q.questions
                  .map((qq) => `${qq.number}${String.fromCharCode(65 + qq.correctIndex)}`)
                  .join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </PageShell>
    );
  }

  /* ==================== 19. BACK COVER ==================== */
  return <InterchangeBackCover isAr={isAr} onOpenOriginalPdf={onOpenOriginalPdf} />;
}
