import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Primary Gemini client for text & structured JSON (Interactions API)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for TTS & Audio Transcription (gemini-3.8-*-tts, gemini-3.5-transcribe)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Simple bounded in-memory audio cache so repeated sentence clicks replay instantaneously
const ttsCache = new Map<string, { data: string; mimeType: string }>();
const MAX_TTS_CACHE = 120;

function cacheTts(key: string, value: { data: string; mimeType: string }) {
  if (ttsCache.size >= MAX_TTS_CACHE) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey) ttsCache.delete(firstKey);
  }
  ttsCache.set(key, value);
}

function getApiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Please check your GEMINI_API_KEY in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI quota reached for the moment. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: raw.slice(0, 240) || 'Unexpected AI service error.',
  };
}

const TtsSchema = z.object({
  mode: z.enum(['single', 'dialogue']).default('single'),
  text: z.string().min(1).max(1600).optional(),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
  style: z.string().max(180).optional(),
  lines: z
    .array(
      z.object({
        speaker: z.string().min(1).max(40),
        text: z.string().min(1).max(500),
        voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).optional(),
      })
    )
    .max(12)
    .optional(),
});

const TutorSchema = z.object({
  message: z.string().min(1).max(1200),
  mode: z.enum(['qa', 'roleplay', 'vocab', 'quiz']).default('qa'),
  lang: z.enum(['en', 'ar']).default('en'),
  lessonContext: z.object({
    bookTitle: z.string().max(140),
    cefr: z.string().max(16),
    unitTitle: z.string().max(140),
    topic: z.string().max(200),
    vocabulary: z.array(z.string().max(80)).max(25),
    grammarTitle: z.string().max(160),
    conversationSummary: z.string().max(800),
  }),
  history: z
    .array(
      z.object({
        role: z.enum(['student', 'tutor']),
        text: z.string().max(1200),
      })
    )
    .max(12)
    .default([]),
});

const WritingFeedbackSchema = z.object({
  text: z.string().min(2).max(2000),
  taskPrompt: z.string().max(500),
  cefr: z.string().max(16).default('A1'),
  unitTitle: z.string().max(140).default(''),
});

const PronunciationSchema = z.object({
  targetSentence: z.string().min(1).max(400),
  audioBase64: z.string().min(20).max(6_000_000).optional(),
  mimeType: z.string().max(60).default('audio/webm'),
  spokenTranscript: z.string().max(500).optional(),
  cefr: z.string().max(16).default('A1'),
});

const ExtraExerciseSchema = z.object({
  unitTitle: z.string().max(140),
  topic: z.string().max(200),
  cefr: z.string().max(16),
  grammarTitle: z.string().max(160),
  vocabulary: z.array(z.string().max(80)).max(20),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Studio American English Text-to-Speech
  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    const parsed = TtsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid TTS request payload.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { mode, text, voice, style, lines } = parsed.data;
    const cacheKey = JSON.stringify({ mode, text, voice, lines });
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ data: cached.data, mimeType: cached.mimeType, cached: true });
      return;
    }

    try {
      if (mode === 'dialogue' && lines && lines.length >= 2) {
        const speakerVoiceMap = new Map<string, string>();
        const fallbackVoices = ['Kore', 'Puck', 'Charon', 'Zephyr', 'Fenrir'];
        const speakerConfigs: Array<{ speaker: string; voice: string }> = [];

        for (const line of lines) {
          if (!speakerVoiceMap.has(line.speaker)) {
            const assigned =
              line.voice || fallbackVoices[speakerVoiceMap.size % fallbackVoices.length];
            speakerVoiceMap.set(line.speaker, assigned);
            speakerConfigs.push({ speaker: line.speaker, voice: assigned });
          }
        }

        const interaction = await audioAi.interactions.create({
          model: 'gemini-3.8-flash-tts',
          input: lines.map((line) => ({
            type: 'text',
            text: `${line.speaker}: ${line.text}`,
            annotations: [
              {
                type: 'speech_metadata',
                speaker: line.speaker,
                style: 'Clear, friendly, natural American English textbook narrator for ESL learners',
              },
            ],
          })),
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: {
              speakers: speakerConfigs,
            },
          },
          store: false,
        });

        const audio = interaction.output_audio;
        if (!audio?.data) {
          res.status(502).json({ error: 'No audio returned by TTS model.' });
          return;
        }
        const result = { data: audio.data, mimeType: audio.mime_type || 'audio/wav' };
        cacheTts(cacheKey, result);
        res.json(result);
        return;
      }

      if (!text) {
        res.status(400).json({ error: 'Missing text for single-speaker TTS.' });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  style ||
                  'Warm, crystal-clear American English teacher speaking at a natural ESL learning pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'No audio returned by TTS model.' });
        return;
      }
      const result = { data: audio.data, mimeType: audio.mime_type || 'audio/wav' };
      cacheTts(cacheKey, result);
      res.json(result);
    } catch (err) {
      const info = getApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 2. AI Personal American English Teacher
  app.post('/api/ai/tutor', async (req: Request, res: Response) => {
    const parsed = TutorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid tutor request payload.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { message, mode, lang, lessonContext, history } = parsed.data;

    const modeGuidance: Record<string, string> = {
      qa: 'Explain the beginner American English word, sentence, or grammar point clearly: give a simple English explanation, natural Arabic translation, and 2 short everyday A1 examples.',
      roleplay:
        'Act as a realistic, friendly American English conversation partner for a beginner (CEFR A1) studying English Journey — Student Book 1A (by Layla Al-Siyaghi). Reply in 1-3 simple sentences, then add a brief gentle Coaching Tip if the student made a mistake.',
      vocab:
        'Break down the asked vocabulary word: clear simple English meaning, IPA pronunciation hint, natural Arabic translation, one common mistake to avoid, and 2 short everyday sentences.',
      quiz: 'Give the student 2 short fill-in-the-blank or multiple-choice practice questions based directly on this A1 unit. Wait for their answer before revealing the solution if they did not answer yet.',
    };

    const systemInstruction = `You are a warm, expert American English Personal Teacher inside the Kanari Design — English Journey Student Book 1A (CEFR A1) interactive book ecosystem (by Layla Al-Siyaghi).
Current Textbook: ${lessonContext.bookTitle} (${lessonContext.cefr})
Current Unit / Lesson: ${lessonContext.unitTitle} — Focus: ${lessonContext.topic}
Key Target Vocabulary: ${lessonContext.vocabulary.join(', ')}
Grammar Focus: ${lessonContext.grammarTitle}
Context Summary: ${lessonContext.conversationSummary}
Teaching Mode: ${mode} — ${modeGuidance[mode]}
Interface Language Preference: ${lang === 'ar' ? 'Use clear bilingual English + Arabic explanations so beginner learners understand every detail effortlessly.' : 'English primary with accurate Arabic translation for every key word or grammar rule explained.'}
Rules:
- Keep responses crisp, structured, and easy to scan on mobile (max ~140 words).
- Use clear, beginner-friendly American English suitable for CEFR A1.
- Never mention internal AI model names or platform tooling.
- Make every explanation clear enough that the student needs no private teacher.`;

    const formattedInput = [
      ...history.map((turn) => ({
        type: turn.role === 'student' ? ('user_input' as const) : ('model_output' as const),
        content: [{ type: 'text' as const, text: turn.text }],
      })),
      { type: 'user_input' as const, content: [{ type: 'text' as const, text: message }] },
    ];

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: formattedInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The tutor could not generate a reply. Please retry.' });
        return;
      }
      res.json({ reply });
    } catch (err) {
      const info = getApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 3. Speaking Transcription & Pronunciation Rubric Feedback
  app.post('/api/ai/pronunciation', async (req: Request, res: Response) => {
    const parsed = PronunciationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid pronunciation request payload.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { targetSentence, audioBase64, mimeType, spokenTranscript, cefr } = parsed.data;

    try {
      let transcript = spokenTranscript?.trim() || '';

      if (audioBase64 && audioBase64.length > 50) {
        const cleanedMime = mimeType.split(';')[0] || 'audio/webm';
        const transcription = await audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: audioBase64,
              mime_type: cleanedMime,
            },
            {
              type: 'text',
              text: 'Transcribe the English speech verbatim. Return only the spoken words.',
            },
          ],
          store: false,
        });
        transcript = transcription.output_text?.trim() || transcript;
      }

      if (!transcript) {
        res.status(400).json({
          error: 'Could not hear clear speech. Please record again closer to your microphone.',
        });
        return;
      }

      const evaluation = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Target American English sentence (CEFR ${cefr}): "${targetSentence}"
Student spoken transcript: "${transcript}"
Compare them carefully and return pronunciation/clarity feedback.`,
        system_instruction:
          'You are an encouraging American English pronunciation coach. Score accuracy from 0 to 100 based on how closely the transcript matches the target words. Highlight missed or mispronounced words and give one practical mouth/stress tip plus a short Arabic encouragement note.',
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'integer' },
              clarityLabel: { type: 'string' },
              feedbackEn: { type: 'string' },
              feedbackAr: { type: 'string' },
              missedWords: { type: 'array', items: { type: 'string' } },
              stressTip: { type: 'string' },
            },
            required: ['score', 'clarityLabel', 'feedbackEn', 'feedbackAr', 'missedWords', 'stressTip'],
          },
        },
        store: false,
      });

      const result = JSON.parse(evaluation.output_text?.trim() || '{}');
      res.json({ transcript, ...result });
    } catch (err) {
      const info = getApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 4. AI Writing Coach & Error Correction
  app.post('/api/ai/writing-feedback', async (req: Request, res: Response) => {
    const parsed = WritingFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid writing feedback payload.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { text, taskPrompt, cefr, unitTitle } = parsed.data;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Unit: ${unitTitle} (CEFR ${cefr})
Writing Task: ${taskPrompt}
Student Text: ${text}`,
        system_instruction:
          'You are an ESL writing coach for Arabic-speaking learners studying American English. Correct grammar and spelling gently, keep suggestions strictly appropriate for the student CEFR level, provide a clean corrected version, specific corrections, and a short encouraging Arabic note.',
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'integer' },
              correctedText: { type: 'string' },
              summaryEn: { type: 'string' },
              summaryAr: { type: 'string' },
              corrections: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    original: { type: 'string' },
                    improved: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['original', 'improved', 'reason'],
                },
              },
              upgradeTip: { type: 'string' },
            },
            required: ['score', 'correctedText', 'summaryEn', 'summaryAr', 'corrections', 'upgradeTip'],
          },
        },
        store: false,
      });

      const result = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json(result);
    } catch (err) {
      const info = getApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 5. Adaptive Extra Exercise Generator
  app.post('/api/ai/extra-exercise', async (req: Request, res: Response) => {
    const parsed = ExtraExerciseSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid extra exercise request.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { unitTitle, topic, cefr, grammarTitle, vocabulary } = parsed.data;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Generate 3 fresh, original multiple-choice practice questions for English Journey — Student Book 1A (CEFR ${cefr}), unit "${unitTitle}" (${topic}). Grammar focus: ${grammarTitle}. Target vocabulary: ${vocabulary.slice(0, 14).join(', ')}.`,
        system_instruction:
          'Return exactly 3 clear, beginner-friendly American English multiple-choice questions with 4 choices each, correct index (0-3), short English explanation, and accurate Arabic explanation.',
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    prompt: { type: 'string' },
                    options: { type: 'array', items: { type: 'string' } },
                    correctIndex: { type: 'integer' },
                    explanationEn: { type: 'string' },
                    explanationAr: { type: 'string' },
                  },
                  required: ['prompt', 'options', 'correctIndex', 'explanationEn', 'explanationAr'],
                },
              },
            },
            required: ['questions'],
          },
        },
        store: false,
      });

      const result = JSON.parse(interaction.output_text?.trim() || '{"questions":[]}');
      res.json(result);
    } catch (err) {
      const info = getApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Vite dev middleware or production static build
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    // Vite 8 injects @vite/client with an unconditional transport.connect() even when hmr/ws are false.
    // Keep all exports (updateStyle, removeStyle, createHotContext) intact and skip the dead WS connect.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const code = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in preview */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'wsTransport.send(data);',
            'return Promise.resolve();'
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(code);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          setHeaders(res, filePath) {
            if (filePath.endsWith('sw.js') || filePath.endsWith('registerSW.js')) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            }
            if (filePath.endsWith('.webmanifest')) {
              res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            }
          },
        })
      );
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`English Journey 1A server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
