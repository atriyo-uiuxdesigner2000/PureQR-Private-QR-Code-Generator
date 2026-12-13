import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  History,
  Printer,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  ExportResolution,
  QRHistoryItem,
  QRStyleConfig,
  ScannabilityResult,
} from '../types/qr';
import {
  generatePngBlob,
  generateSvgString,
  triggerBlobDownload,
} from '../utils/qrExporter';
import { QrCodeRenderer } from './QrCodeRenderer';

interface PreviewPanelProps {
  payload: string;
  summaryLabel: string;
  style: QRStyleConfig;
  scannability: ScannabilityResult;
  onFixColors: () => void;
  history: QRHistoryItem[];
  onLoadHistory: (item: QRHistoryItem) => void;
  onClearHistory: () => void;
  onRecordExportHistory: () => void;
}

const RESOLUTIONS: { value: ExportResolution; label: string; sub: string }[] = [
  { value: 512, label: '512px', sub: 'Web' },
  { value: 1024, label: '1024px', sub: 'HD' },
  { value: 2048, label: '2048px', sub: 'Print' },
];

export function PreviewPanel({
  payload,
  summaryLabel,
  style,
  scannability,
  onFixColors,
  history,
  onLoadHistory,
  onClearHistory,
  onRecordExportHistory,
}: PreviewPanelProps) {
  const [resolution, setResolution] = useState<ExportResolution>(1024);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadingSvg, setDownloadingSvg] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [exportError, setExportError] = useState('');

  const hasFrame = style.framePreset !== 'none';
  const frameText = (style.frameText || 'SCAN ME').trim().toUpperCase();

  const safeFileSlug = summaryLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28) || 'qr-code';

  const handleDownloadPng = async () => {
    setExportError('');
    setDownloadingPng(true);
    try {
      const blob = await generatePngBlob(payload, style, resolution);
      triggerBlobDownload(blob, `${safeFileSlug}-${resolution}px.png`);
      onRecordExportHistory();
    } catch {
      setExportError('Could not generate PNG. Please try again.');
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleDownloadSvg = async () => {
    setExportError('');
    setDownloadingSvg(true);
    try {
      const svg = await generateSvgString(payload, style);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      triggerBlobDownload(blob, `${safeFileSlug}.svg`);
      onRecordExportHistory();
    } catch {
      setExportError('Could not generate SVG. Please try again.');
    } finally {
      setDownloadingSvg(false);
    }
  };

  const handleCopyImage = async () => {
    setExportError('');
    try {
      const blob = await generatePngBlob(payload, style, 1024);
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        setCopyStatus('copied');
        onRecordExportHistory();
        setTimeout(() => setCopyStatus('idle'), 2200);
      } else {
        setCopyStatus('error');
        setExportError('Clipboard image copy is not supported in this browser. Use Download PNG instead.');
        setTimeout(() => setCopyStatus('idle'), 2500);
      }
    } catch {
      setCopyStatus('error');
      setExportError('Browser blocked clipboard access. Please use Download PNG.');
      setTimeout(() => setCopyStatus('idle'), 2500);
    }
  };

  return (
    <div
      id="preview-card"
      className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.04)] space-y-3.5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
          Live Preview
        </h2>
        <span className="text-xs font-medium text-slate-500 truncate max-w-[180px] bg-slate-100/80 px-2.5 py-1 rounded-lg">
          {summaryLabel}
        </span>
      </div>

      {/* Centered QR Canvas Stage */}
      <div className="qr-checkerboard border border-slate-200/90 ring-1 ring-inset ring-slate-900/5 rounded-2xl p-3.5 sm:p-4 flex items-center justify-center min-h-[216px]">
        {hasFrame ? (
          <div
            className="inline-flex flex-col items-center p-2.5 rounded-2xl border-2 shadow-sm transition-colors max-w-full"
            style={{
              backgroundColor: style.transparentBg ? 'transparent' : style.bgColor,
              borderColor: style.qrColor,
            }}
          >
            <QrCodeRenderer payload={payload} style={style} size={176} />
            <div
              className="w-full mt-2 px-3 py-1.5 rounded-xl text-center font-display font-bold text-xs sm:text-sm tracking-wider text-white truncate"
              style={{ backgroundColor: style.qrColor }}
            >
              {frameText || 'SCAN ME'}
            </div>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden shadow-xs ring-1 ring-slate-900/5 max-w-full">
            <QrCodeRenderer payload={payload} style={style} size={196} />
          </div>
        )}
      </div>

      {/* Live Scannability Check Badge */}
      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border px-3 py-2.5 flex flex-col gap-2 ${
          scannability.isGood
            ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900'
            : 'bg-amber-50 border-amber-300 text-amber-950'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            {scannability.isGood ? (
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold leading-snug">
                {scannability.statusLabel}
              </p>
              {scannability.hint && (
                <p className="text-xs opacity-80 mt-0.5">{scannability.hint}</p>
              )}
            </div>
          </div>
          <span className="text-xs font-mono-tabular font-semibold opacity-80 shrink-0 pt-0.5">
            {scannability.ratio.toFixed(1)}:1
          </span>
        </div>

        {!scannability.isGood && (
          <button
            type="button"
            onClick={onFixColors}
            className="min-h-[40px] w-full px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fix Colors</span>
          </button>
        )}
      </div>

      {/* Resolution Selector */}
      <div>
        <span className="block text-xs font-medium text-slate-600 mb-2">
          PNG Export Size (Free &amp; No Watermark)
        </span>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/90 border border-slate-200/60 rounded-xl">
          {RESOLUTIONS.map((res) => {
            const active = resolution === res.value;
            return (
              <button
                key={res.value}
                type="button"
                onClick={() => setResolution(res.value)}
                className={`min-h-[44px] px-2 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-mono-tabular font-semibold">{res.label}</span>
                <span className="text-slate-500">({res.sub})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Export Buttons */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloadingPng}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-b from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-700 active:scale-[0.99] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{downloadingPng ? 'Preparing PNG…' : 'Download PNG'}</span>
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={downloadingSvg}
            className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <FileCode2 className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span>{downloadingSvg ? 'Saving…' : 'Download SVG (Vector)'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyImage}
            className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="text-emerald-700">Copied Image</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>Copy Image</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span>Print QR</span>
          </button>
        </div>

        {exportError && (
          <p className="text-xs text-rose-600 font-medium text-center pt-1">
            {exportError}
          </p>
        )}
      </div>

      {/* Recent History (Local Storage) */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <History className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Recent QR Codes (Saved Locally)</span>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="min-h-[36px] px-2 py-1 text-xs font-medium text-slate-500 hover:text-rose-600 inline-flex items-center gap-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400">
            Your last 5 created QR codes will appear here automatically.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onLoadHistory(item)}
                title={`Restore: ${item.label}`}
                className="min-h-[38px] max-w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-medium text-slate-700 hover:text-blue-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0 border border-slate-300"
                  style={{ backgroundColor: item.styleConfig.qrColor }}
                />
                <span className="truncate max-w-[180px]">{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
