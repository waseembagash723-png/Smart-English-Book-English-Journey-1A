export interface EverydaySpeakerLine {
  speaker: string;
  gender: 'F' | 'M';
  text: string;
  ar: string;
}

export interface EverydayConversation {
  title: string;
  setting: string;
  lines: EverydaySpeakerLine[];
  missingWordPrompt: string;
  missingWordAnswer: string;
  comprehensionQ: string;
  comprehensionA: string;
}

export interface EverydayWordItem {
  word: string;
  pos: string;
  ipa: string;
  defEn: string;
  ar: string;
  example: string;
  category: string;
}

export interface EverydayGrammarBlock {
  title: string;
  explanation: string;
  explanationAr: string;
  structure: string;
  positive: string;
  negative: string;
  question: string;
  shortAnswer: string;
  tableRows: Array<[string, string, string]>;
  tableHeaders: [string, string, string];
  commonMistake: string;
  correction: string;
  exercises: {
    complete: { prompt: string; answer: string };
    choose: { prompt: string; options: string[]; answer: number };
    correctMistake: { wrong: string; right: string };
    wordOrder: { scrambled: string; answer: string };
    writeOwn: string;
    partnerPractice: string;
  };
}

export interface EverydayListening {
  title: string;
  instructions: string;
  speedNote: string;
  script: EverydaySpeakerLine[];
  choose: { question: string; options: string[]; answer: number };
  complete: { prompt: string; answer: string };
  answerQ: { question: string; answer: string };
}

export interface EverydayReading {
  title: string;
  passage: string;
  trueFalse: Array<{ statement: string; answer: boolean }>;
  mcq: { question: string; options: string[]; answer: number };
  blank: { prompt: string; answer: string };
  shortQ: { question: string; answer: string };
}

export interface EverydayActivity {
  unitNumber: number;
  title: string;
  type: string;
  objective: string;
  materials: string;
  instructions: string;
  exampleDialogue: [string, string];
}

export interface EverydayUnit {
  number: number;
  id: string;
  qrSlug: string;
  title: string;
  titleAr: string;
  topic: string;
  objectives: string[];
  keyVocabPreview: string[];
  introQuestion: string;
  introQuestionAr: string;
  snapshot: {
    title: string;
    scenario: string;
    labels: string[];
    questions: string[];
    pairPrompt: string;
  };
  conversations: [EverydayConversation, EverydayConversation];
  grammar: EverydayGrammarBlock;
  pronunciation: {
    focus: string;
    explanation: string;
    commonMistake: string;
    examples: string[];
    listenDrill: string;
  };
  wordPower: {
    theme: string;
    words: EverydayWordItem[];
    matchTask: Array<{ clue: string; answer: string }>;
  };
  listening: EverydayListening;
  speaking: {
    title: string;
    individual: string;
    pair: string;
    group: string;
  };
  reading: EverydayReading;
  writing: {
    title: string;
    task: string;
    starter: string;
    sampleAnswer: string;
    minWords: number;
  };
  activity: EverydayActivity;
}

export interface EverydayProgressCheck {
  number: number;
  unitsCovered: string;
  unitNumbers: [number, number];
  title: string;
  canDo: string[];
  grammarItems: Array<{ prompt: string; options: string[]; answer: number }>;
  vocabMatch: Array<{ definition: string; word: string }>;
  sentenceCompletion: Array<{ prompt: string; answer: string }>;
  listeningMini: { script: string; question: string; answer: string };
  readingMini: { text: string; question: string; answer: string };
  conversationTask: string;
  whatsNext: string;
}

export interface EverydayGrammarRefItem {
  number: number;
  title: string;
  explanation: string;
  structure: string;
  positive: string;
  negative: string;
  question: string;
  commonMistake: string;
  quickPractice: string;
  answer: string;
}
