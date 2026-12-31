export type Lang = 'en' | 'ar';

export type AppView =
  | 'home'
  | 'library'
  | 'journey'
  | 'everyday'
  | 'audio-player'
  | 'audio-registry'
  | 'chapters'
  | 'idioms'
  | 'topic'
  | 'pdf'
  | 'quizzes'
  | 'exam'
  | 'qr'
  | 'dashboard'
  | 'admin';

export type LessonSectionId =
  | 'overview'
  | 'conversation'
  | 'listening'
  | 'speaking'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'writing'
  | 'quiz';

export type IdiomRegion =
  | 'general'
  | 'american'
  | 'british'
  | 'australian'
  | 'literary'
  | 'modern'
  | 'classic';

export interface IdiomEntry {
  id: string;
  idiom: string;
  ipa: string;
  meaningEn: string;
  exampleEn: string;
  meaningAr: string;
  exampleAr?: string;
  region?: IdiomRegion;
  topicId: string;
  chapterId: string;
  bookPage: number;
  pdfPage: number;
}

export interface IdiomTopic {
  id: string;
  chapterId: string;
  title: string;
  titleAr: string;
  summary: string;
  summaryAr: string;
  bookPage: number;
  pdfPage: number;
  qrSlug: string;
  regionTag?: IdiomRegion;
  idioms: IdiomEntry[];
}

export interface IdiomChapter {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  bookPageRange: string;
  pdfPageRange: string;
  pdfStartPage: number;
  quizId: string;
  qrSlug: string;
}

export interface IdiomQuizQuestion {
  id: string;
  number: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  targetIdiom: string;
  explanationEn: string;
  explanationAr: string;
}

export interface IdiomQuiz {
  id: string;
  code: string;
  title: string;
  titleAr: string;
  chapterId: string;
  pdfPage: number;
  qrSlug: string;
  instruction: string;
  instructionAr: string;
  questions: IdiomQuizQuestion[];
}

export interface FinalExamModel {
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  totalMarks: number;
  pdfStartPage: number;
  qrSlug: string;
  partA: Array<{
    num: number;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanationAr: string;
  }>;
  partB: {
    wordBank: string[];
    items: Array<{
      num: number;
      prompt: string;
      answer: string;
      explanationAr: string;
    }>;
  };
  partC: {
    definitions: Array<{ key: string; text: string; textAr: string }>;
    items: Array<{
      num: number;
      idiom: string;
      answerKey: string;
    }>;
  };
  partD: Array<{
    num: number;
    statement: string;
    answer: boolean;
    explanationAr: string;
  }>;
  partE: Array<{
    num: number;
    wrongExpression: string;
    clue: string;
    wrongWord: string;
    correctWord: string;
    fullCorrect: string;
    meaningAr: string;
  }>;
  partF: Array<{
    num: number;
    originalSentence: string;
    requiredIdiom: string;
    modelAnswer: string;
    acceptedSubstrings: string[];
    meaningAr: string;
  }>;
}

export interface KanariSeriesBook {
  id: string;
  title: string;
  subtitle: string;
  subtitleAr: string;
  available: boolean;
  isCurrent?: boolean;
}

/* ---------- Shared Firebase Persistence Types (compatible with deployed firestore.rules) ---------- */

export interface Book {
  id: string;
  code: string;
  title: string;
  titleAr: string;
  level: string;
  cefr: 'A1' | 'A2' | 'B1';
  subtitle: string;
  description: string;
  coverImage: string;
  order: number;
  totalUnits: number;
  published: boolean;
}

export interface QrLink {
  slug: string;
  bookId: string;
  unitId: string;
  section: LessonSectionId;
  label: string;
  labelAr: string;
  pageNumber: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  preferredLang: Lang;
  currentLevel: 'A1' | 'A2' | 'B1';
  streakDays: number;
  totalMinutes: number;
  email?: string;
  subscriptionPlan?: 'free' | 'student' | 'institute';
  subscriptionStatus?: 'active' | 'paused' | 'expired';
}

export interface UnitProgress {
  unitId: string;
  bookId: string;
  completedSections: LessonSectionId[];
  completed: boolean;
  bestQuizScore: number;
  lastSection: LessonSectionId;
  timeSpentMinutes: number;
  updatedAt: string;
}

export interface QuizResult {
  id: string;
  unitId: string;
  bookId: string;
  quizType: 'unit' | 'listening' | 'vocabulary' | 'grammar' | 'placement';
  score: number;
  total: number;
  percentage: number;
  createdAt: string;
}

export interface VocabMastery {
  unitId: string;
  word: string;
  box: number;
  reviews: number;
  nextReviewDays: number;
  updatedAt: string;
}

export interface SpeakingLog {
  id: string;
  unitId: string;
  targetSentence: string;
  transcript: string;
  score: number;
  feedback: string;
  createdAt: string;
}

export interface StudentRecord {
  uid: string;
  displayName: string;
  email: string;
  currentLevel: 'A1' | 'A2' | 'B1';
  streakDays: number;
  totalMinutes: number;
  subscriptionPlan: 'free' | 'student' | 'institute';
  subscriptionStatus: 'active' | 'paused' | 'expired';
}

/* ---------- Standalone English Journey Series Books (1A, 1B, 2A, 2B) ---------- */

export type JourneyBookId = '1a' | '1b' | '2a' | '2b';

export interface JourneyVocabItem {
  word: string;
  pos: string;
  ipa: string;
  meaningAr: string;
  example: string;
}

export interface JourneyDialogLine {
  speaker: string;
  text: string;
  ar: string;
  gender: 'F' | 'M';
}

export interface JourneyQuizItem {
  q: string;
  options: string[];
  answer: number;
  explainAr: string;
}

export interface JourneyGrammarPoint {
  title: string;
  rule: string;
  ruleAr: string;
  examples: string[];
  wrong: string;
  right: string;
}

export interface JourneyUnit {
  number: number;
  id: string;
  qrSlug: string;
  title: string;
  titleAr: string;
  theme: string;
  snapshotTint: string;
  objectives: string[];
  warmUp: string;
  warmUpAr: string;
  vocabulary: JourneyVocabItem[];
  conversationTitle: string;
  conversation: JourneyDialogLine[];
  listeningTask: {
    question: string;
    options: string[];
    answer: number;
  };
  pronunciation: {
    focus: string;
    tip: string;
    drills: string[];
  };
  grammar: JourneyGrammarPoint;
  reading: {
    title: string;
    passage: string;
    questions: Array<{ q: string; a: string }>;
  };
  writing: {
    prompt: string;
    starter: string;
    minWords: number;
  };
  speakingPairWork: string;
  everydayEnglish: Array<{ phrase: string; ar: string }>;
  reviewQuiz: JourneyQuizItem[];
}

export interface JourneyBook {
  id: JourneyBookId;
  code: string;
  title: string;
  titleAr: string;
  levelLabel: string;
  levelLabelAr: string;
  cefr: 'A1' | 'A1+' | 'A2' | 'A2+';
  tagline: string;
  taglineAr: string;
  description: string;
  descriptionAr: string;
  coverImage: string;
  pdfFilename: string;
  accentPrimary: string;
  accentDark: string;
  accentSoft: string;
  placementCheck: JourneyQuizItem[];
  finalProject: {
    title: string;
    titleAr: string;
    steps: string[];
    rubric: string[];
  };
  units: JourneyUnit[];
}
