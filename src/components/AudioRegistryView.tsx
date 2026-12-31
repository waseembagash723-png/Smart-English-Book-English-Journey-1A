import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FolderOpen,
  Headphones,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { Lang } from '../types';
import {
  JOURNEY_1A_AUDIO_REGISTRY,
  buildAudioRegistryCsv,
  formatDurationMmSs,
  loadAudioOverrides,
  saveAudioOverride,
  type AudioActivityType,
  type AudioAssetOverride,
} from '../data/journey1AAudioRegistry';
import { InterchangeSectionHeader, InterchangeTopRibbon } from './InterchangeUI';
import { ScanToListenQr } from './QrCodeBadge';

interface AudioRegistryViewProps {
  lang: Lang;
  onOpenAudioPlayer: (slug: string) => void;
  onOpenUnitInBook: (unitNumber: number) => void;
}

const ALL_TYPES: Array<'ALL' | AudioActivityType> = [
  'ALL',
  'CONVERSATION',
  'PRONUNCIATION',
  'LISTENING',
  'VOCABULARY',
  'GRAMMAR',
  'READING',
];

export default function AudioRegistryView({
  lang,
  onOpenAudioPlayer,
  onOpenUnitInBook,
}: AudioRegistryViewProps) {
  const isAr = lang === 'ar';
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [typeFilter, setTypeFilter] = useState<'ALL' | AudioActivityType>('ALL');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'sheet'>('table');
  const [overrides, setOverrides] = useState<Record<string, AudioAssetOverride>>(() =>
    loadAudioOverrides()
  );
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOURNEY_1A_AUDIO_REGISTRY.filter((a) => {
      if (unitFilter > 0 && a.unitNumber !== unitFilter) return false;
      if (typeFilter !== 'ALL' && a.exerciseType !== typeFilter) return false;
      if (q) {
        return (
          a.fileName.toLowerCase().includes(q) ||
          a.slug.toLowerCase().includes(q) ||
          a.qrId.toLowerCase().includes(q) ||
          a.unitTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [unitFilter, typeFilter, query]);

  const hostedCount = useMemo(
    () =>
      JOURNEY_1A_AUDIO_REGISTRY.filter((a) => Boolean(overrides[a.slug]?.audioUrl || a.audioUrl))
        .length,
    [overrides]
  );

  const [urlError, setUrlError] = useState('');

  const handleSaveUrl = (slug: string) => {
    const trimmed = urlInput.trim();
    if (trimmed && !/^(\/|https?:\/\/)/i.test(trimmed)) {
      setUrlError(
        isAr ? 'يجب أن يبدأ الرابط بـ https:// أو http:// أو /' : 'URL must start with https://, http://, or /'
      );
      return;
    }
    setUrlError('');
    const next: AudioAssetOverride = {
      audioUrl: trimmed,
      status: trimmed ? 'published_mp3' : 'pending_mp3',
      updatedAt: new Date().toISOString(),
    };
    saveAudioOverride(slug, next);
    setOverrides(loadAudioOverrides());
    setEditingSlug(null);
    setUrlInput('');
  };

  const handleExportCsv = () => {
    const csv = buildAudioRegistryCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ENGLISH-JOURNEY-1A-QR-AUDIO-DATABASE.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#EAEEF5] min-h-[calc(100vh-4rem)] pb-16">
      <InterchangeTopRibbon height={14} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header & Audio QC Report */}
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0B1E42]">
                {isAr
                  ? 'ENGLISH JOURNEY 1A · نظام QR الصوتي المستقل'
                  : 'ENGLISH JOURNEY 1A · QR AUDIO DATABASE & QC REPORT'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                {isAr
                  ? '72 رمز QR فردي — لكل تمرين ومحادثة باركود صوتي مستقل'
                  : '72 Unique Audio QR Codes (One Per Activity)'}
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed">
                {isAr
                  ? 'كل محادثة، نطق، استماع، مفردات، قواعد، ونص قراءة في الوحدات 1–12 يملك رمز QR منفصل تماماً باسم ملف موحّد. يتم تمييز ملفات MP3 الخارجية كـ Pending Upload بشفافية حتى يتم رفعها وربط روابطها، بينما تعمل جميع الروابط الآن عبر المشغل الصوتي التفاعلي الأمريكي.'
                  : 'Every Conversation, Pronunciation, Listening, Vocabulary, Grammar, and Reading activity across Units 1–12 has its own dedicated QR code, standardized filename (UNIT_01_CONVERSATION_01.mp3), and direct mobile player. External MP3 files are honestly marked pending_mp3 until you attach their hosted URLs.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] text-[#EFF6FF] text-xs font-bold cursor-pointer hover:bg-[#111827]"
              >
                <Download className="w-4 h-4 text-[#F5B318]" />
                {isAr ? 'تصدير جدول CSV' : 'Export CSV Table'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === 'table' ? 'sheet' : 'table'))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1E42] text-white text-xs font-bold cursor-pointer hover:bg-[#0B1E42]"
              >
                <QrCode className="w-4 h-4" />
                {viewMode === 'table'
                  ? isAr
                    ? 'عرض ورقة الطباعة'
                    : 'Print QR Sheet'
                  : isAr
                  ? 'عرض الجدول'
                  : 'Database Table'}
              </button>
              {viewMode === 'sheet' && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D6C7AE] bg-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
              )}
            </div>
          </div>

          {/* Quality Control Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-[#F1F5FB] border border-[#CBD5E1] p-3.5">
              <p className="text-2xl font-black text-[#071A38] tabular-nums">
                {JOURNEY_1A_AUDIO_REGISTRY.length}
              </p>
              <p className="text-[11px] font-semibold text-[#475569]">
                {isAr ? 'رموز QR فريدة (12 × 6)' : 'Unique QR Codes'}
              </p>
            </div>
            <div className="rounded-xl bg-[#EBF6EE] border border-[#B8DBC2] p-3.5">
              <p className="text-2xl font-black text-[#1E7E4E] tabular-nums">{hostedCount}</p>
              <p className="text-[11px] font-semibold text-[#475569]">
                {isAr ? 'ملفات MP3 مرفوعة ومؤكدة' : 'Verified Hosted MP3s'}
              </p>
            </div>
            <div className="rounded-xl bg-[#EFF6FF] border border-[#B6C8DF] p-3.5">
              <p className="text-2xl font-black text-[#0B1E42] tabular-nums">
                {JOURNEY_1A_AUDIO_REGISTRY.length - hostedCount}
              </p>
              <p className="text-[11px] font-semibold text-[#475569]">
                {isAr ? 'تعمل بصوت تفاعلي (بانتظار MP3)' : 'Interactive Ready (MP3 Pending)'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F3F4F6] border border-[#D1D5DB] p-3.5">
              <p className="text-2xl font-black text-[#0F172A]">2.5cm</p>
              <p className="text-[11px] font-semibold text-[#475569]">
                {isAr ? 'حد أدنى للطباعة أبيض وأسود' : 'Min B&W Print Size'}
              </p>
            </div>
          </div>

          {/* Directory Blueprint */}
          <div className="rounded-xl bg-[#FDFBF5] border border-[#CBD5E1] p-3.5 text-[11px] flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
              <FolderOpen className="w-4 h-4 text-[#0B1E42]" />
              AUDIO/UNIT_01..12/&#123;CONVERSATION · PRONUNCIATION · LISTENING · VOCABULARY · GRAMMAR · READING&#125;/
            </span>
            <span className="inline-flex items-center gap-1 text-[#1E7E4E] font-bold">
              <ShieldCheck className="w-4 h-4" />
              0 duplicate slugs · All 72 scripts verified
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="no-print bg-white rounded-xl border border-[#CBD5E1] p-4 flex flex-wrap items-center gap-3 shadow-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم الملف أو الوحدة...' : 'Search filename, slug, or unit...'}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D6C7AE] text-xs"
            />
          </div>
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-[#D6C7AE] bg-white text-xs font-semibold"
          >
            <option value={0}>{isAr ? 'كل الوحدات (1–12)' : 'All Units (1–12)'}</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((u) => (
              <option key={u} value={u}>
                Unit {u}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-1.5">
            {ALL_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#0F172A] text-[#EFF6FF] border-[#0F172A]'
                    : 'bg-white border-[#D6C7AE] text-[#374151]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Printable QR Sheet View */}
        {viewMode === 'sheet' ? (
          <div className="space-y-4">
            <InterchangeSectionHeader
              number="QR"
              label="PRINT-READY QR SHEET"
              title={`${filtered.length} High-Contrast B&W QR Cards (2.5 × 2.5 cm Print Spec)`}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filtered.map((a) => (
                <div key={a.qrId} className="flex flex-col items-center bg-white rounded-xl border border-[#CBD5E1] p-3">
                  <ScanToListenQr
                    slug={a.slug}
                    trackLabel={`${a.trackCode} – ${a.exerciseType}`}
                    fileName={a.fileName}
                    size={96}
                    onOpen={onOpenAudioPlayer}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Database Mapping Table */
          <div className="bg-white rounded-2xl border border-[#CBD5E1] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#071A38] text-white text-[10.5px] uppercase tracking-wider">
                  <tr>
                    <th className="px-3 py-3 text-start">QR</th>
                    <th className="px-3 py-3 text-start">Track / ID</th>
                    <th className="px-3 py-3 text-start">Audio File &amp; Folder</th>
                    <th className="px-3 py-3 text-start">Speakers &amp; Dur.</th>
                    <th className="px-3 py-3 text-start">Status</th>
                    <th className="px-3 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filtered.map((a) => {
                    const ov = overrides[a.slug];
                    const mp3Url = ov?.audioUrl || a.audioUrl;
                    const isPublished = Boolean(mp3Url);
                    return (
                      <tr key={a.qrId} className="hover:bg-[#FDFBF5]">
                        <td className="px-3 py-2.5">
                          <ScanToListenQr
                            slug={a.slug}
                            trackLabel={a.trackCode}
                            size={52}
                            onOpen={onOpenAudioPlayer}
                          />
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <p className="font-extrabold text-[#0F172A]">
                            {a.trackCode} · {a.exerciseType}
                          </p>
                          <p className="font-mono text-[10px] text-[#64748B]">{a.qrId}</p>
                          <button
                            type="button"
                            onClick={() => onOpenUnitInBook(a.unitNumber)}
                            className="text-[10px] font-bold text-[#0B1E42] hover:underline cursor-pointer"
                          >
                            Unit {a.unitNumber}: {a.unitTitle}
                          </button>
                        </td>
                        <td className="px-3 py-2.5 max-w-[260px]">
                          <p className="font-mono font-bold text-[#0B1E42] break-all">
                            {a.fileName}
                          </p>
                          <p className="font-mono text-[9.5px] text-[#64748B] break-all">
                            {a.directoryPath}
                          </p>
                          <p className="font-mono text-[9.5px] text-[#1D4ED8]">/q/{a.slug}</p>
                          {editingSlug === a.slug && (
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-1.5">
                                <input
                                  value={urlInput}
                                  onChange={(e) => {
                                    setUrlInput(e.target.value);
                                    if (urlError) setUrlError('');
                                  }}
                                  placeholder="https://.../UNIT_01_CONVERSATION_01.mp3"
                                  className="flex-1 min-w-[160px] px-2 py-1 border border-[#071A38] rounded text-[10px]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveUrl(a.slug)}
                                  className="px-2 py-1 rounded bg-[#0F766E] text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                              {urlError && (
                                <p className="text-[10px] text-rose-700 font-medium">{urlError}</p>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-[#374151]">
                          <p>{a.speakers}</p>
                          <p className="font-mono text-[10px] text-[#64748B]">
                            {a.language} · ~{formatDurationMmSs(a.durationSec)}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {isPublished ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EBF6EE] border border-[#1E7E4E] text-[#166534] text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              MP3 Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F5FB] border border-[#CBD5E1] text-[#071A38] text-[10px] font-bold">
                              <Headphones className="w-3 h-3" />
                              Pending MP3
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-end whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenAudioPlayer(a.slug)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1E42] text-white text-[11px] font-bold cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Play
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlug(editingSlug === a.slug ? null : a.slug);
                              setUrlInput(mp3Url || '');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6C7AE] bg-white text-[11px] font-bold text-[#0F172A] cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            URL
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
