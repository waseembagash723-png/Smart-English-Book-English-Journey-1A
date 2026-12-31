import { useState } from 'react';
import { Printer, Search, ArrowRight, QrCode } from 'lucide-react';
import type { Lang, QrLink } from '../types';
import QrCodeBadge from './QrCodeBadge';

interface QrHubViewProps {
  lang: Lang;
  qrLinks: QrLink[];
  onResolveSlug: (slug: string) => void;
}

export default function QrHubView({ lang, qrLinks, onResolveSlug }: QrHubViewProps) {
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [slugInput, setSlugInput] = useState('');

  const filtered = qrLinks.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.slug.toLowerCase().includes(q) ||
      item.label.toLowerCase().includes(q) ||
      item.labelAr.includes(q)
    );
  });

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = slugInput.trim().replace(/^.*\/q\//, '');
    if (cleaned) onResolveSlug(cleaned);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D97A1B]">
            {isAr ? 'الربط بين الكتاب الورقي والمنصة' : 'Print-to-Digital Bridge'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] mt-1">
            {isAr ? 'مركز رموز QR الدائمة' : 'Dynamic QR Code Hub'}
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            {isAr
              ? 'كل فصل ودرس واختبار له رابط دائم (/q/slug). يمكنك طباعة هذه الرموز داخل كتاب كناري وتحديث المحتوى في أي وقت دون إعادة الطباعة.'
              : 'Every chapter, topic, quiz, and exam uses a permanent URL (/q/slug). Print these codes directly inside your Kanari book and update digital content anytime without changing the printed code.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#D97A1B] hover:bg-[#B45E09] rounded-lg cursor-pointer shrink-0"
        >
          <Printer className="w-4 h-4 text-[#FFFFFF]" />
          {isAr ? 'طباعة ورقة الرموز' : 'Print QR Sheet'}
        </button>
      </div>

      {/* Quick Slug Lookup + Search */}
      <div className="no-print mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <form onSubmit={handleOpen} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex gap-2">
          <div className="relative flex-1">
            <QrCode className="w-4 h-4 text-[#D97A1B] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder={isAr ? 'أدخل رمز الصفحة مثل kanari-ch1...' : 'Paste slug (e.g. kanari-quiz-06)'}
              className="w-full ps-9 pe-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-md font-mono"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#D97A1B] bg-[#FFFFFF] hover:bg-[#3B6EA5] rounded-md cursor-pointer"
          >
            {isAr ? 'فتح' : 'Open'}
            <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </form>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center gap-2">
          <Search className="w-4 h-4 text-[#D97A1B]/45 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'صفِّ الرموز حسب العنوان أو رقم الصفحة...' : 'Filter QR codes by chapter, quiz, or slug...'}
            className="w-full text-sm bg-transparent focus:outline-none"
          />
        </div>
      </div>

      {/* Print-ready QR Grid */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.slug}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 break-inside-avoid"
          >
            <div>
              <p className="font-mono text-[11px] text-[#D97A1B] tabular-nums">
                PDF p.{item.pageNumber} · {item.section}
              </p>
              <h2 className="font-display text-base font-semibold text-[#1F2937] mt-1">
                {isAr ? item.labelAr : item.label}
              </h2>
            </div>
            <QrCodeBadge
              slug={item.slug}
              label={item.label}
              size={124}
              onOpen={onResolveSlug}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
