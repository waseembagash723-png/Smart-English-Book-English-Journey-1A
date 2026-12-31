import type { EverydayUnit, EverydayWordItem } from './everydayTypes';
import { EVERYDAY_UNITS_1_TO_4 } from './everydayUnits1to4';
import { EVERYDAY_UNITS_5_TO_8 } from './everydayUnits5to8';
import { EVERYDAY_UNITS_9_TO_12 } from './everydayUnits9to12';
import { EVERYDAY_UNITS_13_TO_16 } from './everydayUnits13to16';
import { EVERYDAY_PROGRESS_CHECKS } from './everydayBackMatter';

import coverImg from '../assets/images/everyday_english_cover_1798672332138.jpg';
import greetingsImg from '../assets/images/unit1_greetings_scene_1798664543650.jpg';
import u1Img from '../assets/images/unit1_choices_editorial_1798668194941.jpg';
import u2Img from '../assets/images/unit2_effort_editorial_1798668194894.jpg';
import u3Img from '../assets/images/unit3_feelings_weather_1798668196015.jpg';
import u4Img from '../assets/images/unit4_home_everyday_1798668196307.jpg';
import u5Img from '../assets/images/unit5_global_english_1798668195494.jpg';

export const EVERYDAY_BOOK_META = {
  title: 'EVERYDAY ENGLISH',
  subtitle: 'A Complete Beginner’s Course',
  level: 'BEGINNER · CEFR A1 → EARLY A2',
  edition: 'First International Edition',
  publisher: 'Smart English Press · Kanari Collection',
  pdfFilename: 'EVERYDAY-ENGLISH-A1-A2-Complete-Textbook',
  coverImage: coverImg,
};

export const EVERYDAY_UNITS: EverydayUnit[] = [
  ...EVERYDAY_UNITS_1_TO_4,
  ...EVERYDAY_UNITS_5_TO_8,
  ...EVERYDAY_UNITS_9_TO_12,
  ...EVERYDAY_UNITS_13_TO_16,
];

const UNIT_ART = [greetingsImg, u1Img, u2Img, u3Img, u4Img, u5Img];

export function getEverydayUnitArt(unitNumber: number): string {
  return UNIT_ART[(unitNumber - 1) % UNIT_ART.length];
}

export function resolveEverydayQrSlug(slug: string): EverydayUnit | null {
  return EVERYDAY_UNITS.find((u) => u.qrSlug === slug) ?? null;
}

export function getEverydayVocabAlphabetical(): Array<EverydayWordItem & { unitNumber: number }> {
  return EVERYDAY_UNITS.flatMap((u) =>
    u.wordPower.words.map((w) => ({ ...w, unitNumber: u.number }))
  ).sort((a, b) => a.word.localeCompare(b.word));
}

export function getEverydayVocabByCategory(): Record<string, Array<EverydayWordItem & { unitNumber: number }>> {
  const map: Record<string, Array<EverydayWordItem & { unitNumber: number }>> = {};
  EVERYDAY_UNITS.forEach((u) => {
    u.wordPower.words.forEach((w) => {
      if (!map[w.category]) map[w.category] = [];
      map[w.category].push({ ...w, unitNumber: u.number });
    });
  });
  return map;
}

export function getEverydayPageCount(): number {
  // 7 front matter + (16 × 6 unit pages = 96) + 8 progress checks + 4 interactive activities + 5 grammar ref + 4 vocab ref + 1 pronunciation + 4 audio scripts + 4 answer key + 3 closing pages = 136 A4 textbook pages
  return 7 + EVERYDAY_UNITS.length * 6 + EVERYDAY_PROGRESS_CHECKS.length + 4 + 5 + 4 + 1 + 4 + 4 + 3;
}
