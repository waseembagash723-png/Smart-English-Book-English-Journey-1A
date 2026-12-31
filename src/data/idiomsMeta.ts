import type { IdiomChapter, KanariSeriesBook } from '../types';

export const BOOK_PDF_URL = '/assets/aistudio/PART_2_ENGLISH_IDIOMS_under_50MB-3_b1ab4cbe.pdf';
export const BOOK_COVER_URL = '/assets/kanari/cover-part2.jpg';
export const BOOK_SERIES_URL = '/assets/kanari/kanari-series.jpg';

export const BOOK_INFO = {
  id: 'kanari-idioms-part-2',
  brand: 'KANARI DESIGN',
  title: 'English Idioms',
  part: 'PART 2',
  subtitle: 'Common Idioms for Real-Life English',
  subtitleAr: 'التعبيرات الاصطلاحية الشائعة للغة الإنجليزية الواقعية',
  author: 'Layla Al-Siyaghi',
  authorAr: 'ليلى السياغي',
  phone: '+967 781990113',
  totalPdfPages: 108,
  seriesNote:
    'Part of a two-volume practical guide presenting each idiom with a clear English definition, real-life example sentence, and accurate Arabic translation.',
  seriesNoteAr:
    'جزء من سلسلة عملية مكوّنة من جزأين، يقدّم كل تعبير اصطلاحي بتعريف إنجليزي واضح ومثال واقعي وترجمة عربية دقيقة.',
  reviewers: [
    {
      name: 'Mohammed Salahi',
      qualification: 'TOEFL 2024',
      experience:
        'Secondary school teacher at Yemen Al-Majd Modern Schools (Shamlan) · Teacher at Skills Land Academy for English Language',
      experienceAr:
        'مدرس ثانوية في مدارس يمن المجد الحديثة (شملان) · مدرس في أكاديمية سكيلز لاند للغة الإنجليزية',
    },
    {
      name: 'Ali Al-Nouira',
      qualification: 'TOEFL 2024',
      experience: 'Teacher at Skills Land Academy for English Language',
      experienceAr: 'مدرس في أكاديمية سكيلز لاند للغة الإنجليزية',
    },
  ],
  references: [
    'Pearson Longman',
    'Cambridge Dictionary',
    "Oxford Learner's Dictionary",
    'Collins Dictionary',
  ],
};

export const PRINTED_TOC_THEMES = [
  { num: '01', en: "Facing One's Duties", ar: 'مواجهة المسؤوليات والواجبات', chapterId: 'ch1' },
  { num: '02', en: 'Escaping Accountability', ar: 'التهرّب من المساءلة', chapterId: 'ch1' },
  { num: '03', en: 'Accepting the Results', ar: 'تقبّل النتائج', chapterId: 'ch1' },
  { num: '04', en: 'Making Decisions', ar: 'اتخاذ القرارات', chapterId: 'ch1' },
  { num: '05', en: 'Taking Action', ar: 'المبادرة واتخاذ الخطوة', chapterId: 'ch2' },
  { num: '06', en: 'Dealing with Problems', ar: 'التعامل مع المشكلات', chapterId: 'ch2' },
  { num: '07', en: 'Effort & Perseverance', ar: 'الجهد والمثابرة', chapterId: 'ch2' },
  { num: '08', en: 'Risk & Opportunity', ar: 'المخاطرة والفرص', chapterId: 'ch2' },
  { num: '09', en: 'Plans & Preparation', ar: 'التخطيط والاستعداد', chapterId: 'ch3' },
  { num: '10', en: 'Change & Adaptation', ar: 'التغيير والتكيّف', chapterId: 'ch4' },
  { num: '11', en: 'Behavior & Consequences', ar: 'السلوك والعواقب', chapterId: 'ch5' },
  { num: '12', en: 'Review & Practice', ar: 'المراجعة والاختبارات', chapterId: 'ch5' },
];

export const IDIOM_CHAPTERS: IdiomChapter[] = [
  {
    id: 'ch1',
    number: 1,
    title: 'Choices, Commitments & Conflict',
    titleAr: 'القرارات والالتزام وحلّ النزاعات',
    subtitle: 'Outcomes, opportunities, firm decisions, changing plans, and resolving disputes',
    subtitleAr: 'النتائج المحتملة، اغتنام الفرص، الالتزام الجاد، تعديل الخطط، وإنهاء الخلافات',
    bookPageRange: 'pp. 1–9',
    pdfPageRange: 'PDF 5–15',
    pdfStartPage: 5,
    quizId: 'quiz-06',
    qrSlug: 'kanari-ch1',
  },
  {
    id: 'ch2',
    number: 2,
    title: 'Competition, Effort & Opportunity',
    titleAr: 'المنافسة والجهد والفرص',
    subtitle: 'Rivalry, resilience under pressure, hard work, starting strong, luck, and timing',
    subtitleAr: 'المنافسة المباشرة، الثبات تحت الضغط، المثابرة، البداية، الحظ، واغتنام التوقيت',
    bookPageRange: 'pp. 10–29',
    pdfPageRange: 'PDF 16–37',
    pdfStartPage: 16,
    quizId: 'quiz-07',
    qrSlug: 'kanari-ch2',
  },
  {
    id: 'ch3',
    number: 3,
    title: 'Body, Feelings, Animals & Weather',
    titleAr: 'الجسد والمشاعر والحيوانات والطقس',
    subtitle: 'Mindset, body idioms, fatigue, resilience, birds, animals, rain, and wind',
    subtitleAr: 'الحالة الذهنية، تعبيرات الجسد، الإرهاق، الصلابة، الطيور، الحيوانات، المطر، والرياح',
    bookPageRange: 'pp. 20–39',
    pdfPageRange: 'PDF 38–58',
    pdfStartPage: 38,
    quizId: 'quiz-08',
    qrSlug: 'kanari-ch3',
  },
  {
    id: 'ch4',
    number: 4,
    title: 'Nature, Food, Objects & Wisdom',
    titleAr: 'الطبيعة والطعام والأشياء والحكمة',
    subtitle: 'Fire, water, plants, color, food, clothing, everyday objects, home, games, and proverbs',
    subtitleAr: 'النار، الماء، النباتات، الألوان، الطعام، الملابس، الأشياء اليومية، المنزل، الألعاب، والحكم',
    bookPageRange: 'pp. 40–60',
    pdfPageRange: 'PDF 59–81',
    pdfStartPage: 59,
    quizId: 'quiz-09',
    qrSlug: 'kanari-ch4',
  },
  {
    id: 'ch5',
    number: 5,
    title: 'Global, Modern & Literary Idioms',
    titleAr: 'التعبيرات العالمية والمعاصرة والأدبية',
    subtitle: 'British, American, Australian, classic, sports, literary, modern slang, music, and sea',
    subtitleAr: 'البريطانية، الأمريكية، الأسترالية، الكلاسيكية، الرياضية، الأدبية، المعاصرة، الموسيقية، والبحرية',
    bookPageRange: 'pp. 61–80',
    pdfPageRange: 'PDF 82–103',
    pdfStartPage: 82,
    quizId: 'quiz-10',
    qrSlug: 'kanari-ch5',
  },
];

export const KANARI_SERIES_CATALOG: KanariSeriesBook[] = [
  {
    id: 'idioms-p1',
    title: 'English Idioms — Part 1',
    subtitle: 'Common Idioms for Real-Life English',
    subtitleAr: 'الجزء الأول: التعبيرات الاصطلاحية الشائعة للحياة اليومية',
    available: true,
  },
  {
    id: 'idioms-p2',
    title: 'English Idioms — Part 2',
    subtitle: 'Interactive Digital Companion (This Edition)',
    subtitleAr: 'الجزء الثاني: النسخة الرقمية التفاعلية (الكتاب الحالي)',
    available: true,
    isCurrent: true,
  },
  {
    id: 'phrasal-p2',
    title: 'Mastering English Phrasal Verbs — Part 2',
    subtitle: 'Small Expressions, Big Meanings',
    subtitleAr: 'إتقان الأفعال المركّبة في الإنجليزية — الجزء الثاني',
    available: true,
  },
  {
    id: 'politics',
    title: 'The Language of Politics',
    subtitle: 'Key Terms, Expressions, and Real-World Usage',
    subtitleAr: 'لغة السياسة: المصطلحات والتعبيرات والاستخدام الواقعي',
    available: true,
  },
  {
    id: 'mastering-idioms-1-2',
    title: 'Mastering English Idioms — Parts 1 & 2',
    subtitle: 'Natural & Fluent Expressions for Everyday English',
    subtitleAr: 'إتقان التعبيرات الاصطلاحية الإنجليزية — الجزأين الأول والثاني',
    available: true,
  },
  {
    id: 'adventures',
    title: 'My English Adventures',
    subtitle: 'A Fun and Practical Journey to Improve Your English',
    subtitleAr: 'مغامراتي الإنجليزية: رحلة ممتعة وعملية لتطوير لغتك',
    available: true,
  },
];
