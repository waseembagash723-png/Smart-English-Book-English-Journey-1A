import type { IdiomEntry, IdiomTopic, QrLink } from '../types';
import {
  BOOK_COVER_URL,
  BOOK_INFO,
  BOOK_PDF_URL,
  BOOK_SERIES_URL,
  IDIOM_CHAPTERS,
  KANARI_SERIES_CATALOG,
  PRINTED_TOC_THEMES,
} from './idiomsMeta';
import { TOPICS_PART_A } from './idiomsPartA';
import { TOPICS_PART_B } from './idiomsPartB';
import { FINAL_EXAM_MODEL_A, IDIOM_QUIZZES } from './idiomsAssessments';

export {
  BOOK_COVER_URL,
  BOOK_INFO,
  BOOK_PDF_URL,
  BOOK_SERIES_URL,
  IDIOM_CHAPTERS,
  KANARI_SERIES_CATALOG,
  PRINTED_TOC_THEMES,
  IDIOM_QUIZZES,
  FINAL_EXAM_MODEL_A,
};

export const ALL_TOPICS: IdiomTopic[] = [...TOPICS_PART_A, ...TOPICS_PART_B];

export const ALL_IDIOMS: IdiomEntry[] = ALL_TOPICS.flatMap((t) => t.idioms);

export function getChapterById(id: string) {
  return IDIOM_CHAPTERS.find((c) => c.id === id) || IDIOM_CHAPTERS[0];
}

export function getTopicById(id: string) {
  return ALL_TOPICS.find((t) => t.id === id) || ALL_TOPICS[0];
}

export function getTopicsByChapter(chapterId: string) {
  return ALL_TOPICS.filter((t) => t.chapterId === chapterId);
}

export function getQuizById(id: string) {
  return IDIOM_QUIZZES.find((q) => q.id === id) || IDIOM_QUIZZES[0];
}

export const DEFAULT_QR_LINKS: QrLink[] = [
  ...IDIOM_CHAPTERS.map((ch) => ({
    slug: ch.qrSlug,
    bookId: BOOK_INFO.id,
    unitId: ch.id,
    section: 'overview' as const,
    label: `Chapter ${ch.number}: ${ch.title}`,
    labelAr: `الفصل ${ch.number}: ${ch.titleAr}`,
    pageNumber: ch.pdfStartPage,
  })),
  ...ALL_TOPICS.map((t) => ({
    slug: t.qrSlug,
    bookId: BOOK_INFO.id,
    unitId: t.id,
    section: 'vocabulary' as const,
    label: `${t.title} (Book p. ${t.bookPage})`,
    labelAr: `${t.titleAr} (ص ${t.bookPage})`,
    pageNumber: t.pdfPage,
  })),
  ...IDIOM_QUIZZES.map((q) => ({
    slug: q.qrSlug,
    bookId: BOOK_INFO.id,
    unitId: q.id,
    section: 'quiz' as const,
    label: `${q.code}: ${q.title}`,
    labelAr: q.titleAr,
    pageNumber: q.pdfPage,
  })),
  {
    slug: FINAL_EXAM_MODEL_A.qrSlug,
    bookId: BOOK_INFO.id,
    unitId: FINAL_EXAM_MODEL_A.id,
    section: 'quiz',
    label: 'Final Exam — Model A (30 Marks)',
    labelAr: 'الاختبار النهائي — النموذج (أ) — 30 درجة',
    pageNumber: FINAL_EXAM_MODEL_A.pdfStartPage,
  },
];
