import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Headphones } from 'lucide-react';
import type { Lang, UnitProgress } from '../types';
import {
  ALL_TOPICS,
  IDIOM_CHAPTERS,
  IDIOM_QUIZZES,
} from '../data/idiomsIndex';
import { getUnitCurriculum } from '../data/unitCurriculum';

interface ChaptersViewProps {
  lang: Lang;
  selectedChapterId: string | null;
  progressMap: Record<string, UnitProgress>;
  onSelectChapter: (chapterId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenBookUnit: (unitId: string) => void;
  onOpenQuiz: (quizId: string) => void;
}

export default function ChaptersView({
  lang,
  selectedChapterId,
  progressMap,
  onSelectChapter,
  onOpenTopic,
  onOpenBookUnit,
  onOpenQuiz,
}: ChaptersViewProps) {
  const isAr = lang === 'ar';
  const activeChapter =
    IDIOM_CHAPTERS.find((c) => c.id === selectedChapterId) || IDIOM_CHAPTERS[0];
  const cur = getUnitCurriculum(activeChapter.id);
  const { theme } = cur;
  const topics = ALL_TOPICS.filter((t) => t.chapterId === activeChapter.id);
  const chQuizzes = IDIOM_QUIZZES.filter((q) => q.chapterId === activeChapter.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.primary }}>
          {isAr ? 'الوحدات الدراسية الخمس' : 'Student Book Units'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
          {isAr ? 'الوحدات والدروس التفاعلية' : 'Units & Multi-Skill Lessons'}
        </h1>
      </div>

      {/* Color-Coded Unit Tabs */}
      <div className="mt-6 flex overflow-x-auto gap-2 pb-2">
        {IDIOM_CHAPTERS.map((ch) => {
          const chCur = getUnitCurriculum(ch.id);
          const active = ch.id === activeChapter.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChapter(ch.id)}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active ? 'text-white border-transparent' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
              style={active ? { backgroundColor: chCur.theme.primary } : undefined}
            >
              Unit {ch.number} · {isAr ? ch.titleAr : ch.title}
            </button>
          );
        })}
      </div>

      {/* Interchange Unit Hero Split */}
      <div
        className="mt-6 rounded-xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-white"
        style={{ borderColor: theme.border }}
      >
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5" style={{ backgroundColor: theme.tint }}>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: theme.primary }}>
              Unit {activeChapter.number} · {theme.levelTag} · {activeChapter.bookPageRange}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937] mt-2">
              {isAr ? activeChapter.titleAr : activeChapter.title}
            </h2>
            <p className="text-sm text-slate-700 mt-2 leading-relaxed">
              {isAr ? activeChapter.subtitleAr : activeChapter.subtitle}
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-[#1F2937]">
              {cur.goals.map((g, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono font-bold" style={{ color: theme.primary }}>
                    0{i + 1}.
                  </span>
                  <span>{isAr ? g.ar : g.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenBookUnit(activeChapter.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-lg cursor-pointer"
              style={{ backgroundColor: theme.primary }}
            >
              <BookOpen className="w-4 h-4" />
              {isAr ? 'افتح صفحات الوحدة في الكتاب' : 'Open Unit Book Pages'}
            </button>
            {chQuizzes.map((qz) => (
              <button
                key={qz.id}
                type="button"
                onClick={() => onOpenQuiz(qz.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold bg-white border border-slate-300 hover:border-slate-500 text-[#1F2937] rounded-lg cursor-pointer"
              >
                <GraduationCap className="w-4 h-4" style={{ color: theme.primary }} />
                {qz.code}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[220px] bg-slate-100">
          <img
            src={theme.image}
            alt={activeChapter.title}
            className="w-full h-full object-cover block"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {/* Topic Lesson Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {topics.map((topic, idx) => {
          const done = Boolean(progressMap[topic.id]?.completed);
          return (
            <div
              key={topic.id}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span style={{ color: theme.primary }} className="font-bold">
                    Lesson {activeChapter.number}.{idx + 1}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-sans font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isAr ? 'مكتمل' : 'Done'}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] mt-2 leading-snug">
                  {isAr ? topic.titleAr : topic.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {isAr ? topic.summaryAr : topic.summary}
                </p>
                <p className="text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-100">
                  {topic.idioms.slice(0, 3).map((x) => x.idiom).join(' · ')}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenTopic(topic.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-md cursor-pointer"
                  style={{ backgroundColor: theme.primary }}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  {isAr ? 'افتح الدرس الكامل' : 'Open Lesson'}
                  <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                </button>
                <span className="text-[11px] font-mono text-slate-400">
                  {topic.idioms.length} {isAr ? 'تعبيرات' : 'idioms'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
