export const REDESIGNED_COVER_IMAGE =
  '/src/assets/images/textbook_cover_art_1798668194098.jpg';

export interface UnitTheme {
  id: string;
  unitNumber: number;
  primary: string;
  primaryDark: string;
  tint: string;
  border: string;
  textOnPrimary: string;
  image: string;
  levelTag: string;
}

export interface ConversationLine {
  id: string;
  speaker: string;
  voice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  text: string;
  ar: string;
  idiomUsed?: string;
}

export interface ListeningBlankItem {
  id: string;
  before: string;
  answer: string;
  after: string;
  hintAr: string;
}

export interface GrammarComparison {
  incorrect: string;
  correct: string;
  noteEn: string;
  noteAr: string;
}

export interface GrammarFixItem {
  id: string;
  wrong: string;
  answer: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export interface ReadingQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export interface UnitCurriculum {
  chapterId: string;
  theme: UnitTheme;
  goals: Array<{ en: string; ar: string }>;
  snapshot: {
    title: string;
    titleAr: string;
    intro: string;
    introAr: string;
    items: Array<{ en: string; ar: string }>;
    question: string;
    questionAr: string;
  };
  conversation: {
    title: string;
    titleAr: string;
    setting: string;
    settingAr: string;
    lines: ConversationLine[];
  };
  listeningBlanks: ListeningBlankItem[];
  grammarFocus: {
    title: string;
    titleAr: string;
    rule: string;
    ruleAr: string;
    comparisons: GrammarComparison[];
    fixes: GrammarFixItem[];
  };
  reading: {
    title: string;
    titleAr: string;
    paragraphs: string[];
    summaryAr: string;
    glossary: Array<{ term: string; ar: string }>;
    questions: ReadingQuestion[];
  };
  speaking: {
    title: string;
    titleAr: string;
    scenario: string;
    scenarioAr: string;
    prompts: string[];
    modelLine: string;
    modelLineAr: string;
  };
  writing: {
    title: string;
    titleAr: string;
    prompt: string;
    promptAr: string;
    starter: string;
    requiredIdioms: string[];
  };
}

export const UNIT_THEMES: Record<string, UnitTheme> = {
  ch1: {
    id: 'ch1',
    unitNumber: 1,
    primary: '#D97A1B',
    primaryDark: '#9A4A06',
    tint: '#EFF4FB',
    border: '#C6D7EE',
    textOnPrimary: '#FFFFFF',
    image: '/src/assets/images/unit1_choices_editorial_1798668194941.jpg',
    levelTag: 'Intermediate · B1',
  },
  ch2: {
    id: 'ch2',
    unitNumber: 2,
    primary: '#D97A1B',
    primaryDark: '#9A4A06',
    tint: '#FFF8DF',
    border: '#EBD18A',
    textOnPrimary: '#FFFFFF',
    image: '/src/assets/images/unit2_effort_editorial_1798668194894.jpg',
    levelTag: 'Intermediate · B1',
  },
  ch3: {
    id: 'ch3',
    unitNumber: 3,
    primary: '#D97A1B',
    primaryDark: '#9A4A06',
    tint: '#EBF6EE',
    border: '#B8DBC2',
    textOnPrimary: '#FFFFFF',
    image: '/src/assets/images/unit3_feelings_weather_1798668196015.jpg',
    levelTag: 'Intermediate · B1+',
  },
  ch4: {
    id: 'ch4',
    unitNumber: 4,
    primary: '#D97A1B',
    primaryDark: '#9A4A06',
    tint: '#F1EDF8',
    border: '#D2C6E7',
    textOnPrimary: '#FFFFFF',
    image: '/src/assets/images/unit4_home_everyday_1798668196307.jpg',
    levelTag: 'Upper-Int · B1+/B2',
  },
  ch5: {
    id: 'ch5',
    unitNumber: 5,
    primary: '#D97A1B',
    primaryDark: '#9A4A06',
    tint: '#FEF0E4',
    border: '#ECC7A6',
    textOnPrimary: '#FFFFFF',
    image: '/src/assets/images/unit5_global_english_1798668195494.jpg',
    levelTag: 'Upper-Int · B2',
  },
};

export const UNIT_CURRICULUM: Record<string, UnitCurriculum> = {
  ch1: {
    chapterId: 'ch1',
    theme: UNIT_THEMES.ch1,
    goals: [
      { en: 'Weigh risks and make firm real-life decisions', ar: 'تقييم المخاطر واتخاذ قرارات حاسمة في الحياة اليومية' },
      { en: 'Change plans politely and talk about missed chances', ar: 'تعديل الخطط بأسلوب طبيعي والحديث عن الفرص' },
      { en: 'Disagree constructively and end conflicts peacefully', ar: 'الخلاف بأسلوب بنّاء وإنهاء النزاعات بسلام' },
    ],
    snapshot: {
      title: 'How Do You Handle Tough Choices?',
      titleAr: 'كيف تتعامل مع القرارات الصعبة؟',
      intro: 'Check the habits that describe how you usually decide what to do next.',
      introAr: 'اقرأ العبارات التالية وفكّر أيّها يصف طريقتك عند اتخاذ القرارات.',
      items: [
        { en: 'I stop and look at every consequence before I say yes.', ar: 'أتوقّف وأفكّر في كل النتائج قبل أن أوافق.' },
        { en: 'I prefer taking quick action when a great chance appears.', ar: 'أفضّل المبادرة السريعة عندما تظهر فرصة مميزة.' },
        { en: 'When a dispute starts, I try to make peace right away.', ar: 'عندما يبدأ خلاف، أسعى للصلح فوراً.' },
        { en: 'Sometimes I stay undecided until the very last minute.', ar: 'أحياناً أبقى متردداً حتى اللحظة الأخيرة.' },
      ],
      question: 'Which habit helps you most at school or work? Discuss with a partner.',
      questionAr: 'أيّ عادة تساعدك أكثر في الدراسة أو العمل؟ ناقش ذلك مع زميلك.',
    },
    conversation: {
      title: 'Should We Take the Project?',
      titleAr: 'هل نقبل المشروع الجديد؟',
      setting: 'Two teammates, Maya and Daniel, are talking over coffee about a tight deadline.',
      settingAr: 'تتحدث مايا ودانيال في المقهى حول عرض مشروع بموعد تسليم قصير.',
      lines: [
        {
          id: 'c1-1',
          speaker: 'Maya',
          voice: 'Kore',
          text: "Daniel, the client wants our answer by Friday. I don't want to open a can of worms if the schedule isn't ready.",
          ar: 'دانيال، العميل يريد ردّنا يوم الجمعة. لا أريد فتح باب للمشاكل إن لم يكن الجدول جاهزاً.',
          idiomUsed: 'open a can of worms',
        },
        {
          id: 'c1-2',
          speaker: 'Daniel',
          voice: 'Puck',
          text: "Good point. Let's take stock of the situation before we say yes.",
          ar: 'نقطة ممتازة. دعنا نقف ونقيّم الوضع جيداً قبل أن نوافق.',
          idiomUsed: 'take stock of the situation',
        },
        {
          id: 'c1-3',
          speaker: 'Maya',
          voice: 'Kore',
          text: "If we find any early bugs, we can nip them in the bud this week.",
          ar: 'إذا وجدنا أي أخطاء مبكرة، يمكننا القضاء عليها في مهدها هذا الأسبوع.',
          idiomUsed: 'nip them in the bud',
        },
        {
          id: 'c1-4',
          speaker: 'Daniel',
          voice: 'Puck',
          text: "True. Still, we shouldn't sit on the fence too long, or we'll miss the opportunity.",
          ar: 'صحيح. ومع ذلك، لا ينبغي أن نبقى مترددين طويلاً وإلا ضاعت الفرصة.',
          idiomUsed: 'sit on the fence',
        },
        {
          id: 'c1-5',
          speaker: 'Maya',
          voice: 'Kore',
          text: "You're right. Let's call Sam too and bury the hatchet about last month's argument.",
          ar: 'معك حق. لنتصل بسام أيضاً وندفن خلاف الشهر الماضي.',
          idiomUsed: 'bury the hatchet',
        },
        {
          id: 'c1-6',
          speaker: 'Daniel',
          voice: 'Puck',
          text: "Great idea! Once we're a full team again, I'm ready to take the plunge.",
          ar: 'فكرة رائعة! عندما نعود فريقاً متكاملاً، أنا مستعد لخوض الخطوة الحاسمة.',
          idiomUsed: 'take the plunge',
        },
      ],
    },
    listeningBlanks: [
      { id: 'lb1-1', before: "I don't want to ", answer: 'open a can of worms', after: ' if the schedule is tight.', hintAr: 'فتح باب من المشاكل المعقّدة' },
      { id: 'lb1-2', before: "Let's ", answer: 'take stock of the situation', after: ' before we say yes.', hintAr: 'تقييم الوضع الحالي بدقة' },
      { id: 'lb1-3', before: 'If we find early bugs, we can ', answer: 'nip them in the bud', after: '.', hintAr: 'القضاء عليها في مهدها' },
      { id: 'lb1-4', before: "I'm finally ready to ", answer: 'take the plunge', after: ' and start.', hintAr: 'اتخاذ الخطوة الحاسمة' },
    ],
    grammarFocus: {
      title: 'Possessive & Pronoun Slots Inside Idioms',
      titleAr: 'استخدام الضمائر داخل التعبيرات الاصطلاحية',
      rule: 'Many English idioms keep their verb pattern fixed, while changing only the possessive pronoun (my/your/his/her) or object pronoun (it/them) to match the speaker and topic.',
      ruleAr: 'تحافظ معظم التعبيرات الاصطلاحية على تركيب الفعل ثابتاً، بينما يتغير ضمير الملكية أو المفعول به فقط ليتوافق مع المتكلم والشيء المقصود.',
      comparisons: [
        {
          incorrect: "I think on my foot during meetings.",
          correct: "I think on my feet during meetings.",
          noteEn: 'Idioms keep fixed plural/singular nouns — always feet, never foot.',
          noteAr: 'الكلمات داخل التعبير ثابتة: نقول feet بالجمع دائماً.',
        },
        {
          incorrect: "We must nip the problem on the flower.",
          correct: "We must nip the problem in the bud.",
          noteEn: 'Do not translate or swap fixed imagery (in the bud = before it grows).',
          noteAr: 'لا نبدّل الكلمة المجازية: in the bud ثابتة وتعني في مهدها.',
        },
        {
          incorrect: "She made an amend for her mistake.",
          correct: "She made amends for her mistake.",
          noteEn: 'Always plural amends with the preposition for.',
          noteAr: 'نستخدم دائماً صيغة الجمع amends مع حرف الجر for.',
        },
      ],
      fixes: [
        {
          id: 'gf1-1',
          wrong: 'After hesitating, Omar finally took a swim and opened his café.',
          answer: 'took the plunge',
          options: ['took the plunge', 'sat on the wall', 'ate his book'],
          correctIndex: 0,
          explanationAr: 'التعبير الصحيح لاتخاذ خطوة جريئة بعد تردّد هو take the plunge.',
        },
        {
          id: 'gf1-2',
          wrong: 'Let’s bury the hammer and work together again.',
          answer: 'bury the hatchet',
          options: ['bury the river', 'bury the hatchet', 'bury the card'],
          correctIndex: 1,
          explanationAr: 'التعبير الثابت لإنهاء الخلاف والمصالحة هو bury the hatchet.',
        },
        {
          id: 'gf1-3',
          wrong: 'He got off free-scot without any penalty.',
          answer: 'got off scot-free',
          options: ['got off free', 'got off scot-free', 'went scot-out'],
          correctIndex: 1,
          explanationAr: 'الترتيب الصحيح للكلمة المركّبة هو scot-free.',
        },
      ],
    },
    reading: {
      title: 'A Fresh Start for the Neighborhood Bakery',
      titleAr: 'بداية جديدة لمخبز الحي',
      paragraphs: [
        "When Tariq inherited his uncle's small bakery, he didn't jump in blindly. He spent two quiet weeks taking stock of the situation. Costs were rising, and two longtime bakers had stopped speaking after a heated argument.",
        "Instead of letting small issues grow, Tariq tried to nip every problem in the bud. He invited both bakers for tea, helped them bury the hatchet, and asked for honest ideas about the morning menu. Nobody wanted to sit on the fence anymore.",
        "By Friday morning, Tariq decided to take the plunge and introduce a new whole-grain loaf. Customers lined up down the block, proving that calm planning and quick amends can save even a struggling business.",
      ],
      summaryAr: 'بعد تقييم وضع المخبز بهدوء ومصالحة العاملَين، عالج طارق المشكلات في مهدها وأطلق منتجاً جديداً أنقذ المشروع.',
      glossary: [
        { term: 'take stock of', ar: 'يقيّم الوضع الحالي' },
        { term: 'nip in the bud', ar: 'يقضي عليها في مهدها' },
        { term: 'bury the hatchet', ar: 'يدفن الخلافات ويتصالح' },
        { term: 'sit on the fence', ar: 'يبقى متردداً ومحايداً' },
        { term: 'take the plunge', ar: 'يخوض الخطوة الحاسمة' },
      ],
      questions: [
        {
          id: 'rq1-1',
          prompt: 'What did Tariq do during his first two weeks?',
          options: [
            'He closed the bakery immediately',
            'He reviewed the situation carefully before acting',
            'He moved to a different city',
          ],
          correctIndex: 1,
          explanationAr: 'قام بتقييم الوضع الحالي بعناية (taking stock of the situation).',
        },
        {
          id: 'rq1-2',
          prompt: 'Why did Tariq invite both bakers for tea?',
          options: [
            'To end their disagreement and rebuild teamwork',
            'To sell them the building',
            'To interview new accountants',
          ],
          correctIndex: 0,
          explanationAr: 'لمساعدتهما على دفن الخلافات والمصالحة (bury the hatchet).',
        },
        {
          id: 'rq1-3',
          prompt: 'What does "take the plunge" mean in paragraph 3?',
          options: [
            'To hesitate for another year',
            'To finally commit to a bold new decision',
            'To cancel the menu',
          ],
          correctIndex: 1,
          explanationAr: 'يعني اتخاذ القرار الجريء والمباشرة في التنفيذ.',
        },
      ],
    },
    speaking: {
      title: 'Role-Play: Making a Team Decision',
      titleAr: 'تمثيل أدوار: اتخاذ قرار جماعي',
      scenario: 'Student A wants to launch a new school club immediately. Student B thinks the team should pause and plan first. Reach an agreement together.',
      scenarioAr: 'الطالب (أ) يريد إطلاق نادٍ طلابي جديد فوراً، بينما يرى الطالب (ب) ضرورة التخطيط أولاً. تصلا إلى اتفاق باستخدام تعبيرات الوحدة.',
      prompts: [
        'Use "take stock of the situation" to ask for a quick review.',
        'Warn about a problem using "open a can of worms" or "nip it in the bud."',
        'Close the conversation positively with "take the plunge."',
      ],
      modelLine: "Before we open a can of worms, let's take stock of the situation and make a clear plan.",
      modelLineAr: 'قبل أن نفتح باب المشاكل، دعنا نقيّم الوضع ونضع خطة واضحة.',
    },
    writing: {
      title: 'A Short Advice Email',
      titleAr: 'رسالة نصيحة قصيرة لصديق',
      prompt: 'A friend is debating whether to accept a challenging new job. Write 2–3 natural sentences giving advice using at least two Unit 1 idioms.',
      promptAr: 'صديقك متردّد في قبول وظيفة جديدة مليئة بالتحديات. اكتب جملتين إلى ثلاث نصائح باستخدام تعبيرين من الوحدة الأولى.',
      starter: "Don't sit on the fence too long—take stock of the situation, and if it fits your goals, ",
      requiredIdioms: ['sit on the fence', 'take stock of the situation', 'take the plunge'],
    },
  },

  ch2: {
    chapterId: 'ch2',
    theme: UNIT_THEMES.ch2,
    goals: [
      { en: 'Describe competition, teamwork, and winning fairly', ar: 'وصف المنافسة والتفوّق والعمل الجماعي بأسلوب طبيعي' },
      { en: 'Talk about hard work, stamina, and avoiding burnout', ar: 'الحديث عن الجهد والمثابرة وتجنّب الإرهاق الشديد' },
      { en: 'Encourage others and talk about luck and timing', ar: 'تحفيز الآخرين والتعبير عن الحظ والتوقيت المناسب' },
    ],
    snapshot: {
      title: 'What Keeps You Going Under Pressure?',
      titleAr: 'ما الذي يدفعك للاستمرار تحت الضغط؟',
      intro: 'Think about the last big exam, race, or deadline you faced.',
      introAr: 'تذكّر آخر اختبار أو مشروع كبير واجهته تحت ضغط الوقت.',
      items: [
        { en: 'I stay up late studying before a major test.', ar: 'أسهر طويلاً للمذاكرة قبل الاختبارات المهمة.' },
        { en: 'I always check the small final details before submitting.', ar: 'أحرص دائماً على مراجعة اللمسات الأخيرة قبل التسليم.' },
        { en: 'Friendly encouragement motivates me to do better.', ar: 'التشجيع الإيجابي يحفّزني لأداء أفضل.' },
        { en: 'I know when to pause instead of exhausting myself.', ar: 'أعرف متى أستريح بدلاً من إرهاق نفسي.' },
      ],
      question: 'When is it smart to go the extra mile, and when should you rest?',
      questionAr: 'متى يكون من الذكاء بذل جهد إضافي، ومتى يجب أن تأخذ قسطاً من الراحة؟',
    },
    conversation: {
      title: 'Ready for the Finals?',
      titleAr: 'مستعدون للنهائيات؟',
      setting: 'Coach Sara checks in with Omar after a tough library study session.',
      settingAr: 'تطمئن سارة على عمر بعد جلسة مراجعة مكثفة في المكتبة.',
      lines: [
        {
          id: 'c2-1',
          speaker: 'Sara',
          voice: 'Kore',
          text: "Omar, you look exhausted! Have you been burning the candle at both ends all week?",
          ar: 'عمر، تبدو مرهقاً! هل كنت تسهر وتستيقظ مبكراً طوال الأسبوع؟',
          idiomUsed: 'burning the candle at both ends',
        },
        {
          id: 'c2-2',
          speaker: 'Omar',
          voice: 'Charon',
          text: "A little bit. We're going toe-to-toe with the top team in tomorrow's debate.",
          ar: 'قليلاً نعم. سنواجه أقوى فريق وجهاً لوجه في مناظرة الغد.',
          idiomUsed: 'going toe-to-toe',
        },
        {
          id: 'c2-3',
          speaker: 'Sara',
          voice: 'Kore',
          text: "I admire how you always go the extra mile, but remember to sleep tonight.",
          ar: 'يعجبني أنك تبذل دائماً جهداً إضافياً، لكن تذكّر أن تنام الليلة.',
          idiomUsed: 'go the extra mile',
        },
        {
          id: 'c2-4',
          speaker: 'Omar',
          voice: 'Charon',
          text: "Thanks—your feedback always spurs me on. We just need to put the finishing touches on our slides.",
          ar: 'شكراً، ملاحظاتك تحفّزني دائماً. بقي فقط وضع اللمسات الأخيرة على العرض.',
          idiomUsed: 'spurs me on',
        },
        {
          id: 'c2-5',
          speaker: 'Sara',
          voice: 'Kore',
          text: "Well, with this preparation, you might win hands down!",
          ar: 'بهذا الاستعداد، قد تفوزون بسهولة تامة!',
          idiomUsed: 'win hands down',
        },
      ],
    },
    listeningBlanks: [
      { id: 'lb2-1', before: 'He has been ', answer: 'burning the candle at both ends', after: ' all week.', hintAr: 'إرهاق النفس بالسهر والاستيقاظ المبكر' },
      { id: 'lb2-2', before: 'Our team is ', answer: 'going toe-to-toe', after: ' with the champions.', hintAr: 'التنافس وجهاً لوجه بندّية' },
      { id: 'lb2-3', before: 'She always chooses to ', answer: 'go the extra mile', after: ' for her students.', hintAr: 'بذل جهد إضافي يفوق المطلوب' },
      { id: 'lb2-4', before: 'We only need to put the ', answer: 'finishing touches', after: ' on the slides.', hintAr: 'اللمسات الأخيرة' },
    ],
    grammarFocus: {
      title: 'Separable vs. Fixed Verb Idioms',
      titleAr: 'التعبيرات الثابتة مقابل القابلة للفصل',
      rule: 'In some action idioms, the object fits directly inside the phrase (spur someone on). In others, the entire idiom stays glued together (go the extra mile).',
      ruleAr: 'في بعض التعبيرات الفعلية يأتي المفعول به في المنتصف (spur someone on)، بينما تبقى تعبيرات أخرى متماسكة دون فصل (go the extra mile).',
      comparisons: [
        {
          incorrect: 'The team won hand down.',
          correct: 'The team won hands down.',
          noteEn: 'Always plural hands — never singular hand.',
          noteAr: 'نستخدم الجمع hands دائماً.',
        },
        {
          incorrect: 'Her coach spurred on her to win.',
          correct: 'Her coach spurred her on to win.',
          noteEn: 'Pronouns (me, you, her, him, them) always sit between spur and on.',
          noteAr: 'الضمير يأتي بين spur و on.',
        },
        {
          incorrect: 'My old laptop gave the ghost up.',
          correct: 'My old laptop gave up the ghost.',
          noteEn: 'Keep give up the ghost in exact fixed word order.',
          noteAr: 'يبقى التعبير ثابتاً دون تغيير ترتيب كلماته.',
        },
      ],
      fixes: [
        {
          id: 'gf2-1',
          wrong: 'Our team won hand-up because we practiced twice a day.',
          answer: 'won hands down',
          options: ['won hands down', 'went hands off', 'lost hands out'],
          correctIndex: 0,
          explanationAr: 'التعبير الصحيح للفوز السهل هو win hands down.',
        },
        {
          id: 'gf2-2',
          wrong: 'She burned the lamp from both sides preparing for finals.',
          answer: 'burned the candle at both ends',
          options: ['lit the lamp twice', 'burned the candle at both ends', 'blew out the candle'],
          correctIndex: 1,
          explanationAr: 'نقول burn the candle at both ends.',
        },
        {
          id: 'gf2-3',
          wrong: 'The printer stopped forever; it gave off the spirit.',
          answer: 'gave up the ghost',
          options: ['gave up the ghost', 'gave off the wind', 'gave in the lamp'],
          correctIndex: 0,
          explanationAr: 'لتعطّل الأجهزة نهائياً نستخدم give up the ghost.',
        },
      ],
    },
    reading: {
      title: 'How One Study Group Won the Science Fair',
      titleAr: 'كيف فازت مجموعة الدراسة بمعرض العلوم',
      paragraphs: [
        "Two weeks before the university science fair, Nadia's team felt behind schedule. Their old 3D printer had suddenly given up the ghost, and everyone was tempted to call it quits.",
        "Instead, Nadia spurred her teammates on. Rather than burning the candle at both ends every night, they split the project into small morning tasks and went the extra mile on testing their final model.",
        "On competition day, they went toe-to-toe with twelve experienced teams. Because every detail had polished finishing touches, the judges praised their clarity—and Nadia's team won hands down.",
      ],
      summaryAr: 'رغم تعطّل الطابعة، حفّزت نادية فريقها ووزّعت المهام بذكاء وبذلت جهداً إضافياً ففاز الفريق بالمركز الأول بسهولة.',
      glossary: [
        { term: 'give up the ghost', ar: 'يتعطّل نهائياً' },
        { term: 'spur someone on', ar: 'يحفّز ويشجّع' },
        { term: 'go the extra mile', ar: 'يبذل جهداً إضافياً' },
        { term: 'go toe-to-toe', ar: 'يتنافس بندّية' },
        { term: 'win hands down', ar: 'يفوز بسهولة تامة' },
      ],
      questions: [
        {
          id: 'rq2-1',
          prompt: 'What went wrong with the team’s equipment?',
          options: ['Their laptop vanished', 'Their 3D printer broke down completely', 'The electricity went out'],
          correctIndex: 1,
          explanationAr: 'تعطّلت الطابعة ثلاثية الأبعاد نهائياً (given up the ghost).',
        },
        {
          id: 'rq2-2',
          prompt: 'How did the team avoid exhaustion?',
          options: ['By splitting tasks into morning sessions', 'By skipping the fair', 'By staying awake all night'],
          correctIndex: 0,
          explanationAr: 'قسّموا المهام إلى جلسات صباحية بدلاً من إرهاق أنفسهم.',
        },
        {
          id: 'rq2-3',
          prompt: 'How easily did Nadia’s team win?',
          options: ['They lost in the first round', 'They won easily by a wide margin', 'They tied for last place'],
          correctIndex: 1,
          explanationAr: 'فازوا بسهولة تامة (won hands down).',
        },
      ],
    },
    speaking: {
      title: 'Role-Play: Pep Talk Before an Exam',
      titleAr: 'تمثيل أدوار: تشجيع قبل الاختبار',
      scenario: 'Your friend has been studying non-stop and feels nervous about competing tomorrow. Give a calm, encouraging pep talk.',
      scenarioAr: 'صديقك أرهق نفسه بالمذاكرة ويشعر بالتوتر قبل المنافسة غداً. شجّعه بنبرة إيجابية مستخدماً تعبيرات الوحدة.',
      prompts: [
        'Warn them not to "burn the candle at both ends."',
        'Remind them they already "went the extra mile."',
        'Tell them you know they can "hold their own" or "win hands down."',
      ],
      modelLine: "You've already gone the extra mile, so get some rest instead of burning the candle at both ends.",
      modelLineAr: 'لقد بذلت جهداً إضافياً بالفعل، لذا ارتح الآن بدلاً من إرهاق نفسك.',
    },
    writing: {
      title: 'My Proud Achievement',
      titleAr: 'إنجاز أفتخر به',
      prompt: 'Describe a time you worked hard on a school or personal project using at least two Unit 2 idioms.',
      promptAr: 'اكتب عن موقف بذلت فيه جهداً كبيراً لإنجاز مشروع أو هدف باستخدام تعبيرين من الوحدة الثانية.',
      starter: 'At first the project looked difficult, but my friends spurred me on to ',
      requiredIdioms: ['go the extra mile', 'spurred me on', 'finishing touches'],
    },
  },

  ch3: {
    chapterId: 'ch3',
    theme: UNIT_THEMES.ch3,
    goals: [
      { en: 'Express calm, stress, recovery, and emotional state naturally', ar: 'التعبير عن الهدوء والتوتر والتعافي والمشاعر بدقة' },
      { en: 'Use common body idioms (head, hands, heart, feet, hair)', ar: 'استخدام تعبيرات الجسد الشائعة في المحادثة اليومية' },
      { en: 'Use vivid bird, animal, and weather expressions accurately', ar: 'توظيف تعبيرات الطيور والحيوانات والطقس في مواقف حقيقية' },
    ],
    snapshot: {
      title: 'How Do You Recharge After a Long Week?',
      titleAr: 'كيف تستعيد نشاطك بعد أسبوع طويل؟',
      intro: 'Match each feeling below with what helps you feel better.',
      introAr: 'تأمّل المواقف التالية وما يساعدك على استعادة هدوئك ونشاطك.',
      items: [
        { en: 'When work piles up, I pause to keep a cool head.', ar: 'عندما تتراكم المهام، أتوقف لأحافظ على هدوئي.' },
        { en: 'On weekends, I love to let my hair down with family.', ar: 'في عطلة نهاية الأسبوع أحب الاسترخاء مع عائلتي.' },
        { en: 'When I catch a cold, I rest until I am on the mend.', ar: 'عندما أمرض، أرتاح حتى أبدأ بالتعافي.' },
        { en: 'I combine errands to kill two birds with one stone.', ar: 'أجمع مهامي معاً لأنجز هدفين بعمل واحد.' },
      ],
      question: 'Which English body idiom sounds most similar to an expression in Arabic?',
      questionAr: 'أيّ تعبير من تعبيرات الجسد الإنجليزية يشبه تعبيراً في اللغة العربية؟',
    },
    conversation: {
      title: 'Back on Your Feet!',
      titleAr: 'عدت إلى نشاطك!',
      setting: 'Layla meets her friend Hana in the park right after a light morning rain.',
      settingAr: 'تلتقي ليلى بصديقتها هناء في الحديقة بعد مطر الصباح الخفيف.',
      lines: [
        {
          id: 'c3-1',
          speaker: 'Layla',
          voice: 'Kore',
          text: "Hana! You look so much better today. Are you finally on the mend?",
          ar: 'هناء! تبدين أفضل بكثير اليوم. هل أنتِ في طريق التعافي أخيراً؟',
          idiomUsed: 'on the mend',
        },
        {
          id: 'c3-2',
          speaker: 'Hana',
          voice: 'Zephyr',
          text: "Yes! Last week I felt under the weather, but resting really helped.",
          ar: 'نعم! الأسبوع الماضي شعرت بتوعّك خفيف، لكن الراحة ساعدتني كثيراً.',
          idiomUsed: 'under the weather',
        },
        {
          id: 'c3-3',
          speaker: 'Layla',
          voice: 'Kore',
          text: "How's your new job? I know starting somewhere new isn't easy.",
          ar: 'كيف هو عملك الجديد؟ أعلم أن البداية في مكان جديد ليست سهلة.',
        },
        {
          id: 'c3-4',
          speaker: 'Hana',
          voice: 'Zephyr',
          text: "Honestly, I'm starting to find my feet. Keeping a cool head during busy hours helps a lot.",
          ar: 'بصراحة، بدأت أتأقلم وأكتسب الثقة. الحفاظ على الهدوء وقت الزحام يساعد جداً.',
          idiomUsed: 'find my feet',
        },
        {
          id: 'c3-5',
          speaker: 'Layla',
          voice: 'Kore',
          text: "Let's grab coffee and stop by the bookstore—we can kill two birds with one stone!",
          ar: 'لنأخذ قهوة ونمرّ بالمكتبة — نضرب عصفورين بحجر واحد!',
          idiomUsed: 'kill two birds with one stone',
        },
        {
          id: 'c3-6',
          speaker: 'Hana',
          voice: 'Zephyr',
          text: "Sounds perfect. I definitely need to let my hair down this afternoon.",
          ar: 'يبدو رائعاً. أحتاج فعلاً للاسترخاء والاستمتاع بعد ظهر اليوم.',
          idiomUsed: 'let my hair down',
        },
      ],
    },
    listeningBlanks: [
      { id: 'lb3-1', before: 'After resting all weekend, she is finally ', answer: 'on the mend', after: '.', hintAr: 'في طريق التعافي والتحسّن' },
      { id: 'lb3-2', before: 'I felt a bit ', answer: 'under the weather', after: ' yesterday morning.', hintAr: 'متوعّك أو غير مرتاح صحياً' },
      { id: 'lb3-3', before: 'In her new job, she is starting to ', answer: 'find her feet', after: '.', hintAr: 'التأقلم واكتساب الثقة' },
      { id: 'lb3-4', before: 'We can ', answer: 'kill two birds with one stone', after: ' by visiting both places.', hintAr: 'تحقيق هدفين بعمل واحد' },
    ],
    grammarFocus: {
      title: 'Body Idioms: Singular vs. Plural & Articles',
      titleAr: 'المفرد والجمع وأداة التعريف في تعبيرات الجسد',
      rule: 'Pay close attention to articles (a / the) and plural nouns in body and animal idioms. Even small changes alter the natural rhythm native speakers expect.',
      ruleAr: 'انتبه جيداً لأدوات التعريف والمفرد والجمع في تعبيرات الجسد والحيوانات لأن أي تغيير يبدو غير طبيعي للمتحدث الأصلي.',
      comparisons: [
        {
          incorrect: 'I always keep cool head in emergencies.',
          correct: 'I always keep a cool head in emergencies.',
          noteEn: 'Include the article a before cool head.',
          noteAr: 'لا ننسى أداة النكرة a قبل cool head.',
        },
        {
          incorrect: 'My hands are tie because of the policy.',
          correct: 'My hands are tied because of the policy.',
          noteEn: 'Use the past participle tied (or have my hands tied).',
          noteAr: 'نستخدم اسم المفعول tied دائماً.',
        },
        {
          incorrect: 'I am on a mend after the flu.',
          correct: 'I am on the mend after the flu.',
          noteEn: 'Always the mend, never a mend.',
          noteAr: 'نقول دائماً on the mend بأداة التعريف the.',
        },
      ],
      fixes: [
        {
          id: 'gf3-1',
          wrong: 'She stayed calm and kept cold head during the power cut.',
          answer: 'kept a cool head',
          options: ['kept a cool head', 'kept cold brain', 'kept ice ears'],
          correctIndex: 0,
          explanationAr: 'التعبير الطبيعي هو keep a cool head.',
        },
        {
          id: 'gf3-2',
          wrong: 'He finally let his shirt down and relaxed at the picnic.',
          answer: 'let his hair down',
          options: ['let his shoes down', 'let his hair down', 'let his hands drop'],
          correctIndex: 1,
          explanationAr: 'للاسترخاء والاستمتاع بحرية نقول let one’s hair down.',
        },
        {
          id: 'gf3-3',
          wrong: 'By cycling to work, I save money and exercise—two cats with one stone.',
          answer: 'two birds with one stone',
          options: ['two birds with one stone', 'two dogs in a park', 'two ducks in a row'],
          correctIndex: 0,
          explanationAr: 'المثل الصحيح هو kill two birds with one stone.',
        },
      ],
    },
    reading: {
      title: 'Calm in the Storm: Advice from a Clinic Nurse',
      titleAr: 'الهدوء وسط العاصفة: نصيحة ممرضة',
      paragraphs: [
        "Every winter, our neighborhood clinic gets crowded with people feeling under the weather. Nurse Amal reminds every new trainee that keeping a cool head matters even more than working fast.",
        "When Amal first started ten years ago, she wondered if she would ever find her feet. At times her hands were tied by strict hospital rules, and long shifts left her completely drained.",
        "Now she tells new nurses a simple rule: take care of patients gently, kill two birds with one stone by organizing supplies early, and always let your hair down on your day off so you return refreshed.",
      ],
      summaryAr: 'تنصح الممرضة أمل المتدربين بالحفاظ على الهدوء، تنظيم العمل بذكاء، والراحة في أيام الإجازة للحفاظ على العطاء.',
      glossary: [
        { term: 'under the weather', ar: 'يشعر بتوعّك خفيف' },
        { term: 'keep a cool head', ar: 'يحافظ على هدوئه' },
        { term: 'find one’s feet', ar: 'يتكيّف ويكتسب الثقة' },
        { term: 'hands are tied', ar: 'مقيّد الصلاحية' },
        { term: 'let one’s hair down', ar: 'يسترخي ويستمتع بحرية' },
      ],
      questions: [
        {
          id: 'rq3-1',
          prompt: 'What does Nurse Amal say matters most during busy winter days?',
          options: ['Staying calm under pressure', 'Working as loudly as possible', 'Skipping breaks'],
          correctIndex: 0,
          explanationAr: 'الحفاظ على الهدوء (keeping a cool head) هو الأهم.',
        },
        {
          id: 'rq3-2',
          prompt: 'What limited Amal when she was a new nurse?',
          options: ['Strict rules she could not change', 'Lack of coffee', 'Rainy weekends'],
          correctIndex: 0,
          explanationAr: 'كانت يداها مقيّدتين بالقواعد الصارمة (hands were tied).',
        },
        {
          id: 'rq3-3',
          prompt: 'Why should nurses let their hair down on days off?',
          options: ['To relax and come back energized', 'To work longer shifts', 'To move away'],
          correctIndex: 0,
          explanationAr: 'للاسترخاء والعودة بنشاط متجدّد.',
        },
      ],
    },
    speaking: {
      title: 'Role-Play: Checking on a Friend',
      titleAr: 'تمثيل أدوار: الاطمئنان على صديق',
      scenario: 'A classmate missed two days because they felt sick. Ask how they are doing and invite them to relax after finishing homework together.',
      scenarioAr: 'غاب زميلك يومين بسبب وعكة صحية. اطمئن عليه واقترح إنجاز الواجب معاً ثم الاسترخاء.',
      prompts: [
        'Ask if they are "on the mend" after feeling "under the weather."',
        'Offer to "kill two birds with one stone" by reviewing notes over lunch.',
        'Encourage them to "let their hair down" afterward.',
      ],
      modelLine: "Glad you're on the mend! Let's review notes over lunch and kill two birds with one stone.",
      modelLineAr: 'سعيد أنك في طريق التعافي! لنراجع الملاحظات مع الغداء وننجز أمرين معاً.',
    },
    writing: {
      title: 'My Stress-Relief Habit',
      titleAr: 'عادتي للتخلّص من التوتر',
      prompt: 'Write 2–3 sentences about how you stay calm during exam week using at least two Unit 3 idioms.',
      promptAr: 'اكتب جملتين أو ثلاث عن طريقتك في الحفاظ على هدوئك أثناء أسبوع الاختبارات باستخدام تعبيرين من الوحدة الثالثة.',
      starter: 'During exam week, I try to keep a cool head by ',
      requiredIdioms: ['keep a cool head', 'find my feet', 'on the mend'],
    },
  },

  ch4: {
    chapterId: 'ch4',
    theme: UNIT_THEMES.ch4,
    goals: [
      { en: 'Use vivid nature, fire, water, and plant idioms in context', ar: 'استخدام تعبيرات الطبيعة والنار والماء والنباتات بدقة' },
      { en: 'Master food, clothing, and everyday object metaphors', ar: 'إتقان استعارات الطعام والملابس والأشياء اليومية' },
      { en: 'Apply classic proverbs and wisdom idioms in real discussions', ar: 'توظيف الأمثال والحكم الإنجليزية الشائعة في النقاش' },
    ],
    snapshot: {
      title: 'Everyday Objects With Surprising Meanings',
      titleAr: 'أشياء يومية بمعانٍ مجازية مدهشة',
      intro: 'Many English idioms come straight from kitchens, gardens, and homes.',
      introAr: 'كثير من التعبيرات الإنجليزية مشتقة من المطبخ والحديقة والمنزل اليومي.',
      items: [
        { en: '“Roll up your sleeves” comes from preparing to wash or work hard.', ar: '«شمّر عن سواعدك» — الاستعداد للعمل الجاد.' },
        { en: '“Fill someone’s shoes” means stepping into their role.', ar: '«تولّي دور شخص آخر ومهامه بكفاءة».' },
        { en: '“Sour grapes” comes from a classic story about pretending not to care.', ar: 'الادعاء بعدم الرغبة فيما نعجز عنه.' },
        { en: '“Rome wasn’t built in a day” reminds us great work takes patience.', ar: 'الإنجازات العظيمة تحتاج صبراً ووقتاً.' },
      ],
      question: 'Which kitchen or home proverb exists in both Arabic and English?',
      questionAr: 'أيّ مثل عن المنزل أو الطعام يتشابه مع مثل عربي تعرفه؟',
    },
    conversation: {
      title: 'Moving Into a New Apartment',
      titleAr: 'الانتقال إلى شقة جديدة',
      setting: 'Adam welcomes his cousin Karim over for tea and home-baked bread.',
      settingAr: 'يرحّب آدم بابن عمه كريم في منزله الجديد على الشاي والخبز الطازج.',
      lines: [
        {
          id: 'c4-1',
          speaker: 'Adam',
          voice: 'Puck',
          text: "Come on in, Karim—make yourself at home! Thanks for helping me move yesterday.",
          ar: 'تفضّل يا كريم، اعتبر البيت بيتك! شكراً لمساعدتك لي أمس في النقل.',
          idiomUsed: 'make yourself at home',
        },
        {
          id: 'c4-2',
          speaker: 'Karim',
          voice: 'Charon',
          text: "Of course! We just rolled up our sleeves and finished before dinner.",
          ar: 'بكل سرور! شمّرنا عن سواعدنا وأنهينا كل شيء قبل العشاء.',
          idiomUsed: 'rolled up our sleeves',
        },
        {
          id: 'c4-3',
          speaker: 'Adam',
          voice: 'Puck',
          text: "I still have a few boxes to unpack, so I'm on the home stretch now.",
          ar: 'بقي عندي بضعة صناديق فقط، يعني أنا في الأمتار الأخيرة الآن.',
          idiomUsed: 'on the home stretch',
        },
        {
          id: 'c4-4',
          speaker: 'Karim',
          voice: 'Charon',
          text: "Don't rush it—Rome wasn't built in a day! And hey, don't forget to check the leaky faucet.",
          ar: 'لا تستعجل، روما لم تُبنَ في يوم واحد! ولا تنسَ تفحّص الصنبور المسرّب.',
          idiomUsed: "Rome wasn't built in a day",
        },
        {
          id: 'c4-5',
          speaker: 'Adam',
          voice: 'Puck',
          text: "Ha, that's the elephant in the room. I'll call the plumber tomorrow morning!",
          ar: 'هاها، هذه هي المشكلة الواضحة التي نتجاهلها. سأتصل بالسباك صباح الغد!',
          idiomUsed: 'the elephant in the room',
        },
      ],
    },
    listeningBlanks: [
      { id: 'lb4-1', before: 'Please come in and ', answer: 'make yourself at home', after: '.', hintAr: 'اشعر بالراحة وكأنك في بيتك' },
      { id: 'lb4-2', before: 'We ', answer: 'rolled up our sleeves', after: ' and painted the whole room.', hintAr: 'استعددنا للعمل الجاد' },
      { id: 'lb4-3', before: 'No need to rush—', answer: "Rome wasn't built in a day", after: '.', hintAr: 'الإنجازات الكبيرة تحتاج وقتاً وصبراً' },
      { id: 'lb4-4', before: "We finally discussed ", answer: 'the elephant in the room', after: '.', hintAr: 'المشكلة الواضحة المتجاهَلة' },
    ],
    grammarFocus: {
      title: 'Literal vs. Idiomatic Meaning in Proverbs',
      titleAr: 'المعنى الحرفي مقابل المعنى المجازي في الأمثال',
      rule: 'Food, nature, and object idioms almost never describe real food or objects. Look for the hidden emotional or practical meaning inside the sentence context.',
      ruleAr: 'تعبيرات الطعام والطبيعة والأشياء لا تقصد الشيء الحقيقي غالباً؛ بل ابحث عن الدلالة الشعورية أو العملية في سياق الجملة.',
      comparisons: [
        {
          incorrect: 'We have a bigger fish to cook today.',
          correct: 'We have bigger fish to fry today.',
          noteEn: 'Always fry (not cook) and usually plural fish.',
          noteAr: 'الفعل الثابت هو fry وليس cook.',
        },
        {
          incorrect: "Don't cry over spilled water.",
          correct: "Don't cry over spilled milk.",
          noteEn: 'Classic proverb uses milk (note: UK spells spilt, US spells spilled).',
          noteAr: 'المثل الإنجليزي يقول milk (الحليب) وليس water.',
        },
        {
          incorrect: 'He couldn’t see the forest for the grass.',
          correct: "He couldn't see the wood for the trees.",
          noteEn: 'US also says "see the forest for the trees."',
          noteAr: 'الأمريكية تستخدم forest والبريطانية wood مع trees.',
        },
      ],
      fixes: [
        {
          id: 'gf4-1',
          wrong: 'I cannot argue about the typo now; I have bigger fish to bake.',
          answer: 'bigger fish to fry',
          options: ['bigger fish to fry', 'bigger meat to cut', 'bigger soup to stir'],
          correctIndex: 0,
          explanationAr: 'التعبير الصحيح يعني لديّ مهام أهم بكثير: have bigger fish to fry.',
        },
        {
          id: 'gf4-2',
          wrong: 'After our director retired, it was hard to fill her coat.',
          answer: 'fill her shoes',
          options: ['fill her bag', 'fill her shoes', 'fill her plate'],
          correctIndex: 1,
          explanationAr: 'لتولّي دور شخص آخر نقول fill someone’s shoes.',
        },
        {
          id: 'gf4-3',
          wrong: 'Let sleeping cats lie so we do not reopen old arguments.',
          answer: 'Let sleeping dogs lie',
          options: ['Let sleeping dogs lie', 'Let quiet birds sit', 'Let old horses run'],
          correctIndex: 0,
          explanationAr: 'المثل الصحيح هو Let sleeping dogs lie.',
        },
      ],
    },
    reading: {
      title: 'Building a Community Garden Together',
      titleAr: 'بناء حديقة الحيّ معاً',
      paragraphs: [
        "When the empty lot behind Oak Street filled with weeds, neighbors used to talk around it—nobody wanted to point out the elephant in the room. Finally, Mrs. Huda invited everyone to her table for warm tea and fresh bread.",
        "She reminded them that Rome wasn't built in a day. If everyone simply rolled up their sleeves for two Saturday mornings, they could transform the lot into a shady garden with herbs and fruit trees.",
        "At first, two critics called the idea sour grapes, saying it wouldn't last. Yet once the first flowers bloomed, everyone felt welcome—and Mrs. Huda's table became a symbol of patience and shared pride.",
      ],
      summaryAr: 'حوّل سكان الحي أرضاً مهملة إلى حديقة جميلة بعد أن بادروا بالعمل الجماعي وصبروا حتى أثمر الجهد.',
      glossary: [
        { term: 'the elephant in the room', ar: 'المشكلة الواضحة المتجاهَلة' },
        { term: "Rome wasn't built in a day", ar: 'الأعمال العظيمة تحتاج صبراً' },
        { term: 'roll up one’s sleeves', ar: 'يشمّر عن ساعديه للعمل' },
        { term: 'sour grapes', ar: 'ذمّ ما لا يمكن الوصول إليه' },
      ],
      questions: [
        {
          id: 'rq4-1',
          prompt: 'What was "the elephant in the room" on Oak Street?',
          options: ['A broken bicycle', 'An overgrown empty lot everyone avoided discussing', 'A noisy rooster'],
          correctIndex: 1,
          explanationAr: 'الأرض المهملة المليئة بالأعشاب التي تجنّب الجميع ذكرها.',
        },
        {
          id: 'rq4-2',
          prompt: 'Why did Mrs. Huda say "Rome wasn’t built in a day"?',
          options: [
            'To show the project takes patience and steady steps',
            'To cancel the garden idea',
            'To talk about ancient history',
          ],
          correctIndex: 0,
          explanationAr: 'لتذكير الجيران أن الإنجازات الكبيرة تحتاج وقتاً وصبراً.',
        },
        {
          id: 'rq4-3',
          prompt: 'How did the neighbors solve the problem?',
          options: [
            'They moved to a new neighborhood',
            'They worked together over two Saturday mornings',
            'They waited for rain',
          ],
          correctIndex: 1,
          explanationAr: 'تعاونوا وشمّروا عن سواعدهم في صباحي سبت متتاليين.',
        },
      ],
    },
    speaking: {
      title: 'Role-Play: Welcoming a Guest',
      titleAr: 'تمثيل أدوار: الترحيب بضيف',
      scenario: 'Your classmate visits your home for a group project. Welcome them warmly, then agree on a realistic schedule.',
      scenarioAr: 'يزورك زميلك للعمل على مشروع جماعي. رحّب به بدفء ثم ضعا خطة واقعية هادئة.',
      prompts: [
        'Start with "Make yourself at home!"',
        'Use "roll up our sleeves" to start working.',
        'Remind your partner that "Rome wasn’t built in a day."',
      ],
      modelLine: "Please make yourself at home! Let's roll up our sleeves—Rome wasn't built in a day.",
      modelLineAr: 'اعتبر البيت بيتك! لنشمّر عن سواعدنا، فالأعمال الكبيرة تحتاج صبراً.',
    },
    writing: {
      title: 'A Proverb That Inspires Me',
      titleAr: 'مثل إنجليزي يلهمني',
      prompt: 'Pick one proverb from Unit 4 (like "Rome wasn’t built in a day" or "Let sleeping dogs lie") and explain in 2–3 sentences how it applies to your life.',
      promptAr: 'اختر مثلاً من الوحدة الرابعة واشرح في جملتين أو ثلاث كيف ينطبق على حياتك.',
      starter: 'My favorite saying from this unit is "Rome wasn’t built in a day" because ',
      requiredIdioms: ["Rome wasn't built in a day", 'roll up my sleeves'],
    },
  },

  ch5: {
    chapterId: 'ch5',
    theme: UNIT_THEMES.ch5,
    goals: [
      { en: 'Recognize key differences between British, American & Australian idioms', ar: 'التمييز بين التعبيرات البريطانية والأمريكية والأسترالية' },
      { en: 'Use modern digital slang alongside classic & literary expressions', ar: 'استخدام التعبيرات المعاصرة والكلاسيكية والأدبية بذكاء' },
      { en: 'Interpret music, sea, and formal idioms for B2 fluency', ar: 'فهم تعبيرات الموسيقى والبحر والتعبيرات الرسمية المتقدمة' },
    ],
    snapshot: {
      title: 'One Language, Many Englishes',
      titleAr: 'لغة واحدة ولهجات عالمية متعددة',
      intro: 'Speakers in New York, London, and Sydney all use vivid idioms—sometimes with different words!',
      introAr: 'يستخدم المتحدثون في نيويورك ولندن وسيدني تعبيرات رائعة تختلف أحياناً حسب المنطقة.',
      items: [
        { en: '🇺🇸 American: "Cut to the chase" — get straight to the point.', ar: 'أمريكي: الدخول مباشرة في صلب الموضوع.' },
        { en: '🇬🇧 British: "At sixes and sevens" — completely confused.', ar: 'بريطاني: في حالة فوضى وارتباك.' },
        { en: '🌐 Modern: "Go viral" — spread fast across social media.', ar: 'معاصر: ينتشر بسرعة واسعة عبر الإنترنت.' },
        { en: '⚓ Sea Idiom: "On an even keel" — calm, stable, and balanced.', ar: 'بحري: مستقر ومتوازن من جديد.' },
      ],
      question: 'Where do you most often hear new English slang: movies, podcasts, or social media?',
      questionAr: 'أين تسمع التعبيرات الإنجليزية الجديدة أكثر: الأفلام أم البودكاست أم التواصل الاجتماعي؟',
    },
    conversation: {
      title: 'Campus Podcast Goes Viral',
      titleAr: 'بودكاست الجامعة ينتشر بسرعة',
      setting: 'Friends Ben (US), Chloe (UK), and Mei chat on the library terrace after class.',
      settingAr: 'يتحدث بن وكلوي ومي في شرفة المكتبة عن نجاح حلقتهم الجديدة.',
      lines: [
        {
          id: 'c5-1',
          speaker: 'Ben',
          voice: 'Puck',
          text: "Okay, I'll cut to the chase: our campus podcast episode just went viral overnight!",
          ar: 'حسناً، سأدخل مباشرة في الموضوع: حلقة البودكاست الخاصة بنا انتشرت بسرعة طوال الليل!',
          idiomUsed: 'cut to the chase',
        },
        {
          id: 'c5-2',
          speaker: 'Chloe',
          voice: 'Kore',
          text: "Are you taking the mickey? We only uploaded it yesterday afternoon!",
          ar: 'هل تمزح معي؟ لقد رفعناها بالأمس بعد الظهر فقط!',
          idiomUsed: 'taking the mickey',
        },
        {
          id: 'c5-3',
          speaker: 'Mei',
          voice: 'Zephyr',
          text: "No joke! My inbox is at sixes and sevens with interview requests. It's a real double-edged sword.",
          ar: 'لا مزاح! بريدي في حالة فوضى من طلبات المقابلات. إنه فعلاً سلاح ذو حدّين.',
          idiomUsed: 'double-edged sword',
        },
        {
          id: 'c5-4',
          speaker: 'Ben',
          voice: 'Puck',
          text: "Well, we stepped up to the plate when the first guest canceled—glad we didn't blow our own trumpet either.",
          ar: 'حسناً، تحمّلنا المسؤولية عندما اعتذر الضيف الأول — وسعيد أننا لم نتفاخر بأنفسنا أيضاً.',
          idiomUsed: 'stepped up to the plate',
        },
        {
          id: 'c5-5',
          speaker: 'Chloe',
          voice: 'Kore',
          text: "Let's keep our schedule on an even keel before next week's exams.",
          ar: 'دعنا نحافظ على توازن جدولنا واستقراره قبل اختبارات الأسبوع القادم.',
          idiomUsed: 'on an even keel',
        },
      ],
    },
    listeningBlanks: [
      { id: 'lb5-1', before: "Let's ", answer: 'cut to the chase', after: ' and share the news.', hintAr: 'الدخول مباشرة في صلب الموضوع' },
      { id: 'lb5-2', before: 'Our short video unexpectedly ', answer: 'went viral', after: '.', hintAr: 'انتشر بسرعة كبيرة عبر الإنترنت' },
      { id: 'lb5-3', before: 'Fame can be a ', answer: 'double-edged sword', after: '.', hintAr: 'سلاح ذو حدّين' },
      { id: 'lb5-4', before: 'After months of chaos, life is back ', answer: 'on an even keel', after: '.', hintAr: 'مستقر ومتوازن' },
    ],
    grammarFocus: {
      title: 'Formal vs. Informal Register Check',
      titleAr: 'التمييز بين الأسلوب الرسمي وغير الرسمي',
      rule: 'Modern slang idioms ("go viral", "spill the tea") shine in casual chats and social media. Literary and classic idioms ("a paper tiger", "a red herring", "on an even keel") fit essays, journalism, and formal presentations.',
      ruleAr: 'التعبيرات المعاصرة تناسب المحادثات الودّية، بينما تناسب التعبيرات الكلاسيكية والأدبية المقالات والعروض الأكاديمية والصحافة.',
      comparisons: [
        {
          incorrect: 'The CEO’s report called the clue a red fish.',
          correct: 'The report called the clue a red herring.',
          noteEn: 'A red herring specifically means a misleading clue or distraction.',
          noteAr: 'المصطلح الصحيح للدليل المضلّل هو a red herring.',
        },
        {
          incorrect: 'He always blows his personal flute.',
          correct: 'He always blows his own trumpet.',
          noteEn: 'UK: blow your own trumpet · US: blow/toot your own horn.',
          noteAr: 'بريطاني: trumpet · أمريكي: horn.',
        },
        {
          incorrect: 'The much-hyped festival was a wet firework.',
          correct: 'The much-hyped festival was a damp squib.',
          noteEn: 'A damp squib means something far less exciting than expected.',
          noteAr: 'خيبة الأمل مقارنة بالتوقعات تُسمّى a damp squib.',
        },
      ],
      fixes: [
        {
          id: 'gf5-1',
          wrong: 'The organization looks powerful online, but inside it is a cardboard lion.',
          answer: 'a paper tiger',
          options: ['a paper tiger', 'a plastic fox', 'a glass bird'],
          correctIndex: 0,
          explanationAr: 'التعبير الصحيح عمّن يبدو قوياً ظاهرياً وهو ضعيف هو a paper tiger.',
        },
        {
          id: 'gf5-2',
          wrong: 'After the surprise fee appeared, the trip had a bite in the end.',
          answer: 'a sting in the tail',
          options: ['a kick in the hat', 'a sting in the tail', 'a wink in the eye'],
          correctIndex: 1,
          explanationAr: 'المفاجأة غير السارّة في النهاية هي a sting in the tail.',
        },
        {
          id: 'gf5-3',
          wrong: 'Don’t trust empty promises of future rewards—that’s just honey later.',
          answer: 'jam tomorrow',
          options: ['butter tonight', 'jam tomorrow', 'honey yesterday'],
          correctIndex: 1,
          explanationAr: 'الوعود الجميلة المؤجلة بلا تنفيذ تُسمّى jam tomorrow.',
        },
      ],
    },
    reading: {
      title: 'When Good Ideas Carry a Sting in the Tail',
      titleAr: 'حين تحمل الأفكار الجيدة مفاجأة غير متوقعة',
      paragraphs: [
        "Every student wants a big idea to go viral, yet experienced mentors remind us that sudden attention is a double-edged sword. A product that promises jam tomorrow rarely keeps people loyal.",
        "Smart leaders look past every red herring and ignore paper tigers. When unexpected challenges appear, they step up to the plate instead of looking for someone else to blame.",
        "Above all, they keep something up their sleeve—a calm backup plan—so their whole team stays on an even keel even when plans shift overnight.",
      ],
      summaryAr: 'الشهرة السريعة سلاح ذو حدّين؛ والقائد الذكي يتجنّب الخيوط المضلّلة ويحتفظ بخطة بديلة ليبقى فريقه متوازناً.',
      glossary: [
        { term: 'go viral', ar: 'ينتشر بسرعة واسعة' },
        { term: 'double-edged sword', ar: 'سلاح ذو حدّين' },
        { term: 'jam tomorrow', ar: 'وعود مستقبلية غير منفّذة' },
        { term: 'red herring', ar: 'خيط مضلّل / إلهاء' },
        { term: 'on an even keel', ar: 'مستقر ومتوازن' },
      ],
      questions: [
        {
          id: 'rq5-1',
          prompt: 'Why is sudden online popularity described as a "double-edged sword"?',
          options: ['It brings both benefits and risks', 'It only happens in winter', 'It never helps anyone'],
          correctIndex: 0,
          explanationAr: 'يعني أن لها مزايا وعيوباً معاً.',
        },
        {
          id: 'rq5-2',
          prompt: 'What does it mean to "keep something up your sleeve"?',
          options: ['To buy a long jacket', 'To keep a smart backup plan ready', 'To delete your notes'],
          correctIndex: 1,
          explanationAr: 'الاحتفاظ بخطة بديلة سرية لوقت الحاجة.',
        },
        {
          id: 'rq5-3',
          prompt: 'Which idiom describes a calm, stable team?',
          options: ['At sixes and sevens', 'On an even keel', 'A damp squib'],
          correctIndex: 1,
          explanationAr: 'on an even keel تعني مستقر ومتوازن.',
        },
      ],
    },
    speaking: {
      title: 'Role-Play: Global English Comparison',
      titleAr: 'تمثيل أدوار: مقارنة التعبيرات العالمية',
      scenario: 'Imagine hosting a friendly podcast episode explaining British, American, and modern idioms to Arabic-speaking learners.',
      scenarioAr: 'تخيّل أنك تقدّم حلقة بودكاست تشرح فيها الفرق بين التعبيرات البريطانية والأمريكية والمعاصرة لمتعلمي الإنجليزية.',
      prompts: [
        'Introduce your main point with "cut to the chase."',
        'Share one British expression like "take the mickey" or "at sixes and sevens."',
        'Explain why learning idioms is useful for "salt of the earth" global communication.',
      ],
      modelLine: "To cut to the chase, knowing both British and American idioms keeps your conversations on an even keel anywhere.",
      modelLineAr: 'بالمختصر، معرفة التعبيرات البريطانية والأمريكية تجعل تواصلك متوازناً وواضحاً في أي مكان.',
    },
    writing: {
      title: 'Formal & Informal Contrast',
      titleAr: 'المقارنة بين الأسلوب الرسمي واليومي',
      prompt: 'Write two short sentences about social media: one using a modern idiom (like "go viral") and one using a classic idiom (like "a double-edged sword").',
      promptAr: 'اكتب جملتين عن مواقع التواصل: واحدة بتعبير معاصر وأخرى بتعبير كلاسيكي من الوحدة الخامسة.',
      starter: 'Although a helpful tutorial can go viral overnight, online fame is often ',
      requiredIdioms: ['go viral', 'double-edged sword'],
    },
  },
};

export function getUnitCurriculum(chapterId: string): UnitCurriculum {
  return UNIT_CURRICULUM[chapterId] || UNIT_CURRICULUM.ch1;
}
