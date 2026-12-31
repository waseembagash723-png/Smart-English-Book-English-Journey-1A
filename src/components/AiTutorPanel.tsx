import { useState, useRef, useEffect } from 'react';
import { X, Send, Volume2, RotateCcw, MessageSquare } from 'lucide-react';
import type { Lang } from '../types';
import { speakLine } from '../lib/audio';

interface TutorContext {
  title: string;
  topic: string;
  idioms: string[];
  summary: string;
}

interface AiTutorPanelProps {
  open: boolean;
  lang: Lang;
  context: TutorContext;
  onClose: () => void;
}

type TutorMode = 'qa' | 'roleplay' | 'vocab' | 'quiz';

interface ChatMessage {
  role: 'student' | 'tutor';
  text: string;
  isWelcome?: boolean;
}

function buildWelcomeMessage(lang: Lang, title: string): string {
  return lang === 'ar'
    ? `أهلاً بك! أنا معلمك الذكي لكتاب English Journey — Student Book 1A (CEFR A1). اسألني عن أي كلمة أو قاعدة أو جملة في "${title}" لأشرحها لك ببساطة مع الترجمة العربية والأمثلة.`
    : `Welcome! I'm your AI Personal Teacher for English Journey — Student Book 1A (CEFR A1). Ask about any word, grammar point, or sentence in "${title}" for simple explanations, Arabic translation, and examples.`;
}

export default function AiTutorPanel({ open, lang, context, onClose }: AiTutorPanelProps) {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState<TutorMode>('qa');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'tutor',
      text: buildWelcomeMessage(lang, context.title),
      isWelcome: true,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].isWelcome
        ? [{ role: 'tutor', text: buildWelcomeMessage(lang, context.title), isWelcome: true }]
        : prev
    );
  }, [lang, context.title]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const modes: Array<{ id: TutorMode; en: string; ar: string }> = [
    { id: 'qa', en: 'Explain', ar: 'شرح' },
    { id: 'roleplay', en: 'Role-play', ar: 'محادثة' },
    { id: 'vocab', en: 'Vocabulary', ar: 'مفردات' },
    { id: 'quiz', en: 'Quick Quiz', ar: 'اختبار سريع' },
  ];

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;
    setError('');
    setInput('');
    const nextHistory = [...messages, { role: 'student' as const, text: trimmed }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode,
          lang,
          lessonContext: {
            bookTitle: 'English Journey — Student Book 1A',
            cefr: 'A1',
            unitTitle: context.title,
            topic: context.topic,
            vocabulary: context.idioms.slice(0, 20),
            grammarTitle: context.topic,
            conversationSummary: context.summary,
          },
          history: messages.slice(-8).map(({ role, text }) => ({ role, text })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not get tutor response.');
      }
      setMessages((prev) => [...prev, { role: 'tutor', text: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor.');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = context.idioms.slice(0, 3).map((word) =>
    isAr
      ? `اشرح لي كلمة "${word}" مع الترجمة ومثال بسيط`
      : `Explain "${word}" with Arabic meaning and a simple example`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#071A38]/55 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[#F4F7FB] h-full shadow-2xl border-s border-[#C89B2B]/50 flex flex-col">
        {/* Header */}
        <div className="bg-[#071A38] text-white px-5 py-4 flex items-center justify-between border-b-2 border-[#C89B2B]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0F2D5E] border border-[#C89B2B]/60 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-[#ECD078]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold leading-tight text-white">
                {isAr ? 'المعلم الذكي — English Journey 1A' : 'AI English Teacher · 1A'}
              </h2>
              <p className="text-[11px] text-[#ECD078]/90 truncate max-w-[230px]">
                {context.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    role: 'tutor',
                    text: buildWelcomeMessage(lang, context.title),
                    isWelcome: true,
                  },
                ])
              }
              className="p-2 text-slate-300 hover:text-[#ECD078] cursor-pointer transition-colors"
              title={isAr ? 'مسح المحادثة' : 'Reset chat'}
              aria-label={isAr ? 'مسح المحادثة' : 'Reset chat'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-300 hover:text-white cursor-pointer transition-colors"
              aria-label="Close tutor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="px-4 py-2.5 bg-white border-b border-[#CBD5E1] grid grid-cols-4 gap-1.5">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-[#071A38] text-[#ECD078]'
                  : 'text-[#334155] hover:bg-[#EFF4FC] hover:text-[#071A38]'
              }`}
            >
              {isAr ? m.ar : m.en}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'student' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                  msg.role === 'student'
                    ? 'bg-[#071A38] text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#0F172A]'
                }`}
              >
                {msg.text}
                {msg.role === 'tutor' && idx > 0 && (
                  <button
                    type="button"
                    onClick={() => speakLine({ text: msg.text.slice(0, 450), engine: 'device' })}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:text-[#071A38] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {isAr ? 'استمع' : 'Listen'}
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 text-xs text-slate-600">
                {isAr ? 'جارٍ تحضير الشرح...' : 'Thinking...'}
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        {quickPrompts.length > 0 && messages.length <= 2 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="text-[11px] font-medium px-2.5 py-1.5 bg-white border border-[#CBD5E1] text-[#071A38] rounded-md hover:border-[#1D4ED8] hover:bg-[#EFF4FC] transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 bg-white border-t border-[#CBD5E1] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isAr
                ? 'اسأل عن كلمة أو قاعدة أو اكتب جملة...'
                : 'Ask about a word, grammar rule, or sentence...'
            }
            className="flex-1 text-sm px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 bg-[#071A38] text-[#ECD078] hover:bg-[#0F2D5E] rounded-lg disabled:opacity-40 transition-colors cursor-pointer"
            aria-label="Send message"
          >
            <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </form>
      </div>
    </div>
  );
}
