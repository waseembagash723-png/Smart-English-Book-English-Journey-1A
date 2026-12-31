import { useMemo, useState } from 'react';
import { Search, Volume2, FileText, ArrowRight } from 'lucide-react';
import type { IdiomRegion, Lang } from '../types';
import { ALL_IDIOMS, ALL_TOPICS, IDIOM_CHAPTERS } from '../data/idiomsIndex';
import { speakLine } from '../lib/audio';

interface IdiomsDirectoryViewProps {
  lang: Lang;
  onOpenTopic: (topicId: string) => void;
  onOpenPdfPage: (page: number) => void;
}

const REGION_LABELS: Record<IdiomRegion | 'all', { en: string; ar: string }> = {
  all: { en: 'All Origins', ar: 'جميع الأنواع' },
  general: { en: 'Core Everyday', ar: 'يومية عامة' },
  american: { en: 'American', ar: 'أمريكية' },
  british: { en: 'British', ar: 'بريطانية' },
  australian: { en: 'Australian', ar: 'أسترالية' },
  literary: { en: 'Literary', ar: 'أدبية' },
  classic: { en: 'Classic', ar: 'كلاسيكية' },
  modern: { en: 'Modern', ar: 'معاصرة' },
};

export default function IdiomsDirectoryView({
  lang,
  onOpenTopic,
  onOpenPdfPage,
}: IdiomsDirectoryViewProps) {
  const isAr = lang === 'ar';
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<IdiomRegion | 'all'>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_IDIOMS.filter((item) => {
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (regionFilter !== 'all' && (item.region || 'general') !== regionFilter) return false;
      if (!q) return true;
      return (
        item.idiom.toLowerCase().includes(q) ||
        item.meaningEn.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q) ||
        item.meaningAr.includes(q)
      );
    });
  }, [query, chapterFilter, regionFilter]);

  const handlePlay = async (id: string, text: string) => {
    setPlayingId(id);
    try {
      await speakLine({ text, engine: 'studio' });
    } finally {
      setPlayingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6 border-b border-[#E2E8F0]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D97A1B]">
          {isAr ? 'الفهرس التفاعلي الشامل' : 'Searchable Reference'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
          {isAr ? 'جميع التعبيرات الاصطلاحية' : 'Complete Idioms Directory'}
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          {isAr
            ? `ابحث بالعربية أو الإنجليزية في ${ALL_IDIOMS.length} تعبيراً من الكتاب، مع النطق الفوري والانتقال المباشر للصفحة.`
            : `Search across ${ALL_IDIOMS.length} curated expressions from English Idioms Part 2 in English or Arabic.`}
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#D97A1B]/45 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث عن تعبير، معنى عربي، أو مثال...'
                : 'Search idiom, English meaning, Arabic, or example...'
            }
            className="w-full ps-10 pe-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:border-[#3B6EA5] focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="w-full py-2.5 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:border-[#3B6EA5] focus:outline-none"
          >
            <option value="all">{isAr ? 'كل الفصول (1–5)' : 'All Chapters (1–5)'}</option>
            {IDIOM_CHAPTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {isAr ? `الفصل ${ch.number}: ${ch.titleAr}` : `Ch. ${ch.number}: ${ch.title}`}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as IdiomRegion | 'all')}
            className="w-full py-2.5 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:border-[#3B6EA5] focus:outline-none"
          >
            {(Object.keys(REGION_LABELS) as Array<IdiomRegion | 'all'>).map((key) => (
              <option key={key} value={key}>
                {isAr ? REGION_LABELS[key].ar : REGION_LABELS[key].en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-xs font-mono text-[#D97A1B]/60 tabular-nums">
        {isAr ? `النتائج: ${filtered.length} تعبير` : `Showing ${filtered.length} expressions`}
      </p>

      {/* Results List */}
      <div className="mt-3 divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {isAr ? 'لم يتم العثور على تعبير مطابق.' : 'No idioms match your search filter.'}
          </div>
        ) : (
          filtered.map((item) => {
            const topic = ALL_TOPICS.find((t) => t.id === item.topicId);
            const region = item.region || 'general';
            return (
              <div
                key={item.id}
                className="p-5 hover:bg-[#F8FAFC]/70 transition-colors grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-5">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePlay(item.id, item.idiom)}
                      className={`mt-0.5 p-2 rounded-md border transition-colors cursor-pointer shrink-0 ${
                        playingId === item.id
                          ? 'bg-[#D97A1B] text-[#FFFFFF] border-[#D97A1B]'
                          : 'bg-[#FFF4D6] text-[#B45E09] border-[#3B6EA5]/35 hover:bg-[#D97A1B] hover:text-[#FFFFFF]'
                      }`}
                      aria-label={`Pronounce ${item.idiom}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="text-lg font-bold text-[#1F2937]">
                        {item.idiom}
                      </h2>
                      <p className="font-mono text-[11px] text-slate-500 mt-0.5">{item.ipa}</p>
                      <p className="text-sm font-medium text-[#B45E09] mt-1.5" dir="rtl">
                        {item.meaningAr}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-1.5">
                  <p className="text-sm text-[#1F2937] leading-relaxed">{item.meaningEn}</p>
                  <p className="text-xs italic text-[#D97A1B]/70">“{item.exampleEn}”</p>
                </div>

                <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between gap-2 text-xs">
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {region !== 'general'
                      ? `${isAr ? REGION_LABELS[region].ar : REGION_LABELS[region].en} · `
                      : ''}
                    PDF p.{item.pdfPage}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenPdfPage(item.pdfPage)}
                      className="inline-flex items-center gap-1 text-[#D97A1B]/75 hover:text-[#D97A1B] cursor-pointer"
                      title="Open PDF page"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF
                    </button>
                    {topic && (
                      <button
                        type="button"
                        onClick={() => onOpenTopic(topic.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#D97A1B] hover:text-[#D97A1B] cursor-pointer"
                      >
                        {isAr ? 'الدرس' : 'Study'}
                        <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
