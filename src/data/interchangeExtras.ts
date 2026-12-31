export interface ClassroomPhrase {
  id: string;
  en: string;
  ar: string;
  role: 'student' | 'teacher';
  position: string;
}

export const CLASSROOM_LANGUAGE: ClassroomPhrase[] = [
  {
    id: 'cl-1',
    en: 'Could you repeat that idiom, please?',
    ar: 'هل يمكنك تكرار هذا التعبير من فضلك؟',
    role: 'student',
    position: 'Asking to repeat',
  },
  {
    id: 'cl-2',
    en: 'What does “take the plunge” mean?',
    ar: 'ماذا يعني تعبير «take the plunge»؟',
    role: 'student',
    position: 'Checking meaning',
  },
  {
    id: 'cl-3',
    en: 'How do you pronounce “scot-free”?',
    ar: 'كيف تُنطق كلمة «scot-free»؟',
    role: 'student',
    position: 'Checking pronunciation',
  },
  {
    id: 'cl-4',
    en: 'Can you give me another example sentence?',
    ar: 'هل يمكنك إعطائي جملة مثال أخرى؟',
    role: 'student',
    position: 'Asking for context',
  },
  {
    id: 'cl-5',
    en: 'I don’t understand this expression yet.',
    ar: 'لم أفهم هذا التعبير بعد.',
    role: 'student',
    position: 'Asking for help',
  },
  {
    id: 'cl-6',
    en: 'How do you say that in natural English?',
    ar: 'كيف نقول ذلك بإنجليزية طبيعية؟',
    role: 'student',
    position: 'Natural phrasing',
  },
  {
    id: 'cl-7',
    en: 'Work with a partner and practice both roles.',
    ar: 'اعمل مع زميل وتدرّب على الدورين.',
    role: 'teacher',
    position: 'Pair work cue',
  },
  {
    id: 'cl-8',
    en: 'Scan the QR code to listen at 0.75× speed.',
    ar: 'امسح رمز QR للاستماع بسرعة أبطأ.',
    role: 'teacher',
    position: 'Digital audio tip',
  },
];

export interface PronunciationItem {
  id: string;
  phrase: string;
  stressGuide: string;
  ipa: string;
  tipEn: string;
  tipAr: string;
}

export const UNIT_PRONUNCIATION: Record<string, PronunciationItem[]> = {
  ch1: [
    {
      id: 'pr1-1',
      phrase: 'take stock of the situation',
      stressGuide: 'take STOCK of the situAtion',
      ipa: '/teɪk ˈstɑːk əv ðə ˌsɪtʃuˈeɪʃən/',
      tipEn: 'Link "stock of" smoothly into /stɑːkəv/.',
      tipAr: 'صِل كلمتي stock of بسلاسة عند النطق.',
    },
    {
      id: 'pr1-2',
      phrase: 'open a can of worms',
      stressGuide: 'Open a CAN of WORMS',
      ipa: '/ˈoʊpən ə ˈkæn əv ˈwɜːrmz/',
      tipEn: 'Reduce "of" to a soft /əv/ and stress WORMS.',
      tipAr: 'خفّف حرف الجر of وشدّد على كلمة WORMS.',
    },
    {
      id: 'pr1-3',
      phrase: 'nip it in the bud',
      stressGuide: 'NIP it in the BUD',
      ipa: '/ˈnɪp ɪt ɪn ðə ˈbʌd/',
      tipEn: 'Link "nip it in" rapidly as one rhythmic beat.',
      tipAr: 'انطق nip it in متصلة بإيقاع سريع واحد.',
    },
  ],
  ch2: [
    {
      id: 'pr2-1',
      phrase: 'go the extra mile',
      stressGuide: 'GO the EXtra MILE',
      ipa: '/ˈɡoʊ ði ˈekstrə ˈmaɪl/',
      tipEn: 'Pronounce "the" as /ði/ before the vowel sound in "extra."',
      tipAr: 'انطق the بصوت /ði/ لأنها تسبق حرفاً متحركاً في extra.',
    },
    {
      id: 'pr2-2',
      phrase: 'burn the candle at both ends',
      stressGuide: 'BURN the CANdle at BOTH ENDS',
      ipa: '/ˈbɜːrn ðə ˈkændəl æt ˈboʊθ ˈendz/',
      tipEn: 'Give strong equal stress to BOTH and ENDS.',
      tipAr: 'أعطِ نبراً واضحاً متساوياً لكلمتي BOTH و ENDS.',
    },
    {
      id: 'pr2-3',
      phrase: 'win hands down',
      stressGuide: 'win HANDS DOWN',
      ipa: '/wɪn ˈhændz ˈdaʊn/',
      tipEn: 'Drop the /d/ slightly in fast speech between "hands" and "down."',
      tipAr: 'في الكلام السريع يمتزج صوت نهاية hands ببداية down.',
    },
  ],
  ch3: [
    {
      id: 'pr3-1',
      phrase: 'keep a cool head',
      stressGuide: 'KEEP a COOL HEAD',
      ipa: '/ˈkiːp ə ˈkuːl ˈhed/',
      tipEn: 'Shorten "a" to /ə/ and round your lips cleanly on "cool."',
      tipAr: 'قصّر أداة النكرة a وشدّد على COOL و HEAD.',
    },
    {
      id: 'pr3-2',
      phrase: 'under the weather',
      stressGuide: 'UNder the WEAther',
      ipa: '/ˈʌndər ðə ˈweðər/',
      tipEn: 'Use a voiced /ð/ sound in both "the" and "weather."',
      tipAr: 'انتبه لصوت الذال /ð/ في كلمتي the و weather.',
    },
    {
      id: 'pr3-3',
      phrase: 'kill two birds with one stone',
      stressGuide: 'kill TWO BIRDS with ONE STONE',
      ipa: '/kɪl ˈtuː ˈbɜːrdz wɪθ ˈwʌn ˈstoʊn/',
      tipEn: 'Pause briefly after "birds" before saying "with one stone."',
      tipAr: 'توقّف وقفة قصيرة جداً بعد birds قبل إكمال العبارة.',
    },
  ],
  ch4: [
    {
      id: 'pr4-1',
      phrase: 'roll up your sleeves',
      stressGuide: 'ROLL up your SLEEVES',
      ipa: '/ˈroʊl ʌp jər ˈsliːvz/',
      tipEn: 'Blend "roll up" into /ˈroʊlʌp/ and stretch the long /iː/ in "sleeves."',
      tipAr: 'ادمج roll up ومُدّ صوت الياء الطويلة في sleeves.',
    },
    {
      id: 'pr4-2',
      phrase: "Rome wasn't built in a day",
      stressGuide: "ROME wasn't BUILT in a DAY",
      ipa: '/ˈroʊm ˈwʌzənt ˈbɪlt ɪn ə ˈdeɪ/',
      tipEn: 'Link "built in a" softly: /ˈbɪltɪnə/.',
      tipAr: 'انطق built in a متصلةً وسلسة.',
    },
    {
      id: 'pr4-3',
      phrase: 'the elephant in the room',
      stressGuide: 'the ELephant in the ROOM',
      ipa: '/ði ˈelɪfənt ɪn ðə ˈruːm/',
      tipEn: 'Say /ði/ before "elephant" and stress the first syllable EL-.',
      tipAr: 'انطق /ði/ قبل elephant وشدّد على المقطع الأول EL.',
    },
  ],
  ch5: [
    {
      id: 'pr5-1',
      phrase: 'cut to the chase',
      stressGuide: 'CUT to the CHASE',
      ipa: '/ˈkʌt tə ðə ˈtʃeɪs/',
      tipEn: 'Reduce "to" to /tə/ for a natural American cadence.',
      tipAr: 'خفّف to إلى /tə/ للحصول على إيقاع أمريكي طبيعي.',
    },
    {
      id: 'pr5-2',
      phrase: 'double-edged sword',
      stressGuide: 'DOUble-edged SWORD',
      ipa: '/ˈdʌbəl edʒd ˈsɔːrd/',
      tipEn: 'Remember the "w" in "sword" is completely silent: /sɔːrd/.',
      tipAr: 'تذكّر أن حرف w في كلمة sword صامت تماماً.',
    },
    {
      id: 'pr5-3',
      phrase: 'on an even keel',
      stressGuide: 'on an Even KEEL',
      ipa: '/ɑːn ən ˈiːvən ˈkiːl/',
      tipEn: 'Connect "on an even" cleanly as /ɑːnəniːvən/.',
      tipAr: 'اربط كلمات on an even بسلاسة ككلمة واحدة.',
    },
  ],
};

export interface InterchangeActivity {
  chapterId: string;
  number: number;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  instructions: string;
  instructionsAr: string;
  rows: Array<{ prompt: string; promptAr: string; hint: string }>;
  usefulExpressions: string[];
}

export const UNIT_INTERCHANGE_ACTIVITIES: Record<string, InterchangeActivity> = {
  ch1: {
    chapterId: 'ch1',
    number: 1,
    title: 'DECISION DILEMMAS',
    titleAr: 'مواقف اتخاذ القرار',
    subtitle: 'Class Survey & Pair Advice',
    subtitleAr: 'استطلاع صفي وتقديم النصائح',
    instructions: 'Ask two classmates what they would do in each situation. Write their advice using a Unit 1 idiom.',
    instructionsAr: 'اسأل زميلَين ماذا سيفعلان في كل موقف واكتب نصيحتهما باستخدام تعبير من الوحدة الأولى.',
    rows: [
      { prompt: 'Your friend wants to quit college and start a café next week.', promptAr: 'صديقك يريد ترك الجامعة وفتح مقهى الأسبوع القادم.', hint: 'take stock of / take the plunge' },
      { prompt: 'Two teammates haven’t spoken since an argument last month.', promptAr: 'زميلان لم يتحدثا منذ خلاف الشهر الماضي.', hint: 'bury the hatchet / make amends' },
      { prompt: 'A tiny bug appears in your class website two days before launch.', promptAr: 'ظهر خطأ صغير قبل إطلاق الموقع بيومين.', hint: 'nip it in the bud' },
      { prompt: 'Your cousin cannot choose between two great job offers.', promptAr: 'قريبك متردد بين عرضَي عمل ممتازَين.', hint: 'sit on the fence' },
    ],
    usefulExpressions: ['I think you should . . .', 'Before you decide, try to . . .', 'If I were you, I’d . . .', 'That could open a can of worms!'],
  },
  ch2: {
    chapterId: 'ch2',
    number: 2,
    title: 'THE EFFORT INTERVIEW',
    titleAr: 'مقابلة الجهد والمثابرة',
    subtitle: 'Find Someone Who . . .',
    subtitleAr: 'ابحث عن شخص ينطبق عليه الوصف',
    instructions: 'Walk around or interview a partner. Check the box and write one follow-up detail for each answer.',
    instructionsAr: 'حاور زميلك وضع علامة بجانب كل موقف واكتب تفصيلاً إضافياً.',
    rows: [
      { prompt: 'studied very late all week for an important exam.', promptAr: 'سهر طوال الأسبوع لمذاكرة اختبار مهم.', hint: 'burned the candle at both ends' },
      { prompt: 'helped a teammate feel motivated when they wanted to quit.', promptAr: 'حفّز زميلاً كاد يستسلم.', hint: 'spurred someone on' },
      { prompt: 'did extra work nobody asked for on a project.', promptAr: 'بذل جهداً إضافياً فاق المطلوب.', hint: 'went the extra mile' },
      { prompt: 'won a match or contest very easily.', promptAr: 'فاز في مسابقة أو مباراة بسهولة.', hint: 'won hands down' },
    ],
    usefulExpressions: ['Have you ever . . . ?', 'What happened next?', 'That’s impressive!', 'Good thing you didn’t give up!'],
  },
  ch3: {
    chapterId: 'ch3',
    number: 3,
    title: 'STRESS CHECK-IN',
    titleAr: 'بطاقة الاطمئنان والهدوء',
    subtitle: 'Pair Matching & Wellness Advice',
    subtitleAr: 'توصيل المواقف وتقديم نصائح الراحة',
    instructions: 'Read how your partner feels today. Suggest one healthy action using a body, animal, or weather idiom.',
    instructionsAr: 'استمع لشعور زميلك اليوم واقترح خطوة مريحة باستخدام تعبير من الوحدة الثالثة.',
    rows: [
      { prompt: '“I caught a mild cold and feel tired today.”', promptAr: '«أُصبت بنزلة برد خفيفة وأشعر بالتعب.»', hint: 'under the weather / on the mend' },
      { prompt: '“There are five tasks due before noon!”', promptAr: '«لدي خمس مهام قبل الظهر!»', hint: 'keep a cool head' },
      { prompt: '“I started a new internship and still feel shy.”', promptAr: '«بدأت تدريباً جديداً وما زلت متردداً.»', hint: 'find your feet' },
      { prompt: '“I need to buy groceries and exercise today.”', promptAr: '«أحتاج التسوّق وممارسة الرياضة اليوم.»', hint: 'kill two birds with one stone' },
    ],
    usefulExpressions: ['Take it easy for a day.', 'You’ll soon be on the mend.', 'Why don’t you let your hair down?', 'Try to stay calm and . . .'],
  },
  ch4: {
    chapterId: 'ch4',
    number: 4,
    title: 'PROVERB SWAP BOARD',
    titleAr: 'لوحة تبادل الأمثال والحكم',
    subtitle: 'Compare English & Arabic Wisdom',
    subtitleAr: 'قارن بين الأمثال الإنجليزية والعربية',
    instructions: 'Compare each English proverb with a similar Arabic expression. Tell a short story for one of them.',
    instructionsAr: 'قارن كل مثل إنجليزي بما يقابله في العربية وشارك موقفاً قصيراً يوضّحه.',
    rows: [
      { prompt: 'Rome wasn’t built in a day.', promptAr: 'روما لم تُبنَ في يوم واحد.', hint: 'patience for big goals' },
      { prompt: 'Don’t cry over spilled milk.', promptAr: 'لا تبكِ على اللبن المسكوب.', hint: 'moving on from mistakes' },
      { prompt: 'Let sleeping dogs lie.', promptAr: 'دع الماضي نائماً لا توقظه.', hint: 'avoiding old arguments' },
      { prompt: 'Roll up your sleeves.', promptAr: 'شمّر عن سواعدك للعمل.', hint: 'ready to work hard' },
    ],
    usefulExpressions: ['In Arabic, we also say . . .', 'I remember a time when . . .', 'That’s so true because . . .', 'It literally translates to . . .'],
  },
  ch5: {
    chapterId: 'ch5',
    number: 5,
    title: 'GLOBAL ENGLISH PODCAST',
    titleAr: 'حلقة بودكاست اللهجات العالمية',
    subtitle: 'Group Talk-Show Role-Play',
    subtitleAr: 'تمثيل أدوار في برنامج حواري',
    instructions: 'In groups of three, pick one role (US Host, UK Guest, Modern Learner) and explain two idioms from this unit.',
    instructionsAr: 'في مجموعة من ثلاثة، اختر دوراً واشرح تعبيرين من الوحدة الخامسة بأسلوب ممتع.',
    rows: [
      { prompt: 'US Host: Open the episode clearly without wasting time.', promptAr: 'المذيع الأمريكي: ابدأ مباشرة في صلب الموضوع.', hint: 'cut to the chase' },
      { prompt: 'UK Guest: Share a British idiom listeners often misunderstand.', promptAr: 'الضيف البريطاني: شارك تعبيراً بريطانياً شائعاً.', hint: 'at sixes and sevens / take the mickey' },
      { prompt: 'Learner: Ask whether “go viral” fits a formal academic essay.', promptAr: 'المتعلّم: اسأل هل يناسب تعبير go viral المقال الأكاديمي.', hint: 'double-edged sword / register' },
      { prompt: 'All: Wrap up with one tip to keep studying balanced.', promptAr: 'الجميع: اختموا بنصيحة للتعلّم المتوازن.', hint: 'on an even keel' },
    ],
    usefulExpressions: ['Welcome back to the show!', 'To cut to the chase . . .', 'In British English, we say . . .', 'Good question — formally we prefer . . .'],
  },
};

export interface GrammarPlusUnit {
  chapterId: string;
  unitNumber: number;
  title: string;
  titleAr: string;
  rules: Array<{
    text: string;
    example: string;
    notExample?: string;
    arNote: string;
  }>;
  practice: Array<{
    id: string;
    before: string;
    after: string;
    cue: string;
    answer: string;
  }>;
}

export const GRAMMAR_PLUS_UNITS: GrammarPlusUnit[] = [
  {
    chapterId: 'ch1',
    unitNumber: 1,
    title: 'Pronouns & Fixed Nouns in Decision Idioms',
    titleAr: 'الضمائر والأسماء الثابتة في تعبيرات القرارات',
    rules: [
      {
        text: 'Keep nouns inside idioms in their exact fixed plural or singular form.',
        example: 'She made amends for her mistake.',
        notExample: 'She made an amend for her mistake.',
        arNote: 'تحافظ الأسماء داخل التعبيرات على صيغة الجمع أو المفرد الثابتة.',
      },
      {
        text: 'Swap only the possessive or object pronoun to match the speaker.',
        example: 'He needs to nip his worries in the bud.',
        notExample: 'He needs to nip worries in his bud.',
        arNote: 'يتغيّر ضمير الملكية أو المفعول به فقط ليتوافق مع الفاعل.',
      },
    ],
    practice: [
      { id: 'gp1-1', before: 'I always think on my', after: 'during busy meetings.', cue: '(foot / feet)', answer: 'feet' },
      { id: 'gp1-2', before: 'Let’s bury the', after: 'and move forward as friends.', cue: '(hammer / hatchet)', answer: 'hatchet' },
      { id: 'gp1-3', before: 'We should take', after: 'of the situation before signing.', cue: '(stock / step)', answer: 'stock' },
      { id: 'gp1-4', before: 'Don’t sit on the', after: '— choose an option today.', cue: '(wall / fence)', answer: 'fence' },
    ],
  },
  {
    chapterId: 'ch2',
    unitNumber: 2,
    title: 'Separable Action Idioms & Word Order',
    titleAr: 'ترتيب الكلمات في التعبيرات الفعلية القابلة للفصل',
    rules: [
      {
        text: 'With separable idioms like spur someone on, place pronouns directly in the middle.',
        example: 'Their applause spurred her on.',
        notExample: 'Their applause spurred on her.',
        arNote: 'في التعبيرات القابلة للفصل نضع الضمير بين الفعل وحرف الجر.',
      },
      {
        text: 'Never separate non-separable idioms like give up the ghost or win hands down.',
        example: 'Our old fan finally gave up the ghost.',
        notExample: 'Our old fan finally gave the ghost up.',
        arNote: 'التعبيرات غير القابلة للفصل تبقى متماسكة بترتيبها الأصلي.',
      },
    ],
    practice: [
      { id: 'gp2-1', before: 'The coach spurred', after: 'on to finish strong.', cue: '(me / on me)', answer: 'me' },
      { id: 'gp2-2', before: 'Our class team won', after: 'down.', cue: '(hand / hands)', answer: 'hands' },
      { id: 'gp2-3', before: 'He went the', after: 'mile to help every student.', cue: '(long / extra)', answer: 'extra' },
      { id: 'gp2-4', before: 'Stop burning the', after: 'at both ends!', cue: '(lamp / candle)', answer: 'candle' },
    ],
  },
  {
    chapterId: 'ch3',
    unitNumber: 3,
    title: 'Articles (a / the) in Body & Health Idioms',
    titleAr: 'أدوات النكرة والتعريف في تعبيرات الجسد والصحة',
    rules: [
      {
        text: 'Use the exact article required by the idiom — it cannot be dropped.',
        example: 'Try to keep a cool head under pressure.',
        notExample: 'Try to keep cool head under pressure.',
        arNote: 'لا يُحذف حرف النكرة (a) أو التعريف (the) من التعبير.',
      },
      {
        text: 'Some recovery idioms always use the.',
        example: 'After two days of rest, Omar is on the mend.',
        notExample: 'After two days of rest, Omar is on a mend.',
        arNote: 'نقول دائماً on the mend وليس on a mend.',
      },
    ],
    practice: [
      { id: 'gp3-1', before: 'She kept', after: 'cool head during the storm.', cue: '(a / the)', answer: 'a' },
      { id: 'gp3-2', before: 'I’m glad your dad is finally on', after: 'mend.', cue: '(a / the)', answer: 'the' },
      { id: 'gp3-3', before: 'Yesterday I felt under', after: 'weather.', cue: '(a / the)', answer: 'the' },
      { id: 'gp3-4', before: 'We can kill two', after: 'with one stone.', cue: '(cats / birds)', answer: 'birds' },
    ],
  },
  {
    chapterId: 'ch4',
    unitNumber: 4,
    title: 'Exact Verbs & Nouns in Classic Proverbs',
    titleAr: 'الأفعال والأسماء الثابتة في الأمثال الإنجليزية',
    rules: [
      {
        text: 'Proverbs keep their traditional imagery even if a synonym seems similar.',
        example: 'We have bigger fish to fry this morning.',
        notExample: 'We have bigger fish to cook this morning.',
        arNote: 'تحافظ الأمثال على كلماتها التقليدية ولا تُستبدل بمرادفات.',
      },
      {
        text: 'Keep negative verbs intact inside fixed proverbs.',
        example: 'Don’t cry over spilled milk.',
        notExample: 'Don’t cry over spilled water.',
        arNote: 'نحافظ على الصيغة الكاملة للمثل الإنجليزي دون ترجمة حرفية.',
      },
    ],
    practice: [
      { id: 'gp4-1', before: 'Don’t cry over spilled', after: '.', cue: '(juice / milk)', answer: 'milk' },
      { id: 'gp4-2', before: 'Let sleeping', after: 'lie.', cue: '(dogs / cats)', answer: 'dogs' },
      { id: 'gp4-3', before: 'It will be tough to fill her', after: '.', cue: '(shoes / hat)', answer: 'shoes' },
      { id: 'gp4-4', before: 'Rome wasn’t', after: 'in a day.', cue: '(made / built)', answer: 'built' },
    ],
  },
  {
    chapterId: 'ch5',
    unitNumber: 5,
    title: 'Register: Casual Slang vs. Formal Expressions',
    titleAr: 'ملاءمة الأسلوب: العامّي المعاصر مقابل الرسمي',
    rules: [
      {
        text: 'Match the idiom to your audience — casual slang belongs in speech, not formal reports.',
        example: 'The episode went viral on social media.',
        notExample: 'In the formal thesis: The theory went viral.',
        arNote: 'اختر التعبيرات المعاصرة للمحادثة واليومي، والكلاسيكية للعروض والمقالات.',
      },
      {
        text: 'Know small US vs. UK wording differences.',
        example: 'US: blow your own horn / UK: blow your own trumpet.',
        arNote: 'بعض التعبيرات تتغيّر فيها كلمة واحدة بين الأمريكية والبريطانية.',
      },
    ],
    practice: [
      { id: 'gp5-1', before: 'That misleading clue was just a red', after: '.', cue: '(fish / herring)', answer: 'herring' },
      { id: 'gp5-2', before: 'The event was disappointing — a real damp', after: '.', cue: '(squib / fire)', answer: 'squib' },
      { id: 'gp5-3', before: 'Let’s cut to the', after: 'and share the answer.', cue: '(chase / race)', answer: 'chase' },
      { id: 'gp5-4', before: 'Life is calmer now and back on an even', after: '.', cue: '(boat / keel)', answer: 'keel' },
    ],
  },
];
