import { JOURNEY_1A } from './journey1A';
import type { JourneyUnit } from '../types';

export type AudioActivityType =
  | 'CONVERSATION'
  | 'PRONUNCIATION'
  | 'LISTENING'
  | 'VOCABULARY'
  | 'GRAMMAR'
  | 'READING';

export type AudioPublicationStatus =
  | 'pending_mp3'
  | 'published_mp3';

export interface AudioScriptLine {
  id: string;
  speaker: string;
  gender: 'F' | 'M';
  voice: 'Zephyr' | 'Puck';
  text: string;
  ar?: string;
}

export interface AudioQrAsset {
  qrId: string;
  slug: string;
  unitNumber: number;
  unitTitle: string;
  unitTitleAr: string;
  lessonNumber: number;
  exerciseType: AudioActivityType;
  trackCode: string;
  label: string;
  labelAr: string;
  fileName: string;
  directoryPath: string;
  audioUrl: string;
  language: 'en-US';
  speakers: string;
  durationSec: number;
  status: AudioPublicationStatus;
  instructions: string;
  instructionsAr: string;
  scriptLines: AudioScriptLine[];
  comprehension?: {
    question: string;
    options: string[];
    answer: number;
  };
}

export interface AudioAssetOverride {
  audioUrl: string;
  status: AudioPublicationStatus;
  verifiedAndroid?: boolean;
  verifiedIos?: boolean;
  verifiedPrint?: boolean;
  notes?: string;
  updatedAt: string;
}

const OVERRIDES_KEY = 'ej1a_audio_qr_overrides_v1';

const TYPE_META: Record<
  AudioActivityType,
  { short: string; trackIndex: string; label: string; labelAr: string }
> = {
  CONVERSATION: { short: 'conv', trackIndex: '01', label: 'Conversation', labelAr: 'المحادثة' },
  PRONUNCIATION: { short: 'pron', trackIndex: '02', label: 'Pronunciation', labelAr: 'النطق' },
  LISTENING: { short: 'lis', trackIndex: '03', label: 'Listening', labelAr: 'الاستماع' },
  VOCABULARY: { short: 'voc', trackIndex: '04', label: 'Vocabulary', labelAr: 'المفردات' },
  GRAMMAR: { short: 'gram', trackIndex: '05', label: 'Grammar Focus', labelAr: 'القواعد' },
  READING: { short: 'read', trackIndex: '06', label: 'Reading Passage', labelAr: 'القراءة' },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function estimateDurationSec(lines: AudioScriptLine[]): number {
  const words = lines.reduce((sum, l) => sum + l.text.trim().split(/\s+/).filter(Boolean).length, 0);
  // Natural beginner American English ~ 115 words/min (~1.9 words/sec) + pauses
  return Math.max(12, Math.round(words / 1.85 + lines.length * 1.2));
}

function formatSpeakers(lines: AudioScriptLine[]): string {
  const seen = new Map<string, string>();
  lines.forEach((l) => {
    if (!seen.has(l.speaker)) {
      seen.set(l.speaker, l.gender === 'F' ? 'Female US' : 'Male US');
    }
  });
  return Array.from(seen.entries())
    .map(([name, role]) => `${name} (${role})`)
    .join(', ');
}

function buildUnitAudioAssets(unit: JourneyUnit): AudioQrAsset[] {
  const uPad = pad2(unit.number);
  const assets: AudioQrAsset[] = [];

  const pushAsset = (
    type: AudioActivityType,
    lessonNumber: number,
    instructions: string,
    instructionsAr: string,
    scriptLines: AudioScriptLine[],
    comprehension?: AudioQrAsset['comprehension']
  ) => {
    const meta = TYPE_META[type];
    const fileName = `UNIT_${uPad}_${type}_01.mp3`;
    const slug = `ej1a-u${uPad}-${meta.short}-01`;
    assets.push({
      qrId: `QR-1A-U${uPad}-${meta.short.toUpperCase()}-01`,
      slug,
      unitNumber: unit.number,
      unitTitle: unit.title,
      unitTitleAr: unit.titleAr,
      lessonNumber,
      exerciseType: type,
      trackCode: `Track ${uPad}.${meta.trackIndex}`,
      label: `${meta.label} — Unit ${unit.number}`,
      labelAr: `${meta.labelAr} — الوحدة ${unit.number}`,
      fileName,
      directoryPath: `AUDIO/UNIT_${uPad}/${type}/${fileName}`,
      audioUrl: '',
      language: 'en-US',
      speakers: formatSpeakers(scriptLines),
      durationSec: estimateDurationSec(scriptLines),
      status: 'pending_mp3',
      instructions,
      instructionsAr,
      scriptLines,
      comprehension,
    });
  };

  // 1. CONVERSATION (distinct speaker voices: F = Zephyr, M = Puck)
  pushAsset(
    'CONVERSATION',
    1,
    `Listen to "${unit.conversationTitle}". Play Version A (normal speed) first, then Version B (slow beginner speed) and repeat each line.`,
    `استمع إلى محادثة "${unit.conversationTitle}". شغّل السرعة الطبيعية أولاً ثم البطيئة وكرّر كل جملة.`,
    unit.conversation.map((line, idx) => ({
      id: `u${uPad}-conv-${idx}`,
      speaker: line.speaker,
      gender: line.gender,
      voice: line.gender === 'F' ? 'Zephyr' : 'Puck',
      text: line.text,
      ar: line.ar,
    }))
  );

  // 2. PRONUNCIATION (4-step method: original -> sound breakdown -> slow repeat -> natural speed)
  const pronLines: AudioScriptLine[] = [
    {
      id: `u${uPad}-pron-intro`,
      speaker: 'Coach Jennifer',
      gender: 'F',
      voice: 'Zephyr',
      text: `Unit ${unit.number} Pronunciation Focus: ${unit.pronunciation.focus}. ${unit.pronunciation.tip}`,
      ar: `تركيز النطق للوحدة ${unit.number}: ${unit.pronunciation.focus}.`,
    },
    ...unit.pronunciation.drills.flatMap((drill, i) => [
      {
        id: `u${uPad}-pron-d${i}-slow`,
        speaker: 'Coach Jennifer',
        gender: 'F' as const,
        voice: 'Zephyr' as const,
        text: `Step ${i + 1}, slowly: ${drill}`,
        ar: 'استمع ببطء وركّز على نطق الأصوات.',
      },
      {
        id: `u${uPad}-pron-d${i}-nat`,
        speaker: 'David',
        gender: 'M' as const,
        voice: 'Puck' as const,
        text: `Now at natural speed: ${drill}`,
        ar: 'الآن بالسرعة الطبيعية — كرّر بصوت عالٍ.',
      },
    ]),
  ];
  pushAsset(
    'PRONUNCIATION',
    2,
    'Listen carefully to each sentence slowly, notice the stressed words and linked sounds, then repeat at natural speed.',
    'استمع لكل جملة ببطء مع الانتباه للنبر والربط بين الأصوات، ثم كرّرها بالسرعة الطبيعية.',
    pronLines
  );

  // 3. LISTENING (dialogue + listening comprehension check)
  pushAsset(
    'LISTENING',
    3,
    'Hide the script first! Listen carefully and answer the listening comprehension question below.',
    'أخفِ النص أولاً! استمع جيداً ثم أجب عن سؤال الفهم بالأسفل.',
    unit.conversation.map((line, idx) => ({
      id: `u${uPad}-lis-${idx}`,
      speaker: line.speaker,
      gender: line.gender,
      voice: line.gender === 'F' ? 'Zephyr' : 'Puck',
      text: line.text,
      ar: line.ar,
    })),
    unit.listeningTask
  );

  // 4. VOCABULARY (word + part of speech + example sentence)
  pushAsset(
    'VOCABULARY',
    4,
    'Listen to each key word and its example sentence. Pause and repeat aloud to build natural fluency.',
    'استمع إلى كل كلمة مع مثالها. أوقف الصوت وكرّر بصوت عالٍ لترسيخ النطق.',
    unit.vocabulary.map((v, idx) => ({
      id: `u${uPad}-voc-${idx}`,
      speaker: idx % 2 === 0 ? 'Jennifer' : 'Steven',
      gender: idx % 2 === 0 ? 'F' : 'M',
      voice: idx % 2 === 0 ? 'Zephyr' : 'Puck',
      text: `${v.word}. ${v.example}`,
      ar: `${v.word} (${v.pos}) — ${v.meaningAr}`,
    }))
  );

  // 5. GRAMMAR (rule explanation + natural examples + correction)
  const gramLines: AudioScriptLine[] = [
    {
      id: `u${uPad}-gram-rule`,
      speaker: 'David',
      gender: 'M',
      voice: 'Puck',
      text: `Unit ${unit.number} Grammar Focus: ${unit.grammar.title}. ${unit.grammar.rule}`,
      ar: unit.grammar.ruleAr,
    },
    ...unit.grammar.examples.map((ex, idx) => ({
      id: `u${uPad}-gram-ex-${idx}`,
      speaker: 'Jennifer',
      gender: 'F' as const,
      voice: 'Zephyr' as const,
      text: `Example ${idx + 1}: ${ex}`,
      ar: 'مثال عملي للاستخدام الصحيح.',
    })),
    {
      id: `u${uPad}-gram-fix`,
      speaker: 'David',
      gender: 'M',
      voice: 'Puck',
      text: `Remember! Avoid saying: ${unit.grammar.wrong}. Say: ${unit.grammar.right}.`,
      ar: `انتبه للخطأ الشائع: تجنّب (${unit.grammar.wrong}) وقل (${unit.grammar.right}).`,
    },
  ];
  pushAsset(
    'GRAMMAR',
    5,
    'Listen to the short grammar explanation and repeat each correct model sentence.',
    'استمع لشرح القاعدة المختصر وكرّر كل جملة نموذجية صحيحة.',
    gramLines
  );

  // 6. READING (narrated passage)
  pushAsset(
    'READING',
    6,
    `Follow along while listening to "${unit.reading.title}". Pause and read aloud to improve rhythm.`,
    `تابع النص أثناء الاستماع إلى "${unit.reading.title}"، ثم اقرأه بصوت عالٍ.`,
    [
      {
        id: `u${uPad}-read-title`,
        speaker: 'Jennifer',
        gender: 'F',
        voice: 'Zephyr',
        text: `${unit.reading.title}.`,
        ar: 'عنوان نص القراءة.',
      },
      {
        id: `u${uPad}-read-body`,
        speaker: 'Jennifer',
        gender: 'F',
        voice: 'Zephyr',
        text: unit.reading.passage,
        ar: 'النص الكامل للوحدة.',
      },
    ]
  );

  return assets;
}

export const JOURNEY_1A_AUDIO_REGISTRY: AudioQrAsset[] = JOURNEY_1A.units.flatMap((unit) =>
  buildUnitAudioAssets(unit)
);

export function loadAudioOverrides(): Record<string, AudioAssetOverride> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AudioAssetOverride>) : {};
  } catch {
    return {};
  }
}

export function saveAudioOverride(slug: string, override: AudioAssetOverride): void {
  if (typeof window === 'undefined') return;
  try {
    const all = loadAudioOverrides();
    all[slug] = override;
    window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function getEffectiveAudioAsset(slug: string): (AudioQrAsset & { override?: AudioAssetOverride }) | null {
  const base = JOURNEY_1A_AUDIO_REGISTRY.find((a) => a.slug === slug);
  if (!base) return null;
  const override = loadAudioOverrides()[slug];
  if (!override) return base;
  return {
    ...base,
    audioUrl: override.audioUrl || base.audioUrl,
    status: override.audioUrl ? 'published_mp3' : override.status,
    override,
  };
}

export function getUnitAudioAsset(unitNumber: number, type: AudioActivityType): AudioQrAsset {
  const found = JOURNEY_1A_AUDIO_REGISTRY.find(
    (a) => a.unitNumber === unitNumber && a.exerciseType === type
  );
  if (found) return found;
  return JOURNEY_1A_AUDIO_REGISTRY[0];
}

export function formatDurationMmSs(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function buildAudioRegistryCsv(): string {
  const overrides = loadAudioOverrides();
  const header = [
    'QR_ID',
    'Unit',
    'Lesson',
    'Exercise_Type',
    'Track_Code',
    'Audio_File_Name',
    'Directory_Path',
    'Permanent_QR_Slug',
    'Hosted_MP3_URL',
    'Language',
    'Speakers',
    'Est_Duration',
    'Publication_Status',
  ];
  const rows = JOURNEY_1A_AUDIO_REGISTRY.map((a) => {
    const ov = overrides[a.slug];
    const mp3 = ov?.audioUrl || a.audioUrl || 'PENDING_UPLOAD';
    const status = ov?.audioUrl ? 'published_mp3' : a.status;
    return [
      a.qrId,
      String(a.unitNumber),
      String(a.lessonNumber),
      a.exerciseType,
      a.trackCode,
      a.fileName,
      a.directoryPath,
      `/q/${a.slug}`,
      mp3,
      a.language,
      a.speakers,
      formatDurationMmSs(a.durationSec),
      status,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
