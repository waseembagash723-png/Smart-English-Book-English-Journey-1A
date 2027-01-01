import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Download, ExternalLink, Headphones } from 'lucide-react';

interface QrCodeBadgeProps {
  slug: string;
  label?: string;
  size?: number;
  compact?: boolean;
  onOpen?: (slug: string) => void;
}

export function buildPermanentQrUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://english-journey-1a.app';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  return `${origin}${base}q/${encodeURIComponent(slug)}`;
}

/**
 * Pure black-and-white high-contrast QR Code generator with clean white quiet zone.
 */
export function useQrDataUrl(url: string, size: number): string {
  const [dataUrl, setDataUrl] = useState<string>('');
  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, {
      width: Math.max(240, size * 3),
      margin: 4, // crisp quiet zone for reliable printed camera scanning
      color: { dark: '#000000', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((src) => {
        if (!cancelled) setDataUrl(src);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [url, size]);
  return dataUrl;
}

export default function QrCodeBadge({
  slug,
  label,
  size = 148,
  compact = false,
  onOpen,
}: QrCodeBadgeProps) {
  const [copied, setCopied] = useState(false);
  const url = buildPermanentQrUrl(slug);
  const dataUrl = useQrDataUrl(url, size);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `ej1a-qr-${slug}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="bg-white border border-slate-300 p-2 rounded-lg inline-flex flex-col items-center">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR code for ${label || slug}`}
            width={size}
            height={size}
            className="block"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="bg-slate-100 animate-pulse rounded-sm"
          />
        )}
        <span className="mt-1.5 font-mono text-[10px] text-slate-700 tabular-nums max-w-[160px] truncate">
          {slug}
        </span>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F1F5FB] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F1F5FB] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Save PNG
          </button>
          {onOpen && (
            <button
              type="button"
              onClick={() => onOpen(slug)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#071A38] bg-[#F5F8FF] border border-[#C89B2B]/70 rounded-md hover:bg-[#E8EFFB] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#C89B2B]" />
              Open Audio
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Print-compliant Textbook "SCAN TO LISTEN" QR Card.
 * Renders pure black-and-white high-contrast QR code on white background
 * with clear quiet zone (>= 2.5 x 2.5 cm when printed via .qr-print-box).
 */
export function ScanToListenQr({
  slug,
  trackLabel,
  fileName,
  size = 86,
  printSize = false,
  onOpen,
}: {
  slug: string;
  trackLabel: string;
  fileName?: string;
  size?: number;
  printSize?: boolean;
  onOpen?: (slug: string) => void;
}) {
  const url = buildPermanentQrUrl(slug);
  const dataUrl = useQrDataUrl(url, size);

  const inner = (
    <div
      className={`bg-white border border-slate-900 rounded-lg inline-flex flex-col items-center text-center select-none ${
        printSize ? 'p-1.5 qr-print-card' : 'p-2'
      }`}
    >
      <div className="inline-flex items-center gap-1 text-[8.5px] font-black uppercase tracking-wider text-black mb-1">
        <Headphones className="w-3 h-3 shrink-0" />
        <span>SCAN TO LISTEN</span>
      </div>
      <div
        className={`bg-white flex items-center justify-center ${printSize ? 'w-[2.5cm] h-[2.5cm]' : ''}`}
        style={printSize ? undefined : { width: size, height: size }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`Scan to listen: ${trackLabel}`}
            className="w-full h-full block object-contain"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 animate-pulse" />
        )}
      </div>
      <span className="mt-1 text-[8.5px] font-extrabold text-black leading-tight max-w-[116px]">
        {trackLabel}
      </span>
      {fileName && (
        <span className="text-[7px] font-mono text-slate-600 leading-tight max-w-[116px] truncate">
          {fileName}
        </span>
      )}
    </div>
  );

  if (onOpen && !printSize) {
    return (
      <button
        type="button"
        onClick={() => onOpen(slug)}
        className="cursor-pointer transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] rounded-lg"
        title={`Open direct player: ${trackLabel}`}
      >
        {inner}
      </button>
    );
  }

  return inner;
}
