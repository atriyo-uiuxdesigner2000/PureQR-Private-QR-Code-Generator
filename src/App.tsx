import { useCallback, useEffect, useMemo, useState } from 'react';
import { Infinity as InfinityIcon, Lock, QrCode, ShieldCheck } from 'lucide-react';
import { AdSlot } from './components/AdSlot';
import { ContentForm } from './components/ContentForm';
import { DesignControls } from './components/DesignControls';
import { FaqSection } from './components/FaqSection';
import { MobileStickyPreviewBar } from './components/MobileStickyPreviewBar';
import { PreviewPanel } from './components/PreviewPanel';
import { QrCodeRenderer } from './components/QrCodeRenderer';
import {
  DEFAULT_CONTENT_DATA,
  DEFAULT_STYLE_CONFIG,
  QRContentData,
  QRContentType,
  QRHistoryItem,
  QRStyleConfig,
} from './types/qr';
import {
  buildQrPayload,
  evaluateScannability,
  getSummaryLabel,
  hasCustomUserInput,
} from './utils/qrFormatters';

const HISTORY_STORAGE_KEY = 'pureqr_recent_history_v1';
const MAX_HISTORY_ITEMS = 5;

function loadStoredHistory(): QRHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ITEMS) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [contentType, setContentType] = useState<QRContentType>('url');
  const [contentData, setContentData] = useState<QRContentData>(DEFAULT_CONTENT_DATA);
  const [styleConfig, setStyleConfig] = useState<QRStyleConfig>(DEFAULT_STYLE_CONFIG);
  const [history, setHistory] = useState<QRHistoryItem[]>(loadStoredHistory);

  const payload = useMemo(
    () => buildQrPayload(contentType, contentData),
    [contentType, contentData]
  );

  const summaryLabel = useMemo(
    () => getSummaryLabel(contentType, contentData),
    [contentType, contentData]
  );

  const scannability = useMemo(
    () =>
      evaluateScannability(
        styleConfig.qrColor,
        styleConfig.bgColor,
        styleConfig.transparentBg
      ),
    [styleConfig.qrColor, styleConfig.bgColor, styleConfig.transparentBg]
  );

  const persistHistory = useCallback((items: QRHistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, []);

  const saveToHistory = useCallback(() => {
    if (!hasCustomUserInput(contentType, contentData)) return;

    const newItem: QRHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: summaryLabel,
      contentType,
      contentData,
      styleConfig,
      createdAt: Date.now(),
    };

    setHistory((prev) => {
      // Deduplicate matching label + contentType so repeated edits stay clean
      const filtered = prev.filter(
        (existing) =>
          !(existing.contentType === contentType && existing.label === summaryLabel)
      );
      const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, [contentData, contentType, styleConfig, summaryLabel]);

  // Auto-save meaningful user edits after a short pause so work survives page refresh
  useEffect(() => {
    if (!hasCustomUserInput(contentType, contentData)) return;
    const isDefaultUrlOnly =
      contentType === 'url' &&
      contentData.url === DEFAULT_CONTENT_DATA.url &&
      styleConfig.qrColor === DEFAULT_STYLE_CONFIG.qrColor;
    if (isDefaultUrlOnly) return;

    const timer = window.setTimeout(() => {
      saveToHistory();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [contentData, contentType, saveToHistory, styleConfig]);

  const handleDataChange = (patch: Partial<QRContentData>) => {
    setContentData((prev) => ({ ...prev, ...patch }));
  };

  const handleStyleChange = (patch: Partial<QRStyleConfig>) => {
    setStyleConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleFixColors = () => {
    setStyleConfig((prev) => ({
      ...prev,
      qrColor: '#0F172A',
      bgColor: '#FFFFFF',
      transparentBg: false,
    }));
  };

  const handleResetStyle = () => {
    setStyleConfig(DEFAULT_STYLE_CONFIG);
  };

  const handleLoadHistory = (item: QRHistoryItem) => {
    setContentType(item.contentType);
    setContentData(item.contentData);
    setStyleConfig(item.styleConfig);
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const handleJumpToPreview = () => {
    const el = document.getElementById('preview-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasPrintFrame = styleConfig.framePreset !== 'none';
  const printFrameText = (styleConfig.frameText || 'SCAN ME').trim().toUpperCase();

  return (
    <>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 print:hidden">
      {/* Compact Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="/"
            className="inline-flex items-center gap-2 font-display font-bold text-lg text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <QrCode className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>PureQR</span>
          </a>

          <span className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap truncate">
            Free Static QR Generator
          </span>
        </div>
      </header>

      {/* Mobile Sticky Mini-Preview Bar (<1024px) */}
      <MobileStickyPreviewBar
        payload={payload}
        summaryLabel={summaryLabel}
        style={styleConfig}
        scannability={scannability}
        onJumpToPreview={handleJumpToPreview}
      />

      {/* Hero Title + 3-Badge Trust Strip */}
      <section className="max-w-6xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-5 pb-2">
        <div className="max-w-3xl">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[2rem] font-extrabold tracking-[-0.025em] text-slate-900 text-balance">
            Create Your QR Code <span className="text-blue-600">in Seconds</span>
          </h1>

          {/* Clean 3-Badge Trust Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 inline-flex items-center justify-center shrink-0">
                <InfinityIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-medium text-slate-700">Never Expires (100% Static)</span>
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-medium text-slate-700">No Sign-Up Needed</span>
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 inline-flex items-center justify-center shrink-0">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-medium text-slate-700">100% Private (Runs in Browser)</span>
            </span>
          </div>
        </div>
      </section>

      {/* AdSense-Safe Slot 1: Above Main 2-Column Grid */}
      <div className="max-w-6xl w-full mx-auto px-3 sm:px-6 py-1">
        <AdSlot variant="top-banner" />
      </div>

      {/* Main 2-Column Workspace */}
      <main className="flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4">
          {/* Left Panel: Content & Customization */}
          <div className="lg:col-span-7 min-w-0 space-y-5">
            <ContentForm
              contentType={contentType}
              contentData={contentData}
              onTypeChange={setContentType}
              onDataChange={handleDataChange}
            />

            <DesignControls
              style={styleConfig}
              onStyleChange={handleStyleChange}
              onResetStyle={handleResetStyle}
            />
          </div>

          {/* Right Panel: Sticky Live Preview, Scannability Meter & Free Exports */}
          <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-6 lg:self-start">
            <PreviewPanel
              payload={payload}
              summaryLabel={summaryLabel}
              style={styleConfig}
              scannability={scannability}
              onFixColors={handleFixColors}
              history={history}
              onLoadHistory={handleLoadHistory}
              onClearHistory={handleClearHistory}
              onRecordExportHistory={saveToHistory}
            />
          </div>
        </div>

        {/* Clean Accordion FAQ Section */}
        <FaqSection />
      </main>

      {/* AdSense-Safe Slot 2: Below Main 2-Column Grid, Above Footer */}
      <div className="max-w-6xl w-full mx-auto px-3 sm:px-6 pt-2 pb-6">
        <AdSlot variant="bottom-rectangle" />
      </div>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="text-center sm:text-left">
            All QR codes are generated locally in your browser. Your links, passwords, and payment details are never uploaded.
          </p>
          <p className="whitespace-nowrap shrink-0">
            © {new Date().getFullYear()} PureQR
          </p>
        </div>
      </footer>
      </div>

      {/* Print-Only Centered High-Res QR Sheet */}
      <div
        id="print-only-qr"
        className="hidden print:flex print:flex-col print:items-center print:justify-center print:min-h-screen print:w-full print:bg-white print:p-8"
      >
        {hasPrintFrame ? (
          <div
            className="inline-flex flex-col items-center p-5 rounded-3xl border-4"
            style={{
              backgroundColor: styleConfig.transparentBg
                ? 'transparent'
                : styleConfig.bgColor,
              borderColor: styleConfig.qrColor,
            }}
          >
            <QrCodeRenderer payload={payload} style={styleConfig} size={360} />
            <div
              className="w-full mt-4 px-5 py-3 rounded-2xl text-center font-display font-bold text-2xl tracking-wider text-white"
              style={{ backgroundColor: styleConfig.qrColor }}
            >
              {printFrameText || 'SCAN ME'}
            </div>
          </div>
        ) : (
          <div
            className="p-5 rounded-3xl"
            style={{
              backgroundColor: styleConfig.transparentBg
                ? 'transparent'
                : styleConfig.bgColor,
            }}
          >
            <QrCodeRenderer payload={payload} style={styleConfig} size={380} />
          </div>
        )}
      </div>
    </>
  );
}
