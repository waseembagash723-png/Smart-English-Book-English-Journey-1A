import type { JourneyBook, JourneyBookId, JourneyUnit } from '../types';
import { JOURNEY_1A } from './journey1A';
import { JOURNEY_1B } from './journey1B';
import { JOURNEY_2A } from './journey2A';
import { JOURNEY_2B } from './journey2B';

import unit1Img from '../assets/images/unit1_choices_editorial_1798668194941.jpg';
import unit2Img from '../assets/images/unit2_effort_editorial_1798668194894.jpg';
import unit3Img from '../assets/images/unit3_feelings_weather_1798668196015.jpg';
import unit4Img from '../assets/images/unit4_home_everyday_1798668196307.jpg';
import unit5Img from '../assets/images/unit5_global_english_1798668195494.jpg';
import greetingsImg from '../assets/images/unit1_greetings_scene_1798664543650.jpg';

export const JOURNEY_BOOKS: JourneyBook[] = [
  JOURNEY_1A,
  JOURNEY_1B,
  JOURNEY_2A,
  JOURNEY_2B,
];

const UNIT_PHOTOS = [
  greetingsImg,
  unit1Img,
  unit2Img,
  unit3Img,
  unit4Img,
  unit5Img,
];

export function getJourneyUnitPhoto(bookId: JourneyBookId, unitNumber: number): string {
  const offset = bookId === '1a' ? 0 : bookId === '1b' ? 1 : bookId === '2a' ? 2 : 3;
  return UNIT_PHOTOS[(unitNumber + offset - 1) % UNIT_PHOTOS.length];
}

export function getJourneyBookById(id: JourneyBookId): JourneyBook {
  return JOURNEY_BOOKS.find((b) => b.id === id) ?? JOURNEY_1A;
}

export function resolveJourneyQrSlug(
  slug: string
): { book: JourneyBook; unit: JourneyUnit } | null {
  for (const book of JOURNEY_BOOKS) {
    const unit = book.units.find((u) => u.qrSlug === slug);
    if (unit) return { book, unit };
  }
  return null;
}

export function buildJourneyGlossary(book: JourneyBook) {
  const items = book.units.flatMap((u) =>
    u.vocabulary.map((v) => ({
      ...v,
      unitNumber: u.number,
      unitTitle: u.title,
    }))
  );
  return items.sort((a, b) => a.word.localeCompare(b.word));
}

export function countJourneyBookPages(book: JourneyBook): number {
  // 6 front matter + (3 pages × 12 units = 36) + 5 back matter = 47 crisp printable A4 pages per standalone book
  return 6 + book.units.length * 3 + 5;
}

export function countJourneyAudioTracks(book: JourneyBook): number {
  // 3 audio tracks per unit (Conversation, Listening, Pronunciation) + 1 Vocab/Grammar
  return book.units.length * 4;
}
