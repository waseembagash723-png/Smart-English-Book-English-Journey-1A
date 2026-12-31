import { Award, BookOpen, CheckCircle2, LogIn, Mic } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type {
  Lang,
  QuizResult,
  SpeakingLog,
  UnitProgress,
  UserProfile,
  VocabMastery,
} from '../types';
import { JOURNEY_1A } from '../data/journey1A';

interface KanariDashboardViewProps {
  lang: Lang;
  user: UserProfile | null;
  progressMap: Record<string, UnitProgress>;
  quizResults: QuizResult[];
  vocabMastery: Record<string, VocabMastery>;
  speakingLogs: SpeakingLog[];
  onSignIn: () => void;
  onOpenTopic: (topicId: string) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenExam: () => void;
}

export default function KanariDashboardView({
  lang,
  user,
  progressMap,
  quizResults,
  vocabMastery,
  speakingLogs,
  onSignIn,
  onOpenTopic,
  onOpenQuiz,
  onOpenExam,
}: KanariDashboardViewProps) {
  const isAr = lang === 'ar';

  const units = JOURNEY_1A.units;
  const completedUnits = Object.values(progressMap).filter((p) => p.completed).length;
  const masteredCards = Object.values(vocabMastery).filter((v) => v.box >= 3).length;
  const avgQuiz =
    quizResults.length > 0
      ? Math.round(quizResults.reduce((s, r) => s + r.percentage, 0) / quizResults.length)
      : 0;

  const unitData = units.map((u) => {
    const done = Boolean(progressMap[u.id]?.completed);
    return {
      name: isAr ? `و ${u.number}` : `U${u.number}`,
      pct: done ? 100 : progressMap[u.id]?.bestQuizScore ?? 0,
    };
  });

  const nextUnit = units.find((u) => !progressMap[u.id]?.completed) || units[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7214]">
            {isAr ? 'لوحة متابعة الطالب · English Journey 1A' : 'Student Progress · English Journey 1A'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#071A38] mt-1">
            {user
              ? isAr
                ? `مرحباً، ${user.displayName}`
                : `Welcome back, ${user.displayName}`
              : isAr
              ? 'ملف التقدّم والتعلّم'
              : 'Your Learning Progress'}
          </h1>
        </div>

        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#ECD078] bg-[#071A38] hover:bg-[#0F2D5E] rounded-lg cursor-pointer shrink-0 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            {isAr ? 'سجّل لحفظ تقدّمك سحابياً' : 'Sign in to sync progress'}
          </button>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: CheckCircle2,
            label: isAr ? 'الوحدات المكتملة' : 'Units Completed',
            value: `${completedUnits} / ${units.length}`,
            accent: 'text-[#1D4ED8]',
          },
          {
            icon: BookOpen,
            label: isAr ? 'المفردات المُتقَنة' : 'Vocabulary Mastered',
            value: String(masteredCards),
            accent: 'text-[#0F766E]',
          },
          {
            icon: Award,
            label: isAr ? 'متوسط الاختبارات' : 'Quiz Average',
            value: quizResults.length ? `${avgQuiz}%` : '—',
            accent: 'text-[#6D28D9]',
          },
          {
            icon: Mic,
            label: isAr ? 'تسجيلات النطق' : 'Speaking Checks',
            value: String(speakingLogs.length),
            accent: 'text-[#9F1239]',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#CBD5E1] rounded-xl p-5 space-y-2 shadow-xs"
            >
              <Icon className={`w-5 h-5 ${card.accent}`} />
              <p className="text-2xl sm:text-3xl font-extrabold text-[#071A38] tabular-nums">
                {card.value}
              </p>
              <p className="text-xs font-medium text-slate-600">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Chart + Next Recommended Action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#CBD5E1] rounded-xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#071A38] mb-4">
            {isAr ? 'نسبة الإنجاز عبر الوحدات الـ 12 (%)' : 'Progress Across 12 Units (%)'}
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#334155', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#CBD5E1',
                    fontSize: '12px',
                    color: '#071A38',
                  }}
                />
                <Bar dataKey="pct" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#071A38] text-white rounded-xl p-6 flex flex-col justify-between border border-[#C89B2B]/60 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ECD078]">
              {isAr ? 'الخطوة التالية المقترحة' : 'Recommended Next Step'}
            </p>
            <h3 className="font-display text-2xl font-bold mt-3 text-white">
              {isAr ? `الوحدة ${nextUnit.number}: ${nextUnit.titleAr}` : `Unit ${nextUnit.number}: ${nextUnit.title}`}
            </h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              {nextUnit.theme}
            </p>
          </div>
          <div className="space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => onOpenTopic(nextUnit.id)}
              className="w-full py-2.5 text-xs font-bold text-[#071A38] bg-[#ECD078] hover:bg-[#F5DE93] rounded-lg cursor-pointer transition-colors"
            >
              {isAr ? 'تابع التعلّم الآن' : 'Continue Studying'}
            </button>
            <button
              type="button"
              onClick={onOpenExam}
              className="w-full py-2.5 text-xs font-semibold text-white border border-white/30 hover:border-[#ECD078] hover:text-[#ECD078] rounded-lg cursor-pointer transition-colors"
            >
              {isAr ? 'مراجعة الوحدة النهائية (Unit 12)' : 'Open Final Unit 12 Review'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Quiz History & Speaking Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#071A38] mb-4">
            {isAr ? 'سجل الاختبارات' : 'Recent Quiz & Check Scores'}
          </h2>
          {quizResults.length === 0 ? (
            <div className="space-y-3 text-sm text-slate-600">
              <p>{isAr ? 'لم تؤدِّ أي اختبار بعد.' : 'No quiz scores recorded yet.'}</p>
              <button
                type="button"
                onClick={() => onOpenQuiz(units[0].id)}
                className="text-xs font-bold text-[#1D4ED8] hover:text-[#071A38] underline underline-offset-4 cursor-pointer"
              >
                {isAr ? 'ابدأ الوحدة الأولى الآن' : 'Start Unit 1 Now'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {quizResults.slice(0, 8).map((res) => (
                <div key={res.id} className="py-3 flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#0F172A]">{res.unitId}</span>
                  <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                    {res.score}/{res.total} ({res.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#071A38] mb-4">
            {isAr ? 'سجل ممارسة النطق' : 'Speaking Practice History'}
          </h2>
          {speakingLogs.length === 0 ? (
            <p className="text-sm text-slate-600">
              {isAr
                ? 'جرّب التدريب الصوتي داخل أي وحدة لحفظ نتائجك هنا.'
                : 'Practice speaking inside any unit to track your pronunciation scores here.'}
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {speakingLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F172A] truncate">
                      {log.targetSentence}
                    </span>
                    <span className="font-mono font-bold text-[#0F766E] tabular-nums shrink-0">
                      {log.score}/100
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">{log.feedback}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
