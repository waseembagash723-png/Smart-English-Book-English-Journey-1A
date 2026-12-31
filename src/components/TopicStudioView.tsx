import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  Mic,
  Square,
  RotateCw,
  BookOpen,
  MessageSquare,
  PenLine,
  CheckCircle2,
  QrCode,
  Sparkles,
  Play,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { IdiomTopic, Lang, VocabMastery } from '../types';
import { getChapterById, IDIOM_QUIZZES } from '../data/idiomsIndex';
import { getUnitCurriculum } from '../data/unitCurriculum';
import {
  playConversationSequence,
  speakLine,
  stopAllAudio,
  type AudioEngineMode,
} from '../lib/audio';
import QrCodeBadge from './QrCodeBadge';

interface TopicStudioViewProps {
  lang: Lang;
  topic: IdiomTopic;
  isCompleted: boolean;
  vocabMastery: Record<string, VocabMastery>;
  onBack: () => void;
  onCompleteTopic: (topicId: string) => void;
  onRateCard: (topicId: string, idiom: string, rating: 1 | 2 | 3) => void;
  onLogSpeaking: (topicId: string, target: string, transcript: string, score: number, feedback: string) => void;
  onOpenBookUnit: (unitId: string) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenTutor: (context: { title: string; topic: string; idioms: string[]; summary: string }) => void;
}

type StudioTab =
  | 'idioms'
  | 'conversation'
  | 'listening'
  | 'grammar'
  | 'reading'
  | 'flashcards'
  | 'speaking'
  | 'writing';

export default function TopicStudioView({
  lang,
  topic,
  isCompleted,
  vocabMastery,
  onBack,
  onCompleteTopic,
  onRateCard,
  onLogSpeaking,
  onOpenBookUnit,
  onOpenQuiz,
  onOpenTutor,
}: TopicStudioViewProps) {
  const isAr = lang === 'ar';
  const chapter = getChapterById(topic.chapterId);
  const cur = getUnitCurriculum(chapter.id);
  const { theme } = cur;
  const quiz = IDIOM_QUIZZES.find((q) => q.id === chapter.quizId);

  const [tab, setTab] = useState<StudioTab>('idioms');
  const [engine, setEngine] = useState<AudioEngineMode>('studio');
  const [rate, setRate] = useState<number>(1);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeConvoLine, setActiveConvoLine] = useState<string | null>(null);
  const [hideScript, setHideScript] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Listening state
  const [listenAns, setListenAns] = useState<Record<string, string>>({});
  const [listenChecked, setListenChecked] = useState(false);

  // Grammar & Reading state
  const [fixPick, setFixPick] = useState<Record<string, number>>({});
  const [readPick, setReadPick] = useState<Record<string, number>>({});

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Speaking state
  const [selectedSpeakIdx, setSelectedSpeakIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [speakingBusy, setSpeakingBusy] = useState(false);
  const [speakError, setSpeakError] = useState('');
  const [speakResult, setSpeakResult] = useState<{
    transcript: string;
    score: number;
    clarityLabel: string;
    feedbackEn: string;
    feedbackAr: string;
    stressTip: string;
  } | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Writing state
  const [writeIdiomIdx, setWriteIdiomIdx] = useState(0);
  const [writeText, setWriteText] = useState('');
  const [writeBusy, setWriteBusy] = useState(false);
  const [writeError, setWriteError] = useState('');
  const [writeFeedback, setWriteFeedback] = useState<{
    score: number;
    correctedText: string;
    summaryEn: string;
    summaryAr: string;
    upgradeTip: string;
  } | null>(null);

  const playAudio = async (id: string, text: string, voice: 'Kore' | 'Puck' | 'Charon' | 'Zephyr' = 'Kore') => {
    setPlayingId(id);
    try {
      await speakLine({ text, voice, rate, engine });
    } finally {
      setPlayingId(null);
    }
  };

  const playDialogue = async () => {
    if (activeConvoLine) {
      stopAllAudio();
      setActiveConvoLine(null);
      return;
    }
    await playConversationSequence({
      lines: cur.conversation.lines.map((l) => ({
        id: l.id,
        speaker: l.speaker,
        text: l.text,
        voice: l.voice,
      })),
      rate,
      engine,
      onActiveLine: setActiveConvoLine,
    });
  };

  const currentCard = topic.idioms[cardIndex % topic.idioms.length];
  const speakTarget = topic.idioms[selectedSpeakIdx % topic.idioms.length];
  const writeTarget = topic.idioms[writeIdiomIdx % topic.idioms.length];

  const handleRate = (rating: 1 | 2 | 3) => {
    onRateCard(topic.id, currentCard.idiom, rating);
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % topic.idioms.length);
  };

  const startRecording = async () => {
    setSpeakError('');
    setSpeakResult(null);
    stopAllAudio();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        setSpeakingBusy(true);
        try {
          const reader = new FileReader();
          const b64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => resolve(String(reader.result || '').split(',')[1] || '');
            reader.onerror = () => reject(new Error('Failed to read audio.'));
            reader.readAsDataURL(blob);
          });
          const res = await fetch('/api/ai/pronunciation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetSentence: speakTarget.exampleEn,
              audioBase64: b64,
              mimeType: blob.type || 'audio/webm',
              cefr: 'B1',
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Pronunciation check unavailable.');
          setSpeakResult(data);
          onLogSpeaking(topic.id, speakTarget.exampleEn, data.transcript || '', data.score || 0, data.feedbackEn || '');
        } catch (err) {
          setSpeakError(err instanceof Error ? err.message : 'Unable to grade pronunciation.');
        } finally {
          setSpeakingBusy(false);
        }
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setSpeakError(isAr ? 'يرجى السماح بصلاحية الميكروفون.' : 'Microphone access denied.');
    }
  };

  const checkWriting = async () => {
    if (writeText.trim().length < 5) return;
    setWriteBusy(true);
    setWriteError('');
    setWriteFeedback(null);
    try {
      const res = await fetch('/api/ai/writing-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: writeText.trim(),
          taskPrompt: `Write one natural American English sentence using the idiom "${writeTarget.idiom}" (${writeTarget.meaningEn}).`,
          cefr: 'B1',
          unitTitle: topic.title,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Writing coach unavailable.');
      setWriteFeedback(data);
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : 'Could not evaluate sentence.');
    } finally {
      setWriteBusy(false);
    }
  };

  const tabs: Array<{ id: StudioTab; en: string; ar: string }> = [
    { id: 'idioms', en: 'Idioms', ar: 'التعبيرات' },
    { id: 'conversation', en: 'Conversation', ar: 'المحادثة' },
    { id: 'listening', en: 'Listening', ar: 'الاستماع' },
    { id: 'grammar', en: 'Usage Focus', ar: 'القواعد' },
    { id: 'reading', en: 'Reading', ar: 'القراءة' },
    { id: 'flashcards', en: 'Flashcards', ar: 'البطاقات' },
    { id: 'speaking', en: 'Speaking', ar: 'النطق' },
    { id: 'writing', en: 'Writing', ar: 'الكتابة' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Back & Quick Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1F2937] cursor-pointer"
        >
          <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          {isAr ? `العودة إلى الوحدة ${chapter.number}` : `Back to Unit ${chapter.number}`}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQr((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md hover:border-slate-400 cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            QR
          </button>
          <button
            type="button"
            onClick={() => onOpenBookUnit(chapter.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md hover:border-slate-400 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            {isAr ? 'صفحة الكتاب' : 'Book Page'}
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenTutor({
                title: isAr ? topic.titleAr : topic.title,
                topic: topic.summary,
                idioms: topic.idioms.map((i) => i.idiom),
                summary: topic.idioms.map((i) => `${i.idiom}: ${i.meaningEn}`).join(' | '),
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
            style={{ backgroundColor: theme.primary }}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {isAr ? 'اسأل المعلم الذكي' : 'Ask AI Tutor'}
          </button>
        </div>
      </div>

      {/* Color-Coded Interchange Header */}
      <div
        className="rounded-xl p-6 sm:p-8 border flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        style={{ backgroundColor: theme.tint, borderColor: theme.border }}
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: theme.primary }}>
            Unit {chapter.number} · {theme.levelTag} · Book p.{topic.bookPage}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
            {isAr ? topic.titleAr : topic.title}
          </h1>
          <p className="text-sm text-slate-700 mt-1.5 max-w-2xl">
            {isAr ? topic.summaryAr : topic.summary}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              {isAr ? 'مكتمل' : 'Completed'}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onCompleteTopic(topic.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer"
              style={{ backgroundColor: theme.primary }}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isAr ? 'تحديد كمكتمل' : 'Mark Complete'}
            </button>
          )}
          {quiz && (
            <button
              type="button"
              onClick={() => onOpenQuiz(quiz.id)}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:border-slate-500 cursor-pointer"
            >
              {quiz.code}
            </button>
          )}
        </div>
      </div>

      {showQr && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-base font-bold text-[#1F2937]">
              {isAr ? 'رمز QR الدائم لهذا الدرس' : 'Permanent Dynamic QR Code'}
            </p>
            <p className="text-xs text-slate-600">
              {isAr ? 'اطبعه داخل الكتاب ليفتح الطالب هذا الدرس مباشرة.' : 'Print beside this lesson in your physical book.'}
            </p>
          </div>
          <QrCodeBadge slug={topic.qrSlug} label={topic.title} size={120} />
        </div>
      )}

      {/* Multi-Skill Tabs + Audio Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex overflow-x-auto gap-1.5 pb-1 lg:pb-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
              }`}
              style={tab === t.id ? { backgroundColor: theme.primary } : undefined}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs shrink-0">
          <select
            value={engine}
            onChange={(e) => setEngine(e.target.value as AudioEngineMode)}
            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-md"
          >
            <option value="studio">AI Voice</option>
            <option value="device">Fast Voice</option>
          </select>
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-mono"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1.0×</option>
            <option value={1.2}>1.2×</option>
          </select>
        </div>
      </div>

      {/* 1. IDIOMS */}
      {tab === 'idioms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topic.idioms.map((item, idx) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold" style={{ color: theme.primary }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="text-xl font-bold text-[#1F2937]">{item.idiom}</h2>
                  <p className="font-mono text-[11px] text-slate-400">{item.ipa}</p>
                </div>
                <button
                  type="button"
                  onClick={() => playAudio(item.id, item.idiom)}
                  className="p-2 rounded-lg border border-slate-200 hover:border-slate-400 cursor-pointer shrink-0"
                  style={playingId === item.id ? { backgroundColor: theme.primary, color: '#fff', borderColor: 'transparent' } : undefined}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{item.meaningEn}</p>
              <p className="text-base font-semibold" style={{ color: theme.primaryDark }} dir="rtl">
                {item.meaningAr}
              </p>
              <div className="rounded-lg p-3 flex items-center justify-between gap-2 text-sm" style={{ backgroundColor: theme.tint }}>
                <span className="italic text-[#1F2937]">“{item.exampleEn}”</span>
                <button type="button" onClick={() => playAudio(`${item.id}-ex`, item.exampleEn)} className="p-1 text-slate-600 cursor-pointer shrink-0">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. CONVERSATION */}
      {tab === 'conversation' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: theme.tint }}>
            <div>
              <h2 className="text-lg font-bold text-[#1F2937]">{isAr ? cur.conversation.titleAr : cur.conversation.title}</h2>
              <p className="text-xs text-slate-600">{isAr ? cur.conversation.settingAr : cur.conversation.setting}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setHideScript((h) => !h)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md cursor-pointer"
              >
                {hideScript ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {hideScript ? (isAr ? 'إظهار النص' : 'Show Script') : isAr ? 'استماع فقط' : 'Hide Script'}
              </button>
              <button
                type="button"
                onClick={playDialogue}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
                style={{ backgroundColor: theme.primary }}
              >
                {activeConvoLine ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {activeConvoLine ? (isAr ? 'إيقاف' : 'Stop') : isAr ? 'تشغيل الكل' : 'Play Dialogue'}
              </button>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {cur.conversation.lines.map((line) => {
              const active = activeConvoLine === line.id || playingId === line.id;
              return (
                <div
                  key={line.id}
                  onClick={() => playAudio(line.id, line.text, line.voice === 'Fenrir' ? 'Charon' : line.voice)}
                  className="p-4 flex items-start gap-4 cursor-pointer transition-colors"
                  style={{ backgroundColor: active ? theme.tint : '#fff' }}
                >
                  <span className="text-xs font-bold uppercase w-16 shrink-0 pt-0.5" style={{ color: theme.primary }}>
                    {line.speaker}
                  </span>
                  <div className="flex-1 space-y-1">
                    <p className={`text-sm text-[#1F2937] leading-relaxed ${hideScript ? 'blur-sm select-none' : ''}`}>{line.text}</p>
                    {!hideScript && <p className="text-xs text-slate-600" dir="rtl">{line.ar}</p>}
                  </div>
                  <Volume2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. LISTENING */}
      {tab === 'listening' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#1F2937]">
              {isAr ? 'استمع وأكمل الفراغات' : 'Listening Dictation & Fill-in-the-Blanks'}
            </h2>
            <button
              type="button"
              onClick={playDialogue}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
              style={{ backgroundColor: theme.primary }}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {isAr ? 'استمع للمحادثة' : 'Play Audio'}
            </button>
          </div>
          {cur.listeningBlanks.map((lb, idx) => {
            const ok = (listenAns[lb.id] || '').trim().toLowerCase() === lb.answer.toLowerCase();
            return (
              <div key={lb.id} className="space-y-1 text-sm border-t border-slate-100 pt-3 first:border-t-0 first:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{idx + 1}.</span>
                  <span>{lb.before}</span>
                  <input
                    type="text"
                    value={listenAns[lb.id] || ''}
                    onChange={(e) => {
                      setListenChecked(false);
                      setListenAns((p) => ({ ...p, [lb.id]: e.target.value }));
                    }}
                    placeholder={lb.hintAr}
                    className="px-2.5 py-1 text-xs border border-slate-300 rounded-md w-52 bg-slate-50"
                  />
                  <span>{lb.after}</span>
                </div>
                {listenChecked && (
                  <p className={`text-xs ps-5 font-medium ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {ok ? 'Correct!' : `Answer: ${lb.answer}`}
                  </p>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => setListenChecked(true)}
            className="px-4 py-2 text-xs font-semibold text-white rounded-md cursor-pointer"
            style={{ backgroundColor: theme.primary }}
          >
            {isAr ? 'تحقّق من الإجابات' : 'Check Answers'}
          </button>
        </div>
      )}

      {/* 4. GRAMMAR & USAGE */}
      {tab === 'grammar' && (
        <div className="max-w-4xl space-y-4">
          <div className="rounded-xl p-6 border space-y-4" style={{ backgroundColor: theme.tint, borderColor: theme.border }}>
            <h2 className="text-xl font-bold text-[#1F2937]">{isAr ? cur.grammarFocus.titleAr : cur.grammarFocus.title}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{isAr ? cur.grammarFocus.ruleAr : cur.grammarFocus.rule}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {cur.grammarFocus.comparisons.map((c, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-1.5">
                  <p className="text-rose-700 line-through">✕ {c.incorrect}</p>
                  <p className="text-emerald-800 font-semibold">✓ {c.correct}</p>
                  <p className="text-slate-600">{isAr ? c.noteAr : c.noteEn}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-bold text-[#1F2937]">{isAr ? 'صحّح الخطأ' : 'Error Correction Practice'}</h3>
            {cur.grammarFocus.fixes.map((fix) => (
              <div key={fix.id} className="border-t border-slate-100 pt-3 first:border-t-0 first:pt-0 space-y-2 text-sm">
                <p className="text-[#1F2937]">{fix.wrong}</p>
                <div className="flex flex-wrap gap-2">
                  {fix.options.map((opt, idx) => {
                    const picked = fixPick[fix.id];
                    let cls = 'bg-slate-50 border-slate-200 text-[#1F2937]';
                    if (picked !== undefined) {
                      if (idx === fix.correctIndex) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (picked === idx) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFixPick((p) => ({ ...p, [fix.id]: idx }))}
                        className={`px-3 py-1.5 text-xs border rounded-md cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {fixPick[fix.id] !== undefined && (
                  <p className="text-xs text-slate-600" dir="rtl">{fix.explanationAr}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. READING */}
      {tab === 'reading' && (
        <div className="max-w-4xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#1F2937]">{isAr ? cur.reading.titleAr : cur.reading.title}</h2>
            <button
              type="button"
              onClick={() => playAudio(`rd-${chapter.id}`, cur.reading.paragraphs.join(' '))}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
              style={{ backgroundColor: theme.primary }}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {isAr ? 'استمع للنص' : 'Read Aloud'}
            </button>
          </div>
          <div className="space-y-3 text-sm text-[#1F2937] leading-relaxed">
            {cur.reading.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="p-3.5 rounded-lg text-xs text-slate-700" style={{ backgroundColor: theme.tint }} dir="rtl">
            <strong>الملخّص: </strong>{cur.reading.summaryAr}
          </div>
          <div className="border-t border-slate-200 pt-4 space-y-3">
            {cur.reading.questions.map((q) => (
              <div key={q.id} className="space-y-1.5 text-xs">
                <p className="font-semibold text-sm text-[#1F2937]">{q.prompt}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, idx) => {
                    const picked = readPick[q.id];
                    let cls = 'bg-slate-50 border-slate-200 text-[#1F2937]';
                    if (picked !== undefined) {
                      if (idx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (picked === idx) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setReadPick((p) => ({ ...p, [q.id]: idx }))}
                        className={`px-3 py-1.5 border rounded-md cursor-pointer ${cls}`}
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
      )}

      {/* 6. FLASHCARDS */}
      {tab === 'flashcards' && (
        <div className="max-w-xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 tabular-nums">
            <span>Card {cardIndex + 1} / {topic.idioms.length}</span>
            <span>Box {vocabMastery[`${topic.id}_${currentCard.idiom}`.replace(/[^a-zA-Z0-9_-]/g, '_')]?.box ?? 0} / 5</span>
          </div>
          <div onClick={() => setFlipped((f) => !f)} className="perspective-1000 h-72 cursor-pointer">
            <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
              <div className="absolute inset-0 backface-hidden rounded-2xl p-8 flex flex-col items-center justify-center text-center text-white shadow-lg" style={{ backgroundColor: theme.primary }}>
                <p className="text-xs uppercase tracking-widest opacity-80 mb-3">{isAr ? 'اضغط لإظهار المعنى' : 'Tap to flip'}</p>
                <h2 className="text-3xl font-bold">{currentCard.idiom}</h2>
                <p className="font-mono text-xs opacity-75 mt-2">{currentCard.ipa}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playAudio(currentCard.id, currentCard.idiom);
                  }}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white rounded-md cursor-pointer"
                  style={{ color: theme.primary }}
                >
                  <Volume2 className="w-4 h-4" />
                  {isAr ? 'استمع' : 'Pronounce'}
                </button>
              </div>
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white border-2 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg" style={{ borderColor: theme.primary }}>
                <p className="text-xl font-bold" style={{ color: theme.primary }} dir="rtl">{currentCard.meaningAr}</p>
                <p className="text-sm text-slate-700 mt-3">{currentCard.meaningEn}</p>
                <p className="text-xs italic text-slate-500 mt-3">“{currentCard.exampleEn}”</p>
                <RotateCw className="w-4 h-4 text-slate-400 mt-4" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <button type="button" onClick={() => handleRate(1)} className="py-2.5 text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 rounded-lg cursor-pointer">
              {isAr ? 'أحتاج مراجعة' : 'Still Learning'}
            </button>
            <button type="button" onClick={() => handleRate(2)} className="py-2.5 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-lg cursor-pointer">
              {isAr ? 'قريب' : 'Almost'}
            </button>
            <button type="button" onClick={() => handleRate(3)} className="py-2.5 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg cursor-pointer">
              {isAr ? 'أتقنته' : 'Mastered'}
            </button>
          </div>
        </div>
      )}

      {/* 7. SPEAKING */}
      {tab === 'speaking' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <select
            value={selectedSpeakIdx}
            onChange={(e) => {
              setSelectedSpeakIdx(Number(e.target.value));
              setSpeakResult(null);
              setSpeakError('');
            }}
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
          >
            {topic.idioms.map((item, idx) => (
              <option key={item.id} value={idx}>{item.idiom} — {item.exampleEn}</option>
            ))}
          </select>
          <div className="rounded-xl p-6 space-y-3 border" style={{ backgroundColor: theme.tint, borderColor: theme.border }}>
            <p className="text-xs font-bold" style={{ color: theme.primary }}>{speakTarget.idiom}</p>
            <p className="text-xl font-semibold text-[#1F2937]">“{speakTarget.exampleEn}”</p>
            <p className="text-xs text-slate-600" dir="rtl">{speakTarget.meaningAr}</p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => playAudio(`sp-${speakTarget.id}`, speakTarget.exampleEn)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-md cursor-pointer"
                style={{ backgroundColor: theme.primary }}
              >
                <Volume2 className="w-4 h-4" />
                {isAr ? 'استمع أولاً' : 'Listen First'}
              </button>
              {!recording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={speakingBusy}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-md cursor-pointer"
                >
                  <Mic className="w-4 h-4" style={{ color: theme.primary }} />
                  {isAr ? 'سجّل صوتك' : 'Record & Check'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    recorderRef.current?.stop();
                    setRecording(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-md cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  {isAr ? 'إيقاف والتقييم' : 'Stop & Grade'}
                </button>
              )}
            </div>
          </div>
          {speakingBusy && <p className="text-xs text-slate-500">{isAr ? 'جارٍ تقييم النطق...' : 'Analyzing pronunciation...'}</p>}
          {speakError && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{speakError}</div>}
          {speakResult && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex justify-between font-bold">
                <span>{speakResult.clarityLabel}</span>
                <span className="font-mono tabular-nums" style={{ color: theme.primary }}>{speakResult.score}/100</span>
              </div>
              <p className="text-xs text-slate-600">Heard: “{speakResult.transcript}”</p>
              <p className="text-sm text-[#1F2937]">{speakResult.feedbackEn}</p>
              <p className="text-sm font-medium" style={{ color: theme.primaryDark }} dir="rtl">{speakResult.feedbackAr}</p>
            </div>
          )}
        </div>
      )}

      {/* 8. WRITING */}
      {tab === 'writing' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <PenLine className="w-5 h-5 shrink-0 mt-0.5" style={{ color: theme.primary }} />
            <div>
              <h2 className="text-lg font-bold text-[#1F2937]">{isAr ? 'استخدم التعبير في جملة' : 'Guided Sentence Writing'}</h2>
              <p className="text-xs text-slate-600">{isAr ? cur.writing.promptAr : cur.writing.prompt}</p>
            </div>
          </div>
          <select
            value={writeIdiomIdx}
            onChange={(e) => {
              setWriteIdiomIdx(Number(e.target.value));
              setWriteFeedback(null);
            }}
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
          >
            {topic.idioms.map((item, idx) => (
              <option key={item.id} value={idx}>{item.idiom} — {item.meaningEn}</option>
            ))}
          </select>
          <textarea
            rows={3}
            value={writeText}
            onChange={(e) => setWriteText(e.target.value)}
            placeholder={`Write a sentence using "${writeTarget.idiom}"...`}
            className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
          />
          <button
            type="button"
            onClick={checkWriting}
            disabled={writeBusy || writeText.trim().length < 5}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white rounded-lg cursor-pointer disabled:opacity-45"
            style={{ backgroundColor: theme.primary }}
          >
            <Sparkles className="w-4 h-4" />
            {writeBusy ? (isAr ? 'جارٍ التصحيح...' : 'Checking...') : isAr ? 'صحّح جملتي' : 'Evaluate Sentence'}
          </button>
          {writeError && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{writeError}</div>}
          {writeFeedback && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex justify-between font-bold text-sm">
                <span style={{ color: theme.primary }}>{isAr ? 'الصياغة المحسّنة' : 'Polished Sentence'}</span>
                <span className="font-mono tabular-nums">{writeFeedback.score}/100</span>
              </div>
              <p className="text-base font-medium text-[#1F2937]">{writeFeedback.correctedText}</p>
              <p className="text-xs text-slate-700">{writeFeedback.summaryEn}</p>
              <p className="text-sm font-medium" style={{ color: theme.primaryDark }} dir="rtl">{writeFeedback.summaryAr}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
