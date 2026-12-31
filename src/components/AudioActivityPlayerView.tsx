import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react';
import type { Lang } from '../types';
import {
  JOURNEY_1A_AUDIO_REGISTRY,
  formatDurationMmSs,
  getEffectiveAudioAsset,
} from '../data/journey1AAudioRegistry';
import {
  playConversationSequence,
  speakLine,
  stopAllAudio,
  type AudioEngineMode,
} from '../lib/audio';
import { InterchangeTopRibbon } from './InterchangeUI';
import { ScanToListenQr } from './QrCodeBadge';

interface AudioActivityPlayerViewProps {
  slug: string;
  lang: Lang;
  onOpenUnitInBook: (unitNumber: number) => void;
  onSelectSlug: (slug: string) => void;
  onOpenRegistry: () => void;
}

export default function AudioActivityPlayerView({
  slug,
  lang,
  onOpenUnitInBook,
  onSelectSlug,
  onOpenRegistry,
}: AudioActivityPlayerViewProps) {
  const isAr = lang === 'ar';
  const asset = useMemo(() => getEffectiveAudioAsset(slug), [slug]);
  const currentIdx = useMemo(
    () => JOURNEY_1A_AUDIO_REGISTRY.findIndex((a) => a.slug === slug),
    [slug]
  );
  const prevAsset = currentIdx > 0 ? JOURNEY_1A_AUDIO_REGISTRY[currentIdx - 1] : null;
  const nextAsset =
    currentIdx >= 0 && currentIdx < JOURNEY_1A_AUDIO_REGISTRY.length - 1
      ? JOURNEY_1A_AUDIO_REGISTRY[currentIdx + 1]
      : null;

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [engine, setEngine] = useState<AudioEngineMode>('studio');
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [showScript, setShowScript] = useState(true);
  const [showAr, setShowAr] = useState(true);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const mp3Ref = useRef<HTMLAudioElement | null>(null);
  const hasHostedMp3 = Boolean(asset?.audioUrl);

  useEffect(() => {
    stopAllAudio();
    if (mp3Ref.current) {
      mp3Ref.current.pause();
      mp3Ref.current.currentTime = 0;
    }
    setIsPlaying(false);
    setActiveLineId(null);
    setProgress(0);
    setQuizAnswer(null);
    return () => {
      stopAllAudio();
    };
  }, [slug]);

  useEffect(() => {
    if (mp3Ref.current) {
      mp3Ref.current.playbackRate = speed;
      mp3Ref.current.volume = muted ? 0 : volume;
    }
  }, [speed, volume, muted]);

  if (!asset) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-[#0B1E42] mx-auto" />
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          {isAr ? 'لم يتم العثور على التسجيل الصوتي' : 'Audio Track Not Found'}
        </h1>
        <p className="text-sm text-[#475569]">
          {isAr ? 'تحقق من رمز QR أو افتح سجل جميع الصوتيات.' : 'Please verify the QR code or browse the Audio Registry.'}
        </p>
        <button
          type="button"
          onClick={onOpenRegistry}
          className="px-5 py-2.5 rounded-lg bg-[#0B1E42] text-white text-sm font-bold cursor-pointer"
        >
          {isAr ? 'فتح قاعدة الصوتيات' : 'Open QR Audio Registry'}
        </button>
      </div>
    );
  }

  const handleStop = () => {
    stopAllAudio();
    if (mp3Ref.current) mp3Ref.current.pause();
    setIsPlaying(false);
    setActiveLineId(null);
  };

  const handlePlayAll = async (forcedSpeed?: number, forceRestart = false) => {
    const rate = forcedSpeed ?? speed;
    if (forcedSpeed !== undefined) setSpeed(forcedSpeed);

    if (isPlaying && forcedSpeed === undefined && !forceRestart) {
      handleStop();
      return;
    }

    stopAllAudio();
    if (hasHostedMp3 && mp3Ref.current) {
      mp3Ref.current.playbackRate = rate;
      mp3Ref.current.volume = muted ? 0 : volume;
      try {
        await mp3Ref.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    setIsPlaying(true);
    setProgress(5);
    const totalLines = asset.scriptLines.length;
    try {
      await playConversationSequence({
        lines: asset.scriptLines.map((l) => ({
          id: l.id,
          speaker: l.speaker,
          text: l.text,
          voice: l.voice,
        })),
        rate,
        engine,
        onActiveLine: (id) => {
          setActiveLineId(id);
          const idx = asset.scriptLines.findIndex((l) => l.id === id);
          if (idx >= 0) {
            setProgress(Math.round(((idx + 1) / Math.max(1, totalLines)) * 100));
          }
        },
      });
    } finally {
      setIsPlaying(false);
      setActiveLineId(null);
    }
  };

  const handleReplay = () => {
    if (mp3Ref.current) mp3Ref.current.currentTime = 0;
    setProgress(0);
    handlePlayAll(undefined, true);
  };

  const handlePlaySingleLine = async (lineId: string, text: string, voice: 'Zephyr' | 'Puck') => {
    stopAllAudio();
    if (mp3Ref.current) mp3Ref.current.pause();
    setIsPlaying(true);
    setActiveLineId(lineId);
    try {
      await speakLine({ text, voice, rate: speed, engine });
    } finally {
      setIsPlaying(false);
      setActiveLineId(null);
    }
  };

  return (
    <div className="bg-[#EAEEF5] min-h-[calc(100vh-4rem)] pb-14">
      <InterchangeTopRibbon height={14} />

      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenUnitInBook(asset.unitNumber)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#071A38] hover:border-[#1D4ED8] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isAr ? `العودة إلى الوحدة ${asset.unitNumber}` : `Back to Unit ${asset.unitNumber}`}
          </button>

          <button
            type="button"
            onClick={onOpenRegistry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold text-[#071A38] hover:border-[#1D4ED8] cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5" />
            {isAr ? 'قاعدة 72 باركود صوتي' : 'All 72 QR Tracks'}
          </button>
        </div>

        {/* Direct Mobile Audio Player Card */}
        <section className="bg-white rounded-2xl border-2 border-[#071A38] shadow-md overflow-hidden">
          <div className="bg-[#071A38] text-white px-5 py-4 flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#C89B2B]">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono font-extrabold">
                <span className="px-2 py-0.5 rounded bg-[#1D4ED8] text-white">
                  {asset.trackCode}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-[#ECD078]">
                  {asset.exerciseType}
                </span>
                <span className="text-slate-300">UNIT {asset.unitNumber}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
                {isAr ? asset.labelAr : asset.label}
              </h1>
              <p className="text-xs text-slate-300">
                {asset.unitTitle} · {asset.speakers} · ~{formatDurationMmSs(asset.durationSec)}
              </p>
            </div>

            <div className="hidden sm:block shrink-0">
              <ScanToListenQr
                slug={asset.slug}
                trackLabel={`${asset.trackCode} – ${asset.exerciseType}`}
                size={68}
              />
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Instructions */}
            <div className="rounded-xl bg-[#F1F5FB] border border-[#CBD5E1] p-3.5 text-xs leading-relaxed space-y-1">
              <p className="font-bold text-[#071A38]">
                {isAr ? 'تعليمات الاستماع:' : 'Listening Instructions:'}
              </p>
              <p className="text-[#334155]">{isAr ? asset.instructionsAr : asset.instructions}</p>
            </div>

            {/* Honest Audio Source Status Badge */}
            <div
              className={`rounded-xl border px-3.5 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                hasHostedMp3
                  ? 'bg-[#EBF6EE] border-[#B8DBC2] text-[#166534]'
                  : 'bg-[#EFF6FF] border-[#B6C8DF] text-[#0B1E42]'
              }`}
            >
              <span className="font-semibold">
                {hasHostedMp3
                  ? `Hosted MP3 Verified: ${asset.fileName}`
                  : `Interactive American Voice Active · Hosted MP3 File (${asset.fileName}) Pending Upload`}
              </span>
              <span className="font-mono text-[10px] font-bold">
                {asset.directoryPath}
              </span>
            </div>

            {/* Hidden Native Audio Tag when hosted MP3 exists */}
            {hasHostedMp3 && (
              <audio
                ref={mp3Ref}
                src={asset.audioUrl}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (el.duration > 0) setProgress(Math.round((el.currentTime / el.duration) * 100));
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  setProgress(100);
                }}
                className="hidden"
              />
            )}

            {/* Version A (Normal) & Version B (Slow Beginner) Switcher */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handlePlayAll(1)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  speed === 1
                    ? 'bg-[#0B1E42] border-[#0B1E42] text-white'
                    : 'bg-white border-[#D6C7AE] text-[#0F172A] hover:border-[#0B1E42]'
                }`}
              >
                {isAr ? 'النسخة A — سرعة طبيعية (1.0×)' : 'Version A — Normal Speed (1.0×)'}
              </button>
              <button
                type="button"
                onClick={() => handlePlayAll(0.75)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  speed === 0.75
                    ? 'bg-[#0B1E42] border-[#0B1E42] text-white'
                    : 'bg-white border-[#D6C7AE] text-[#0F172A] hover:border-[#0B1E42]'
                }`}
              >
                {isAr ? 'النسخة B — بطيئة للمبتدئين (0.75×)' : 'Version B — Slow Beginner (0.75×)'}
              </button>
            </div>

            {/* Main Large Controls */}
            <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl p-4 space-y-4">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] font-mono text-[#64748B] tabular-nums">
                  <span>{progress}%</span>
                  <span>~{formatDurationMmSs(asset.durationSec)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePlayAll()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#071A38] hover:bg-[#0F2D5E] text-[#ECD078] font-extrabold text-sm cursor-pointer shadow-sm transition-colors"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 fill-current" />
                        {isAr ? 'إيقاف' : 'Pause'}
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        {isAr ? 'تشغيل الصوت' : 'Play Audio'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="p-3 rounded-xl border border-[#D6C7AE] bg-white hover:border-[#0B1E42] text-[#0F172A] cursor-pointer"
                    title="Replay from start"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Speed + Volume + Engine */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSpeed((s) => (s === 1 ? 0.75 : s === 0.75 ? 1.2 : 1))}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D6C7AE] bg-white text-xs font-mono font-bold text-[#0F172A] cursor-pointer"
                  >
                    {speed}×
                  </button>
                  <button
                    type="button"
                    onClick={() => setEngine((e) => (e === 'studio' ? 'device' : 'studio'))}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D6C7AE] bg-white text-[11px] font-bold text-[#0B1E42] cursor-pointer"
                  >
                    {engine === 'studio' ? 'AI Voice' : 'Device'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="text-[#475569] cursor-pointer"
                      aria-label="Mute toggle"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.1}
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        setMuted(false);
                        setVolume(Number(e.target.value));
                      }}
                      className="w-20 accent-[#0B1E42] cursor-pointer"
                      aria-label="Volume"
                    />
                  </div>
                </div>
              </div>

              {/* Download Option */}
              <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-[#64748B]">{asset.qrId}</span>
                {hasHostedMp3 ? (
                  <a
                    href={asset.audioUrl}
                    download={asset.fileName}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EBF6EE] border border-[#1E7E4E] text-[#166534] font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download {asset.fileName}
                  </a>
                ) : (
                  <span className="text-[#475569] font-medium">
                    {isAr ? 'تنزيل MP3 متاح فور رفع الملف الصوتي' : 'MP3 download unlocks once file is hosted'}
                  </span>
                )}
              </div>
            </div>

            {/* Transcript with Sentence-by-Sentence Audio */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#0F172A]">
                  {isAr ? 'النص المتزامن (اضغط أي جملة لتكرارها)' : 'Synchronized Script (Tap any line to repeat)'}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowScript((s) => !s)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#D6C7AE] bg-white text-xs font-semibold cursor-pointer"
                  >
                    {showScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showScript ? (isAr ? 'إخفاء النص' : 'Hide Script') : isAr ? 'إظهار النص' : 'Show Script'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAr((a) => !a)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                      showAr ? 'bg-[#071A38] border-[#071A38] text-[#ECD078]' : 'border-[#CBD5E1] bg-white text-[#475569]'
                    }`}
                  >
                    AR
                  </button>
                </div>
              </div>

              {showScript ? (
                <div className="space-y-2">
                  {asset.scriptLines.map((line) => {
                    const active = activeLineId === line.id;
                    return (
                      <button
                        key={line.id}
                        type="button"
                        onClick={() => handlePlaySingleLine(line.id, line.text, line.voice)}
                        className={`w-full text-start rounded-xl border p-3 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#EFF6FF] border-[#1D4ED8] shadow-sm'
                            : 'bg-white border-[#CBD5E1] hover:border-[#1D4ED8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span
                            className={`text-[10.5px] font-extrabold uppercase tracking-wider ${
                              line.gender === 'M' ? 'text-[#1D4ED8]' : 'text-[#9F1239]'
                            }`}
                          >
                            {line.speaker}
                          </span>
                          <Volume2 className="w-3.5 h-3.5 text-[#64748B]" />
                        </div>
                        <p className="text-sm font-medium text-[#0F172A] leading-snug" dir="ltr">
                          {line.text}
                        </p>
                        {showAr && line.ar && (
                          <p className="text-xs text-[#64748B] mt-1 leading-snug" dir="rtl">
                            {line.ar}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D6C7AE] bg-[#F5F2EC] p-6 text-center text-xs text-[#64748B]">
                  {isAr
                    ? 'تم إخفاء النص لتدريب الاستماع أولاً. اضغط تشغيل ثم أظهر النص للتحقق.'
                    : 'Script hidden for listening-first practice. Press Play above, then reveal to check!'}
                </div>
              )}
            </div>

            {/* Embedded Listening Comprehension Check */}
            {asset.comprehension && (
              <div className="rounded-xl border border-[#B6C8DF] bg-[#EFF6FF]/70 p-4 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1E42]">
                  {isAr ? 'تحقق من فهم الاستماع:' : 'Quick Comprehension Check:'}
                </p>
                <p className="text-sm font-bold text-[#0F172A]">{asset.comprehension.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {asset.comprehension.options.map((opt, idx) => {
                    const picked = quizAnswer === idx;
                    const correct = idx === asset.comprehension!.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswer(idx)}
                        className={`text-start px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                          picked
                            ? correct
                              ? 'bg-[#EBF6EE] border-[#1E7E4E] text-[#166534]'
                              : 'bg-red-50 border-red-400 text-red-700'
                            : 'bg-white border-[#B6C8DF] text-[#0F172A] hover:border-[#0B1E42]'
                        }`}
                      >
                        {picked && correct && <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />}
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Prev / Next Track Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {prevAsset ? (
            <button
              type="button"
              onClick={() => onSelectSlug(prevAsset.slug)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#071A38] hover:border-[#1D4ED8] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {prevAsset.trackCode} · {prevAsset.exerciseType}
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onOpenUnitInBook(asset.unitNumber)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#071A38] border border-[#C89B2B]/60 text-xs font-bold text-[#ECD078] hover:bg-[#0F2D5E] cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            {isAr ? `صفحة الوحدة ${asset.unitNumber}` : `Open Unit ${asset.unitNumber} Page`}
          </button>

          {nextAsset ? (
            <button
              type="button"
              onClick={() => onSelectSlug(nextAsset.slug)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#071A38] hover:border-[#1D4ED8] cursor-pointer"
            >
              {nextAsset.trackCode} · {nextAsset.exerciseType}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
}
