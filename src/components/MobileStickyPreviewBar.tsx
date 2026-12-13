import { AlertTriangle, ArrowDown, CheckCircle2 } from 'lucide-react';
import { QRStyleConfig, ScannabilityResult } from '../types/qr';
import { QrCodeRenderer } from './QrCodeRenderer';

interface MobileStickyPreviewBarProps {
  payload: string;
  summaryLabel: string;
  style: QRStyleConfig;
  scannability: ScannabilityResult;
  onJumpToPreview: () => void;
}

export function MobileStickyPreviewBar({
  payload,
  summaryLabel,
  style,
  scannability,
  onJumpToPreview,
}: MobileStickyPreviewBarProps) {
  return (
    <div className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.12)]">
      <div className="max-w-6xl mx-auto px-3 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-11 h-11 rounded-xl border border-slate-200/90 ring-1 ring-slate-900/5 p-0.5 shrink-0 flex items-center justify-center overflow-hidden shadow-2xs"
            style={{
              backgroundColor: style.transparentBg ? '#FFFFFF' : style.bgColor,
            }}
          >
            <QrCodeRenderer payload={payload} style={style} size={38} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {summaryLabel}
            </p>
            <p
              className={`text-[11px] font-medium inline-flex items-center gap-1 ${
                scannability.isGood ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {scannability.isGood ? (
                <>
                  <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">Easy to Scan</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">Low Contrast</span>
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onJumpToPreview}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap shadow-xs transition-all cursor-pointer"
        >
          <span>Download</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
