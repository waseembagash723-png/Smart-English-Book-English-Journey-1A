import { useState } from 'react';
import { Award, CheckCircle2, FileText, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { Lang } from '../types';
import { FINAL_EXAM_MODEL_A, IDIOM_QUIZZES } from '../data/idiomsIndex';

interface QuizExamViewProps {
  lang: Lang;
  mode: 'quizzes' | 'exam';
  activeQuizId: string | null;
  onSelectQuiz: (quizId: string) => void;
  onSwitchMode: (mode: 'quizzes' | 'exam') => void;
  onOpenPdfPage: (page: number) => void;
  onSaveQuizScore: (quizId: string, quizType: 'unit' | 'placement', score: number, total: number) => void;
}

interface ExtraMcq {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationAr: string;
}

export default function QuizExamView({
  lang,
  mode,
  activeQuizId,
  onSelectQuiz,
  onSwitchMode,
  onOpenPdfPage,
  onSaveQuizScore,
}: QuizExamViewProps) {
  const isAr = lang === 'ar';
  const quiz = IDIOM_QUIZZES.find((q) => q.id === activeQuizId) || IDIOM_QUIZZES[0];

  // Chapter Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [extraLoading, setExtraLoading] = useState(false);
  const [extraQuestions, setExtraQuestions] = useState<ExtraMcq[]>([]);
  const [extraAnswers, setExtraAnswers] = useState<Record<number, number>>({});
  const [extraError, setExtraError] = useState('');

  // Final Exam Model A State (30 marks)
  const [examA, setExamA] = useState<Record<number, number>>({});
  const [examB, setExamB] = useState<Record<number, string>>({});
  const [examC, setExamC] = useState<Record<number, string>>({});
  const [examD, setExamD] = useState<Record<number, boolean>>({});
  const [examE, setExamE] = useState<Record<number, string>>({});
  const [examF, setExamF] = useState<Record<number, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const resetQuiz = (id: string) => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setExtraQuestions([]);
    setExtraAnswers({});
    setExtraError('');
    onSelectQuiz(id);
  };

  const submitChapterQuiz = () => {
    const score = quiz.questions.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    setQuizSubmitted(true);
    onSaveQuizScore(quiz.id, 'unit', score, quiz.questions.length);
  };

  const generateExtra = async () => {
    setExtraLoading(true);
    setExtraError('');
    try {
      const res = await fetch('/api/ai/extra-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitTitle: quiz.title,
          topic: 'English Idioms Part 2 Review',
          cefr: 'B1',
          grammarTitle: 'Idiom Meaning & Context',
          vocabulary: quiz.questions.map((q) => q.targetIdiom),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Could not generate extra questions.');
      }
      setExtraQuestions(data.questions);
      setExtraAnswers({});
    } catch (err) {
      setExtraError(err instanceof Error ? err.message : 'AI generator unavailable.');
    } finally {
      setExtraLoading(false);
    }
  };

  // Exam grading (30 marks)
  const calcExamScore = () => {
    let total = 0;
    FINAL_EXAM_MODEL_A.partA.forEach((q) => {
      if (examA[q.num] === q.correctIndex) total += 1;
    });
    FINAL_EXAM_MODEL_A.partB.items.forEach((q) => {
      if ((examB[q.num] || '').toLowerCase() === q.answer.toLowerCase()) total += 1;
    });
    FINAL_EXAM_MODEL_A.partC.items.forEach((q) => {
      if ((examC[q.num] || '').toUpperCase() === q.answerKey) total += 1;
    });
    FINAL_EXAM_MODEL_A.partD.forEach((q) => {
      if (examD[q.num] === q.answer) total += 1;
    });
    FINAL_EXAM_MODEL_A.partE.forEach((q) => {
      const val = (examE[q.num] || '').trim().toLowerCase();
      if (val === q.correctWord.toLowerCase() || val.includes(q.fullCorrect.toLowerCase())) {
        total += 1;
      }
    });
    FINAL_EXAM_MODEL_A.partF.forEach((q) => {
      const val = (examF[q.num] || '').trim().toLowerCase();
      if (q.acceptedSubstrings.some((sub) => val.includes(sub.toLowerCase()))) {
        total += 1;
      }
    });
    return total;
  };

  const submitExam = () => {
    const score = calcExamScore();
    setExamSubmitted(true);
    onSaveQuizScore(FINAL_EXAM_MODEL_A.id, 'placement', score, FINAL_EXAM_MODEL_A.totalMarks);
  };

  const resetExam = () => {
    setExamA({});
    setExamB({});
    setExamC({});
    setExamD({});
    setExamE({});
    setExamF({});
    setExamSubmitted(false);
  };

  const quizScore = quiz.questions.reduce(
    (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const examScore = calcExamScore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D97A1B]">
            {isAr ? 'التقييم الرسمي للكتاب' : 'Official Book Assessments'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
            {mode === 'exam'
              ? isAr
                ? FINAL_EXAM_MODEL_A.titleAr
                : FINAL_EXAM_MODEL_A.title
              : isAr
              ? 'اختبارات الفصول (QUIZ 06 – 11)'
              : 'Chapter Quizzes (06–11)'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('quizzes')}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer border ${
              mode === 'quizzes'
                ? 'bg-[#D97A1B] text-[#FFFFFF] border-[#D97A1B]'
                : 'bg-white text-[#D97A1B] border-[#E2E8F0]'
            }`}
          >
            {isAr ? 'الاختبارات 06–11' : 'Quizzes 06–11'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('exam')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer border ${
              mode === 'exam'
                ? 'bg-[#D97A1B] text-[#FFFFFF] border-[#D97A1B]'
                : 'bg-[#FFF4D6] text-[#B45E09] border-[#3B6EA5]/40'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            {isAr ? 'الاختبار النهائي (30)' : 'Final Exam (30)'}
          </button>
        </div>
      </div>

      {/* ============ CHAPTER QUIZZES (06–11) ============ */}
      {mode === 'quizzes' && (
        <div className="mt-6 space-y-6">
          <div className="flex overflow-x-auto gap-2 pb-1">
            {IDIOM_QUIZZES.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => resetQuiz(q.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer border ${
                  q.id === quiz.id
                    ? 'bg-[#D97A1B] text-[#FFFFFF] border-[#D97A1B]'
                    : 'bg-white text-[#D97A1B]/80 border-[#E2E8F0] hover:border-[#3B6EA5]'
                }`}
              >
                {q.code}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#1F2937]">
                {isAr ? quiz.titleAr : quiz.title}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                {isAr ? quiz.instructionAr : quiz.instruction}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenPdfPage(quiz.pdfPage)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#B45E09] bg-[#FFF4D6] border border-[#3B6EA5]/35 rounded-md cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              PDF p.{quiz.pdfPage}
            </button>
          </div>

          {quizSubmitted && (
            <div className="bg-[#D97A1B] text-white rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 border border-[#3B6EA5]">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#FFFFFF]">
                  {isAr ? 'النتيجة النهائية' : 'Quiz Score'}
                </p>
                <p className="font-display text-3xl font-semibold mt-1 tabular-nums">
                  {quizScore} / {quiz.questions.length} ({Math.round((quizScore / quiz.questions.length) * 100)}%)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => resetQuiz(quiz.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white border border-white/25 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? 'إعادة المحاولة' : 'Retry'}
                </button>
                <button
                  type="button"
                  onClick={generateExtra}
                  disabled={extraLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#D97A1B] bg-[#FFFFFF] hover:bg-[#3B6EA5] rounded-md cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {extraLoading
                    ? isAr
                      ? 'جارٍ التوليد...'
                      : 'Generating...'
                    : isAr
                    ? '3 أسئلة إضافية'
                    : 'Generate 3 Extra Questions'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {quiz.questions.map((q) => {
              const chosen = quizAnswers[q.id];
              const isCorrect = chosen === q.correctIndex;
              return (
                <div key={q.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#D97A1B] tabular-nums pt-0.5">
                      {String(q.number).padStart(2, '0')}
                    </span>
                    <p className="text-sm sm:text-base font-medium text-[#D97A1B]">{q.prompt}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 ps-6">
                    {q.options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const letter = String.fromCharCode(65 + idx);
                      let cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#D97A1B] hover:border-[#3B6EA5]';
                      if (quizSubmitted) {
                        if (idx === q.correctIndex) {
                          cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                        } else if (selected && idx !== q.correctIndex) {
                          cls = 'bg-rose-50 border-rose-400 text-rose-900';
                        }
                      } else if (selected) {
                        cls = 'bg-[#D97A1B] border-[#D97A1B] text-[#FFFFFF] font-semibold';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                          className={`text-start px-3.5 py-2.5 text-sm border rounded-lg transition-colors cursor-pointer ${cls}`}
                        >
                          <span className="font-mono text-xs me-2 opacity-75">{letter}.</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="ps-6 pt-2 flex items-start gap-2 text-xs">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <p className="text-[#D97A1B]/85">{q.explanationEn}</p>
                        <p className="text-[#B45E09] font-medium" dir="rtl">
                          {q.explanationAr}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted && (
            <button
              type="button"
              onClick={submitChapterQuiz}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-lg cursor-pointer"
            >
              {isAr ? 'تصحيح الاختبار' : 'Submit Quiz'}
            </button>
          )}

          {extraError && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
              {extraError}
            </div>
          )}

          {extraQuestions.length > 0 && (
            <div className="pt-4 space-y-4 border-t border-[#E2E8F0]">
              <h3 className="text-xl font-bold text-[#1F2937]">
                {isAr ? 'أسئلة إضافية مخصّصة لك' : 'Extra AI Practice Questions'}
              </h3>
              {extraQuestions.map((eq, i) => (
                <div key={i} className="bg-white border border-[#3B6EA5]/40 rounded-xl p-5 space-y-3">
                  <p className="text-sm font-medium text-[#1F2937]">
                    {i + 1}. {eq.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {eq.options.map((opt, idx) => {
                      const picked = extraAnswers[i] !== undefined;
                      const isRight = idx === eq.correctIndex;
                      const isSelected = extraAnswers[i] === idx;
                      let cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#D97A1B]';
                      if (picked && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (picked && isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setExtraAnswers((p) => ({ ...p, [i]: idx }))}
                          className={`text-start px-3 py-2 text-xs border rounded-md cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {extraAnswers[i] !== undefined && (
                    <p className="text-xs text-[#B45E09]" dir="rtl">
                      {eq.explanationAr}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============ FINAL EXAM MODEL A (30 MARKS, PARTS A–F) ============ */}
      {mode === 'exam' && (
        <div className="mt-6 space-y-8">
          <div className="bg-[#D97A1B] text-white rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 border border-[#3B6EA5]/45">
            <div>
              <p className="text-xs font-mono text-[#FFFFFF]">{FINAL_EXAM_MODEL_A.subtitle}</p>
              <p className="text-sm text-white/80 mt-1">
                {isAr
                  ? 'مطابق بالكامل للنسخة المطبوعة (صفحات 104–106) مع تصحيح تلقائي للأخطاء الطباعية.'
                  : 'Complete interactive edition of PDF pages 104–106 with cleaned typography and auto-grading.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenPdfPage(FINAL_EXAM_MODEL_A.pdfStartPage)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FFFFFF] border border-[#FFFFFF]/40 rounded-md cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              PDF p.104–106
            </button>
          </div>

          {examSubmitted && (
            <div className="bg-[#FFF4D6] border-2 border-[#3B6EA5] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B45E09]">
                  {isAr ? 'الدرجة النهائية' : 'Final Exam Result'}
                </p>
                <p className="font-display text-4xl font-semibold text-[#D97A1B] tabular-nums mt-1">
                  {examScore} / {FINAL_EXAM_MODEL_A.totalMarks}
                </p>
              </div>
              <button
                type="button"
                onClick={resetExam}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#D97A1B] rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? 'إعادة الاختبار' : 'Retake Exam'}
              </button>
            </div>
          )}

          {/* Part A: MCQ */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              A. Multiple Choice (5 marks)
            </h2>
            {FINAL_EXAM_MODEL_A.partA.map((q) => (
              <div key={q.num} className="pt-3 border-t border-[#E2E8F0]/70 first:border-t-0 first:pt-0 space-y-2.5">
                <p className="text-sm font-medium text-[#1F2937]">
                  {q.num}. {q.prompt}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {q.options.map((opt, idx) => {
                    const selected = examA[q.num] === idx;
                    let cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#D97A1B]';
                    if (examSubmitted) {
                      if (idx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (selected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else if (selected) {
                      cls = 'bg-[#D97A1B] border-[#D97A1B] text-[#FFFFFF] font-semibold';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={examSubmitted}
                        onClick={() => setExamA((p) => ({ ...p, [q.num]: idx }))}
                        className={`px-3 py-2 text-xs border rounded-md cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {examSubmitted && (
                  <p className="text-xs text-[#B45E09]" dir="rtl">
                    {q.explanationAr}
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* Part B: Word Bank */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              B. Complete with Word Bank (5 marks)
            </h2>
            <p className="text-xs font-mono text-[#B45E09] bg-[#FFF4D6] p-3 rounded-md">
              Word bank: {FINAL_EXAM_MODEL_A.partB.wordBank.join('  ·  ')}
            </p>
            {FINAL_EXAM_MODEL_A.partB.items.map((q) => (
              <div key={q.num} className="space-y-2 pt-2 border-t border-[#E2E8F0]/60 first:border-t-0">
                <p className="text-sm text-[#1F2937]">
                  {q.num}. {q.prompt}
                </p>
                <select
                  disabled={examSubmitted}
                  value={examB[q.num] || ''}
                  onChange={(e) => setExamB((p) => ({ ...p, [q.num]: e.target.value }))}
                  className="w-full sm:w-80 p-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
                >
                  <option value="">{isAr ? 'اختر التعبير...' : 'Select expression...'}</option>
                  {FINAL_EXAM_MODEL_A.partB.wordBank.map((wb) => (
                    <option key={wb} value={wb}>
                      {wb}
                    </option>
                  ))}
                </select>
                {examSubmitted && (
                  <p className="text-xs text-emerald-800">
                    Answer: <strong>{q.answer}</strong> — <span dir="rtl">{q.explanationAr}</span>
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* Part C: Matching */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              C. Match the Meanings (5 marks)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-lg text-xs">
              {FINAL_EXAM_MODEL_A.partC.definitions.map((d) => (
                <div key={d.key}>
                  <strong className="font-mono text-[#D97A1B]">{d.key}.</strong> {d.text}
                </div>
              ))}
            </div>
            <div className="space-y-2.5">
              {FINAL_EXAM_MODEL_A.partC.items.map((q) => (
                <div key={q.num} className="flex flex-wrap items-center justify-between gap-3 py-1.5 border-b border-[#E2E8F0]/60">
                  <span className="text-sm font-medium text-[#1F2937]">
                    {q.num}. {q.idiom}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      disabled={examSubmitted}
                      value={examC[q.num] || ''}
                      onChange={(e) => setExamC((p) => ({ ...p, [q.num]: e.target.value }))}
                      className="px-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md font-mono"
                    >
                      <option value="">—</option>
                      {['A', 'B', 'C', 'D', 'E'].map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                    {examSubmitted && (
                      <span className="text-xs font-mono text-emerald-700 font-semibold">
                        ({q.answerKey})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Part D: True / False */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              D. True or False (5 marks)
            </h2>
            {FINAL_EXAM_MODEL_A.partD.map((q) => (
              <div key={q.num} className="space-y-2 pt-2 border-t border-[#E2E8F0]/60 first:border-t-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-sm text-[#1F2937]">
                    {q.num}. {q.statement}
                  </p>
                  <div className="flex gap-2 shrink-0">
                    {[true, false].map((val) => {
                      const active = examD[q.num] === val;
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          disabled={examSubmitted}
                          onClick={() => setExamD((p) => ({ ...p, [q.num]: val }))}
                          className={`px-3.5 py-1.5 text-xs font-semibold border rounded-md cursor-pointer ${
                            active
                              ? 'bg-[#D97A1B] text-[#FFFFFF] border-[#D97A1B]'
                              : 'bg-[#F8FAFC] text-[#D97A1B] border-[#E2E8F0]'
                          }`}
                        >
                          {val ? 'True' : 'False'}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {examSubmitted && (
                  <p className="text-xs text-[#B45E09]" dir="rtl">
                    {q.explanationAr}
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* Part E: Correct the Idiom */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              E. Correct the Idiom (5 marks)
            </h2>
            {FINAL_EXAM_MODEL_A.partE.map((q) => (
              <div key={q.num} className="space-y-2 pt-2 border-t border-[#E2E8F0]/60 first:border-t-0">
                <p className="text-sm text-[#1F2937]">
                  {q.num}. <strong>{q.wrongExpression}</strong>{' '}
                  <span className="text-xs text-slate-600">({q.clue})</span>
                </p>
                <input
                  type="text"
                  disabled={examSubmitted}
                  value={examE[q.num] || ''}
                  onChange={(e) => setExamE((p) => ({ ...p, [q.num]: e.target.value }))}
                  placeholder={`Replace "${q.wrongWord}" with...`}
                  className="w-full sm:w-72 px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
                />
                {examSubmitted && (
                  <p className="text-xs text-emerald-800">
                    Correct: <strong>{q.fullCorrect}</strong> — <span dir="rtl">{q.meaningAr}</span>
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* Part F: Rewrite */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#1F2937]">
              F. Rewrite Using the Given Idiom (5 marks)
            </h2>
            {FINAL_EXAM_MODEL_A.partF.map((q) => (
              <div key={q.num} className="space-y-2 pt-2 border-t border-[#E2E8F0]/60 first:border-t-0">
                <p className="text-sm text-[#1F2937]">
                  {q.num}. {q.originalSentence}{' '}
                  <strong className="text-[#D97A1B]">({q.requiredIdiom})</strong>
                </p>
                <input
                  type="text"
                  disabled={examSubmitted}
                  value={examF[q.num] || ''}
                  onChange={(e) => setExamF((p) => ({ ...p, [q.num]: e.target.value }))}
                  placeholder="Write your rewritten sentence..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
                />
                {examSubmitted && (
                  <p className="text-xs text-emerald-800">
                    Model: <strong>{q.modelAnswer}</strong> — <span dir="rtl">{q.meaningAr}</span>
                  </p>
                )}
              </div>
            ))}
          </section>

          {!examSubmitted && (
            <button
              type="button"
              onClick={submitExam}
              className="px-7 py-3 text-sm font-semibold text-[#D97A1B] bg-[#FFFFFF] hover:bg-[#3B6EA5] rounded-lg cursor-pointer"
            >
              {isAr ? 'تسليم وتصحيح الاختبار النهائي' : 'Submit & Grade Final Exam'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
