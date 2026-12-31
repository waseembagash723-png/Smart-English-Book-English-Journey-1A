import type { EverydayGrammarRefItem, EverydayProgressCheck } from './everydayTypes';

export const EVERYDAY_PROGRESS_CHECKS: EverydayProgressCheck[] = [
  {
    number: 1,
    unitsCovered: 'Units 1–2',
    unitNumbers: [1, 2],
    title: 'Greetings, Introductions & Objects',
    canDo: [
      'Greet people formally and informally and spell my name',
      'Share phone numbers and email addresses accurately',
      'Identify classroom items with a/an/the and ask where things are',
    ],
    grammarItems: [
      { prompt: 'Hello! ___ name is Omar.', options: ['I', 'My', 'Me'], answer: 1 },
      { prompt: 'What ___ these on the desk?', options: ['is', 'are', 'am'], answer: 1 },
      { prompt: 'There is ___ eraser under the chair.', options: ['a', 'an', 'two'], answer: 1 },
    ],
    vocabMatch: [
      { definition: 'Say letters in order', word: 'spell' },
      { definition: 'Rain cover you carry', word: 'umbrella' },
      { definition: 'Family surname', word: 'last name' },
    ],
    sentenceCompletion: [
      { prompt: 'The keys are ___ the table.', answer: 'on' },
      { prompt: '___ you a new student? — Yes, I am.', answer: 'Are' },
    ],
    listeningMini: {
      script: 'Hi, I’m Maya! My email is maya dot b at mail dot com, and my blue backpack is behind the desk.',
      question: 'Where is Maya’s blue backpack?',
      answer: 'Behind the desk.',
    },
    readingMini: {
      text: 'Welcome to Room 105! Write your first name and phone number on the desk card.',
      question: 'What room are the students in?',
      answer: 'Room 105.',
    },
    conversationTask: 'Introduce yourself to a partner, spell your last name, and ask where two objects in the room are.',
    whatsNext: 'Review Unit 1 BE contractions and Unit 2 plural -s endings if any item needed more practice, then continue to Unit 3!',
  },
  {
    number: 2,
    unitsCovered: 'Units 3–4',
    unitNumbers: [3, 4],
    title: 'Countries, Descriptions, Clothes & Weather',
    canDo: [
      'Talk about countries, cities, nationalities, and ages',
      'Ask WH-questions with BE and use friendly adjectives',
      'Ask Whose...? and describe clothes/weather with and, but, so',
    ],
    grammarItems: [
      { prompt: '___ is your friend from?', options: ['Who', 'Where', 'Whose'], answer: 1 },
      { prompt: 'This blue jacket is ___ .', options: ['my', 'mine', 'me'], answer: 1 },
      { prompt: 'It’s cold today, ___ I’m wearing a coat.', options: ['so', 'but', 'or'], answer: 0 },
    ],
    vocabMatch: [
      { definition: 'Warm knitted winter top', word: 'sweater' },
      { definition: 'Main government city', word: 'capital' },
      { definition: 'Moving air outside', word: 'windy' },
    ],
    sentenceCompletion: [
      { prompt: 'I’m twenty-one ___ old.', answer: 'years' },
      { prompt: '___ jeans are these on the bed?', answer: 'Whose' },
    ],
    listeningMini: {
      script: 'I’m Kenji from Japan. It’s rainy in Osaka today, so I’m wearing my gray jacket and boots.',
      question: 'Why is Kenji wearing boots?',
      answer: 'Because it is rainy in Osaka today.',
    },
    readingMini: {
      text: 'Nadia is Yemeni and lives in Taiz. In summer she wears cotton shirts; in winter she wears a warm scarf.',
      question: 'What does Nadia wear in winter?',
      answer: 'A warm scarf.',
    },
    conversationTask: 'Ask your partner where they are from and compliment one item they are wearing today.',
    whatsNext: 'If teen vs -ty number stress or possessive pronouns felt tricky, review Units 3–4 Pronunciation and Grammar Focus.',
  },
  {
    number: 3,
    unitsCovered: 'Units 5–6',
    unitNumbers: [5, 6],
    title: 'Time, Current Actions, Family & Routines',
    canDo: [
      'Ask and tell clock time clearly using a.m., p.m., and day parts',
      'Contrast actions happening right now vs weekly routines',
      'Talk about family members and daily transportation',
    ],
    grammarItems: [
      { prompt: 'I study English ___ the evening.', options: ['at', 'in', 'on'], answer: 1 },
      { prompt: 'She ___ to school every weekday.', options: ['walk', 'walks', 'walking'], answer: 1 },
      { prompt: '___ your brother take the bus?', options: ['Do', 'Does', 'Is'], answer: 1 },
    ],
    vocabMatch: [
      { definition: '12:00 a.m.', word: 'midnight' },
      { definition: 'Underground city train', word: 'subway' },
      { definition: 'Aunt or uncle’s child', word: 'cousin' },
    ],
    sentenceCompletion: [
      { prompt: 'Lunch starts ___ 12:30 p.m.', answer: 'at' },
      { prompt: 'Right now, we are ___ Unit 6.', answer: 'studying (or reviewing)' },
    ],
    listeningMini: {
      script: 'It’s a quarter past eight! My dad drives to his office, and right now I’m waiting for the bus.',
      question: 'What time is it?',
      answer: '8:15 (a quarter past eight).',
    },
    readingMini: {
      text: 'Every Friday afternoon, Yaser’s whole family visits their grandparents and drinks mint tea.',
      question: 'When does the family visit their grandparents?',
      answer: 'Every Friday afternoon.',
    },
    conversationTask: 'Describe your morning routine and say what two family members are doing right now.',
    whatsNext: 'Review third-person -s/-es spelling rules (studies, watches, has) before starting Unit 7.',
  },
  {
    number: 4,
    unitsCovered: 'Units 7–8',
    unitNumbers: [7, 8],
    title: 'Homes, Furniture, Jobs & Workplaces',
    canDo: [
      'Describe rooms and furniture with there is / there are',
      'Ask about apartments and views politely',
      'Talk about jobs, workplaces, and adjective descriptions',
    ],
    grammarItems: [
      { prompt: 'There ___ two bright bedrooms.', options: ['is', 'are', 'have'], answer: 1 },
      { prompt: 'My sister is ___ engineer.', options: ['a', 'an', '—'], answer: 1 },
      { prompt: 'What ___ your father do?', options: ['do', 'does', 'is'], answer: 1 },
    ],
    vocabMatch: [
      { definition: 'Keeps food cold', word: 'refrigerator' },
      { definition: 'Repairs cars and engines', word: 'mechanic' },
      { definition: 'Outdoor upstairs platform', word: 'balcony' },
    ],
    sentenceCompletion: [
      { prompt: 'There ___ a TV in the room — it’s very quiet.', answer: 'isn’t' },
      { prompt: 'Teaching is a very ___ job.', answer: 'rewarding' },
    ],
    listeningMini: {
      script: 'I’m a nurse at City Clinic. My new apartment has a sunny kitchen, a small balcony, and a great view!',
      question: 'Where does the speaker work?',
      answer: 'At City Clinic.',
    },
    readingMini: {
      text: 'Tariq is a tour guide. He doesn’t work in an office; he meets visitors at the old city gate.',
      question: 'Does Tariq work in an office?',
      answer: 'No, he meets visitors at the old city gate.',
    },
    conversationTask: 'Describe one room in your home and ask your partner about their dream job.',
    whatsNext: 'Remember to keep a/an before singular job nouns! Next stop: Food & Sports in Units 9–10.',
  },
  {
    number: 5,
    unitsCovered: 'Units 9–10',
    unitNumbers: [9, 10],
    title: 'Food Habits, Sports & Abilities',
    canDo: [
      'Use count/noncount nouns with some and any',
      'Describe meal habits with adverbs of frequency',
      'Talk about sports, hobbies, and abilities with can / can’t',
    ],
    grammarItems: [
      { prompt: 'We don’t have ___ eggs left.', options: ['some', 'any', 'a'], answer: 1 },
      { prompt: 'She ___ eats fast food (0%).', options: ['always', 'often', 'never'], answer: 2 },
      { prompt: 'He can ___ very fast.', options: ['runs', 'run', 'to run'], answer: 1 },
    ],
    vocabMatch: [
      { definition: 'Almost never', word: 'hardly ever' },
      { definition: 'Slow running exercise', word: 'jogging' },
      { definition: 'Strategy board game', word: 'chess' },
    ],
    sentenceCompletion: [
      { prompt: 'We often ___ swimming in July.', answer: 'go' },
      { prompt: 'Do we need ___ bread? Yes, buy some.', answer: 'any' },
    ],
    listeningMini: {
      script: 'I always eat eggs for breakfast. I can play soccer well, but I can’t swim yet!',
      question: 'What can’t the speaker do yet?',
      answer: 'Swim.',
    },
    readingMini: {
      text: 'A balanced plate includes colorful vegetables, some protein like fish or eggs, and plenty of water.',
      question: 'Name one protein example.',
      answer: 'Fish or eggs.',
    },
    conversationTask: 'Plan a healthy picnic list and ask your partner 3 "Can you...?" questions.',
    whatsNext: 'Practice stressing CAN’T clearly (/kænt/) so listeners hear negative statements instantly.',
  },
  {
    number: 6,
    unitsCovered: 'Units 11–12',
    unitNumbers: [11, 12],
    title: 'Future Plans, Celebrations & Health Care',
    canDo: [
      'Say months, ordinal dates, and holidays with on / in',
      'Express future plans using BE GOING TO',
      'Describe symptoms (have/feel) and give polite imperative advice',
    ],
    grammarItems: [
      { prompt: 'My birthday is ___ June 14th.', options: ['in', 'on', 'at'], answer: 1 },
      { prompt: 'We ___ going to travel next month.', options: ['am', 'is', 'are'], answer: 2 },
      { prompt: '___ skip breakfast when you feel dizzy!', options: ['Not', 'Don’t', 'No'], answer: 1 },
    ],
    vocabMatch: [
      { definition: 'High body temperature', word: 'fever' },
      { definition: 'Finishing school event', word: 'graduation' },
      { definition: 'Medicine shop', word: 'pharmacy' },
    ],
    sentenceCompletion: [
      { prompt: 'He ___ a bad headache and ___ exhausted.', answer: 'has / feels' },
      { prompt: 'Are you going ___ invite your cousins?', answer: 'to' },
    ],
    listeningMini: {
      script: 'On August 21st we’re going to celebrate graduation! Remember to drink water and rest well before then.',
      question: 'When is graduation?',
      answer: 'August 21st.',
    },
    readingMini: {
      text: 'Sam had a sore throat, so his mom gave him warm ginger tea and told him to get plenty of sleep.',
      question: 'What did Sam’s mom give him?',
      answer: 'Warm ginger tea.',
    },
    conversationTask: 'Share one birthday plan and give two caring health tips for a friend with a cold.',
    whatsNext: 'Check Unit 12: keep HAVE for symptoms ("a cold") and FEEL for adjectives ("tired").',
  },
  {
    number: 7,
    unitsCovered: 'Units 13–14',
    unitNumbers: [13, 14],
    title: 'Directions & Past Weekend Stories',
    canDo: [
      'Ask for and give neighborhood directions with imperatives',
      'Use on, at, between, across from, and next to accurately',
      'Tell Simple Past stories using regular (-ed) and irregular verbs',
    ],
    grammarItems: [
      { prompt: 'The bakery is ___ the bank and the café.', options: ['between', 'on', 'at'], answer: 0 },
      { prompt: 'Did you ___ your cousins yesterday?', options: ['visited', 'visit', 'visits'], answer: 1 },
      { prompt: 'Last Saturday, we ___ to the beach.', options: ['go', 'went', 'goed'], answer: 1 },
    ],
    vocabMatch: [
      { definition: 'One street segment', word: 'block' },
      { definition: 'Past tense of buy', word: 'bought' },
      { definition: 'Fresh bread store', word: 'bakery' },
    ],
    sentenceCompletion: [
      { prompt: '___ left at the traffic light.', answer: 'Turn' },
      { prompt: 'I didn’t ___ breakfast early today.', answer: 'eat' },
    ],
    listeningMini: {
      script: 'Walk straight two blocks and turn left. Last Friday I went there and bought two lovely books!',
      question: 'What did the speaker buy last Friday?',
      answer: 'Two lovely books.',
    },
    readingMini: {
      text: 'Riverdale Square has a library across from a bakery and a museum one block from the clock tower.',
      question: 'Where is the bakery?',
      answer: 'Across from the library.',
    },
    conversationTask: 'Guide a partner to a nearby shop and ask 3 "Did you...?" weekend questions.',
    whatsNext: 'Review the irregular verbs list (went, saw, ate, bought, had, did, made) in Grammar Reference #21!',
  },
  {
    number: 8,
    unitsCovered: 'Units 15–16',
    unitNumbers: [15, 16],
    title: 'Biographies, Phone Calls & Final Review',
    canDo: [
      'Talk about childhood, birthplaces, and years with WAS / WERE',
      'Take polite phone messages using object pronouns',
      'Extend, accept, and politely decline invitations',
    ],
    grammarItems: [
      { prompt: 'Where ___ you born?', options: ['was', 'were', 'did'], answer: 1 },
      { prompt: 'Ask ___ to call me after five.', options: ['she', 'her', 'hers'], answer: 1 },
      { prompt: 'Would you like ___ join us?', options: ['to', 'for', '—'], answer: 0 },
    ],
    vocabMatch: [
      { definition: 'Return a phone call', word: 'call back' },
      { definition: 'Story of a life', word: 'biography' },
      { definition: 'Say no politely', word: 'decline' },
    ],
    sentenceCompletion: [
      { prompt: 'Where ___ he grow up?', answer: 'did' },
      { prompt: 'I’d ___ to come, thank you!', answer: 'love' },
    ],
    listeningMini: {
      script: 'I was born in 2004. Can you tell Owen to call me back? Would you like to meet for coffee Friday?',
      question: 'When was the speaker born?',
      answer: 'In 2004.',
    },
    readingMini: {
      text: 'Congratulations on completing all 16 units! Keep speaking a little every day as you step into A2+!',
      question: 'What is the next step after finishing Unit 16?',
      answer: 'Keep practicing daily and move on to A2+ / B1.',
    },
    conversationTask: 'Share a 30-second mini-biography and invite your partner to celebrate finishing Everyday English!',
    whatsNext: 'Congratulations! Complete the Final Self-Assessment, save your PDF certificate/book, and continue to English Journey 2B or Kanari Idioms Part 2!',
  },
];

export const EVERYDAY_GRAMMAR_REF: EverydayGrammarRefItem[] = [
  { number: 1, title: 'Subject Pronouns', explanation: 'Stand before verbs as the doer of the sentence.', structure: 'I / you / he / she / it / we / they', positive: 'She learns fast.', negative: 'They don’t rush.', question: 'Are we ready?', commonMistake: 'Me like tea.', quickPractice: '___ am happy.', answer: 'I' },
  { number: 2, title: 'Object Pronouns', explanation: 'Follow verbs or prepositions as the receiver.', structure: 'me / you / him / her / it / us / them', positive: 'Call me later.', negative: 'Don’t forget us.', question: 'Did you see him?', commonMistake: 'Wait for I.', quickPractice: 'Tell ___ hi.', answer: 'her (or him)' },
  { number: 3, title: 'Possessive Adjectives', explanation: 'Placed directly BEFORE a noun to show ownership.', structure: 'my / your / his / her / its / our / their + noun', positive: 'Her bag is blue.', negative: 'Not my key.', question: 'What’s your name?', commonMistake: 'She name is Amal.', quickPractice: '___ pen is red.', answer: 'My' },
  { number: 4, title: 'Possessive Pronouns', explanation: 'Stand ALONE without repeating the noun.', structure: 'mine / yours / his / hers / ours / theirs', positive: 'It’s mine!', negative: 'That isn’t ours.', question: 'Is this yours?', commonMistake: 'This book is her.', quickPractice: 'Those keys are ___.', answer: 'mine' },
  { number: 5, title: 'Verb BE (Present)', explanation: 'Links subject to name, age, origin, or adjective.', structure: 'am (I) / is (he,she,it) / are (you,we,they)', positive: 'He is calm.', negative: 'We aren’t late.', question: 'Is it sunny?', commonMistake: 'I is ready.', quickPractice: 'They ___ classmates.', answer: 'are' },
  { number: 6, title: 'Simple Present', explanation: 'Habits, facts, and regular schedules.', structure: 'Base verb; +s/-es for he/she/it', positive: 'She works daily.', negative: 'He doesn’t drive.', question: 'Do you walk?', commonMistake: 'She go home.', quickPractice: 'He ___ (study) English.', answer: 'studies' },
  { number: 7, title: 'Present Continuous', explanation: 'Actions happening right now or temporarily.', structure: 'am/is/are + verb-ing', positive: 'I’m reading now.', negative: 'She isn’t sleeping.', question: 'What are you doing?', commonMistake: 'I reading a book.', quickPractice: 'We ___ (wait).', answer: 'are waiting' },
  { number: 8, title: 'Articles (a / an / the)', explanation: 'Use a + consonant, an + vowel sound, the for specific nouns.', structure: 'a book · an eraser · the board', positive: 'I have an apple.', negative: 'Not a car.', question: 'Where’s the lamp?', commonMistake: 'A umbrella.', quickPractice: '___ orange pen.', answer: 'An' },
  { number: 9, title: 'Singular & Plural Nouns', explanation: 'Add -s/-es; consonant+y→-ies; watch irregulars.', structure: 'book→books, box→boxes, child→children', positive: 'Two watches.', negative: 'No bags.', question: 'How many keys?', commonMistake: 'Two childs.', quickPractice: 'One city, two ___.', answer: 'cities' },
  { number: 10, title: 'Count & Noncount Nouns', explanation: 'Countables can be counted (eggs); noncount cannot (milk, rice).', structure: 'an egg / eggs  vs  some rice / milk', positive: 'Some bread.', negative: 'No eggs.', question: 'Need any water?', commonMistake: 'Two rices.', quickPractice: 'Is "rice" count/noncount?', answer: 'noncount' },
  { number: 11, title: 'SOME & ANY', explanation: 'Use some in positives/offers; any in negatives/questions.', structure: 'some + noun (+)  |  any + noun (– / ?)', positive: 'We have some milk.', negative: 'We don’t have any juice.', question: 'Do you have any pens?', commonMistake: 'I don’t have some tea.', quickPractice: 'We don’t need ___ salt.', answer: 'any' },
  { number: 12, title: 'Adverbs of Frequency', explanation: 'Before main verbs; AFTER verb BE.', structure: 'always > usually > often > sometimes > hardly ever > never', positive: 'I always smile.', negative: 'He is never late.', question: 'How often do you read?', commonMistake: 'I go always.', quickPractice: 'She ___ is kind (always).', answer: 'is always' },
  { number: 13, title: 'WH-Questions', explanation: 'Ask for specific information (place, person, time, reason).', structure: 'Who / What / Where / When / Why / How + aux + S', positive: 'Where do you live?', negative: 'Why isn’t he here?', question: 'What time is it?', commonMistake: 'Where you live?', quickPractice: '___ is that? (person)', answer: 'Who' },
  { number: 14, title: 'YES / NO Questions', explanation: 'Invert BE or start with Do/Does/Did/Can.', structure: 'Is she...? / Do you...? / Did he...? / Can we...?', positive: 'Yes, I do.', negative: 'No, she isn’t.', question: 'Can you swim?', commonMistake: 'You like tea?', quickPractice: '___ he work here?', answer: 'Does' },
  { number: 15, title: 'Prepositions of Place', explanation: 'Show exact location in rooms or on maps.', structure: 'in · on · under · next to · behind · between · across from', positive: 'On the desk.', negative: 'Not under the bed.', question: 'Where’s the bank?', commonMistake: 'Between of the shops.', quickPractice: '___ the bank and park.', answer: 'Between' },
  { number: 16, title: 'Prepositions of Time', explanation: 'AT clock/night, ON days/dates, IN months/day parts.', structure: 'at 7:00 · on Monday / May 5 · in July / the morning', positive: 'In the morning.', negative: 'Not at noon.', question: 'When is class?', commonMistake: 'In Friday / On 8:00.', quickPractice: '___ June 14th.', answer: 'On' },
  { number: 17, title: 'CAN & CAN’T', explanation: 'Express ability or possibility; never add to or -s.', structure: 'Subject + can / can’t + base verb', positive: 'I can swim.', negative: 'She can’t drive.', question: 'Can you cook?', commonMistake: 'He cans cook.', quickPractice: 'She can ___ (draw).', answer: 'draw' },
  { number: 18, title: 'Imperatives', explanation: 'Give directions, instructions, or caring health advice.', structure: '(Don’t) + Base verb!', positive: 'Rest well!', negative: 'Don’t stay up late.', question: 'Soften with "please".', commonMistake: 'No touch!', quickPractice: '___ left at the bank.', answer: 'Turn' },
  { number: 19, title: 'Future: BE GOING TO', explanation: 'Express decided future plans and intentions.', structure: 'am/is/are + going to + base verb', positive: 'I’m going to study.', negative: 'They aren’t going to stay.', question: 'What are you going to do?', commonMistake: 'I going to visit.', quickPractice: 'She ___ going to travel.', answer: 'is' },
  { number: 20, title: 'Simple Past Overview', explanation: 'Finished actions at a known past time.', structure: 'Regular +ed | Irregular | Did + base verb?', positive: 'We walked home.', negative: 'She didn’t go.', question: 'Did you enjoy it?', commonMistake: 'Did you went?', quickPractice: 'Yesterday I ___ (stay).', answer: 'stayed' },
  { number: 21, title: 'Key Irregular Verbs', explanation: 'Memorize common past forms in small sets.', structure: 'go→went · see→saw · eat→ate · buy→bought · have→had · do→did · make→made · grow→grew', positive: 'He ate fish.', negative: 'He didn’t eat meat.', question: 'Did he buy bread?', commonMistake: 'I buyed it.', quickPractice: 'Past of "see":', answer: 'saw' },
  { number: 22, title: 'WAS & WERE', explanation: 'Past tense of BE (born, childhood, weather, states).', structure: 'I/he/she/it → was  |  you/we/they → were', positive: 'I was shy.', negative: 'We weren’t late.', question: 'Were you born here?', commonMistake: 'They was happy.', quickPractice: 'She ___ born in 2004.', answer: 'was' },
  { number: 23, title: 'Contractions', explanation: 'Essential for smooth natural speech & informal writing.', structure: 'I’m · you’re · isn’t · aren’t · don’t · doesn’t · didn’t · can’t · I’d', positive: 'It’s warm.', negative: 'He isn’t here.', question: 'What’s new?', commonMistake: 'Its cold (missing ’).', quickPractice: 'Short for "did not":', answer: 'didn’t' },
  { number: 24, title: 'Adjective Placement', explanation: 'Adjectives never take plural -s and go before nouns or after BE.', structure: 'a tall building  |  The building is tall.', positive: 'Two blue pens.', negative: 'Not expensive.', question: 'Is it comfortable?', commonMistake: 'Blues jeans / A job easy.', quickPractice: 'An ___ (exciting) job.', answer: 'exciting' },
  { number: 25, title: 'AND, BUT, SO', explanation: 'Link two simple clauses into natural compound sentences.', structure: 'and (add) · but (contrast) · so (result)', positive: 'It’s sunny, so I wear sunglasses.', negative: 'I’m tired, but happy.', question: 'Tea or coffee?', commonMistake: 'Because ... so ...', quickPractice: 'Cold, ___ I wore a coat.', answer: 'so' },
  { number: 26, title: 'Common Question Frames', explanation: 'Everyday starter questions to keep any chat moving.', structure: 'What’s your...? · How often...? · Where did you...? · Would you like to...?', positive: 'I’d love to!', negative: 'Maybe next time.', question: 'How do you spell that?', commonMistake: 'What your job?', quickPractice: '___ you like to join us?', answer: 'Would' },
];

export const PRONUNCIATION_GUIDE = [
  { topic: 'Word Stress', tip: 'Every multi-syllable English word has one louder, longer beat: TEA-cher, hos-PI-tal, en-gi-NEER.' },
  { topic: 'Number Contrast (-teen vs -ty)', tip: 'Stress the END of 13–19 (thir-TEEN) and the START of 30–90 (THIR-ty).' },
  { topic: 'Plural -s & 3rd Person -s', tip: '/s/ after voiceless (books), /z/ after voiced (keys), /ɪz/ after s/sh/ch/x (watches).' },
  { topic: 'Past Tense -ed', tip: '/t/ (worked), /d/ (cleaned), extra beat /ɪd/ only after /t/ or /d/ (visi-TED).' },
  { topic: 'Silent Letters', tip: 'often (t), should (l), receipt (p), knee (k), listen (t), Wednesday (d).' },
  { topic: 'Intonation Patterns', tip: 'Rise at the end of Yes/No questions (↗). Fall cleanly at the end of statements and WH-questions (↘).' },
  { topic: 'Connected Speech', tip: 'Blend words naturally: an_apple, Did_you (did-juh), going to (gonna in speech).' },
];

export const ENGLISH_LEARNING_TIPS = [
  'Study 15 focused minutes every day instead of cramming two hours once a week.',
  'Always read every dialogue ALOUD twice — train your mouth muscles, not just your eyes!',
  'Keep a tiny personal notebook of 5 useful phrases per week in full sentences.',
  'Listen to each audio track once WITHOUT reading to strengthen your ear first.',
  'Celebrate every mistake — errors prove you are actively building fluency!',
  'Use every printed QR code to replay tough sentences at 0.75× slow speed.',
];
