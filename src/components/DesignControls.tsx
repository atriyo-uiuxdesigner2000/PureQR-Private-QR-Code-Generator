import { ChangeEvent, useRef, useState } from 'react';
import {
  Frame,
  ImagePlus,
  IndianRupee,
  Link2,
  MessageCircle,
  Palette,
  RotateCcw,
  Shapes,
  ShieldCheck,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  BuiltinLogoId,
  COLOR_PALETTES,
  QRCornerStyle,
  QRDotStyle,
  QRFramePreset,
  QRStyleConfig,
} from '../types/qr';

interface DesignControlsProps {
  style: QRStyleConfig;
  onStyleChange: (patch: Partial<QRStyleConfig>) => void;
  onResetStyle: () => void;
}

type DesignTab = 'colors' | 'shape' | 'logo' | 'frame';

const DESIGN_TABS: { id: DesignTab; label: string; icon: typeof Palette }[] = [
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'shape', label: 'Shapes', icon: Shapes },
  { id: 'logo', label: 'Logo', icon: ImagePlus },
  { id: 'frame', label: 'Frame', icon: Frame },
];

const DOT_STYLES: { id: QRDotStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Dots' },
  { id: 'classy', label: 'Classy' },
];

const CORNER_STYLES: { id: QRCornerStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'extra-rounded', label: 'Extra Rounded' },
];

const BUILTIN_LOGOS: { id: BuiltinLogoId; label: string; icon: typeof Wifi }[] = [
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'link', label: 'Link', icon: Link2 },
  { id: 'upi', label: 'UPI / Pay', icon: IndianRupee },
];

const FRAME_PRESETS: { id: QRFramePreset; label: string; defaultText: string }[] = [
  { id: 'none', label: 'None', defaultText: '' },
  { id: 'scan-me', label: 'SCAN ME', defaultText: 'SCAN ME' },
  { id: 'join-wifi', label: 'JOIN WI-FI', defaultText: 'JOIN WI-FI' },
  { id: 'pay-here', label: 'PAY HERE', defaultText: 'PAY HERE' },
];

export function DesignControls({
  style,
  onStyleChange,
  onResetStyle,
}: DesignControlsProps) {
  const [activeTab, setActiveTab] = useState<DesignTab>('colors');
  const [uploadError, setUploadError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasLogo =
    style.logoId !== 'none' &&
    (style.logoId !== 'custom' || Boolean(style.customLogoUrl));

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or SVG image.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image is too large. Please keep logos under 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onStyleChange({
          logoId: 'custom',
          customLogoUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <section
      aria-label="Design and Branding"
      className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
              2
            </span>
            <span>Customize Design</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Style colors, dots, center logo, or a label frame.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetStyle}
          className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Style</span>
        </button>
      </div>

      {/* Design Tabs */}
      <div
        role="tablist"
        aria-label="Design options"
        className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100/90 border border-slate-200/60 rounded-xl mb-5"
      >
        {DESIGN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-2 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === 'colors' && (
        <div className="space-y-5">
          {/* Quick Presets */}
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Quick Color Palettes
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {COLOR_PALETTES.map((preset) => {
                const isSelected =
                  style.qrColor.toLowerCase() === preset.qrColor.toLowerCase() &&
                  style.bgColor.toLowerCase() === preset.bgColor.toLowerCase() &&
                  !style.transparentBg;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onStyleChange({
                        qrColor: preset.qrColor,
                        bgColor: preset.bgColor,
                        transparentBg: false,
                      })
                    }
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-md border border-slate-200 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: preset.bgColor }}
                    >
                      <span
                        className="w-3 h-3 rounded-xs"
                        style={{ backgroundColor: preset.qrColor }}
                      />
                    </span>
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="min-w-0">
              <label htmlFor="qr-fg-color" className="block text-sm font-medium text-slate-700 mb-1.5">
                QR Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-fg-color"
                  type="color"
                  value={style.qrColor}
                  onChange={(e) => onStyleChange({ qrColor: e.target.value })}
                  className="w-11 h-11 p-1 rounded-xl border border-slate-200 bg-white cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  aria-label="QR color hex value"
                  value={style.qrColor.toUpperCase()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                      onStyleChange({ qrColor: val });
                    }
                  }}
                  className="w-full min-h-[44px] px-3 py-2 border border-slate-200 rounded-xl font-mono-tabular text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="qr-bg-color" className="block text-sm font-medium text-slate-700">
                  Background Color
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={style.transparentBg}
                    onChange={(e) => onStyleChange({ transparentBg: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Transparent Background</span>
                </label>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-bg-color"
                  type="color"
                  disabled={style.transparentBg}
                  value={style.bgColor}
                  onChange={(e) => onStyleChange({ bgColor: e.target.value })}
                  className="w-11 h-11 p-1 rounded-xl border border-slate-200 bg-white cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  disabled={style.transparentBg}
                  aria-label="Background color hex value"
                  value={style.transparentBg ? 'TRANSPARENT' : style.bgColor.toUpperCase()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                      onStyleChange({ bgColor: val });
                    }
                  }}
                  className="w-full min-h-[44px] px-3 py-2 border border-slate-200 rounded-xl font-mono-tabular text-base sm:text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              {style.transparentBg && (
                <p className="text-xs text-slate-500 mt-1.5">
                  Transparent PNG &amp; SVG — best on light or high-contrast surfaces.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'shape' && (
        <div className="space-y-5">
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Dot Style
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DOT_STYLES.map((dot) => {
                const active = style.dotStyle === dot.id;
                return (
                  <button
                    key={dot.id}
                    type="button"
                    onClick={() => onStyleChange({ dotStyle: dot.id })}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <DotPreviewIcon kind={dot.id} />
                    <span>{dot.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Corner Eye Style
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {CORNER_STYLES.map((corner) => {
                const active = style.cornerStyle === corner.id;
                return (
                  <button
                    key={corner.id}
                    type="button"
                    onClick={() => onStyleChange({ cornerStyle: corner.id })}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <CornerPreviewIcon kind={corner.id} />
                    <span className="truncate">{corner.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logo' && (
        <div className="space-y-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="block text-sm font-medium text-slate-700">
                Quick Built-in Icons
              </span>
              {hasLogo && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Logo-safe mode active</span>
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BUILTIN_LOGOS.map((item) => {
                const Icon = item.icon;
                const active = style.logoId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onStyleChange({ logoId: item.id })}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>
                {style.logoId === 'custom' && style.customLogoUrl
                  ? 'Replace Custom Logo'
                  : 'Upload Logo (PNG / JPG / SVG)'}
              </span>
            </button>

            {hasLogo && (
              <button
                type="button"
                onClick={() => onStyleChange({ logoId: 'none', customLogoUrl: '' })}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100/80 text-sm font-medium text-rose-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Remove Logo</span>
              </button>
            )}
          </div>

          {uploadError && (
            <p className="text-xs text-rose-600 font-medium">{uploadError}</p>
          )}

          {hasLogo && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>High Error Correction (H - 30%)</strong> is enabled automatically so your QR stays scannable with a center logo.
              </span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'frame' && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Bottom Label Frame
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FRAME_PRESETS.map((preset) => {
                const active = style.framePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onStyleChange({
                        framePreset: preset.id,
                        frameText:
                          preset.id === 'none'
                            ? style.frameText
                            : preset.defaultText,
                      })
                    }
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {style.framePreset !== 'none' && (
            <div className="pt-2">
              <label htmlFor="frame-label-text" className="block text-sm font-medium text-slate-700 mb-1.5">
                Frame Text
              </label>
              <input
                id="frame-label-text"
                type="text"
                maxLength={24}
                value={style.frameText}
                onChange={(e) => onStyleChange({ frameText: e.target.value })}
                placeholder="SCAN ME"
                className="w-full sm:max-w-xs min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-base sm:text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                Keep it short (up to 24 characters) for crisp printing.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function DotPreviewIcon({ kind }: { kind: QRDotStyle }) {
  if (kind === 'square') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="5" height="5" />
        <rect x="9" y="2" width="5" height="5" />
        <rect x="2" y="9" width="5" height="5" />
        <rect x="9" y="9" width="5" height="5" />
      </svg>
    );
  }
  if (kind === 'rounded') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="5" height="5" rx="1.5" />
        <rect x="9" y="2" width="5" height="5" rx="1.5" />
        <rect x="2" y="9" width="5" height="5" rx="1.5" />
        <rect x="9" y="9" width="5" height="5" rx="1.5" />
      </svg>
    );
  }
  if (kind === 'dots') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <circle cx="4.5" cy="4.5" r="2.5" />
        <circle cx="11.5" cy="4.5" r="2.5" />
        <circle cx="4.5" cy="11.5" r="2.5" />
        <circle cx="11.5" cy="11.5" r="2.5" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M2 2h5v3a2 2 0 0 1-2 2H2V2zm7 0h5v5h-3a2 2 0 0 1-2-2V2zM2 9h3a2 2 0 0 1 2 2v3H2V9zm7 2a2 2 0 0 1 2-2h3v5H9v-3z" />
    </svg>
  );
}

function CornerPreviewIcon({ kind }: { kind: QRCornerStyle }) {
  const rx = kind === 'square' ? 0 : kind === 'rounded' ? 3 : 5;
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx={rx} />
      <rect x="6" y="6" width="4" height="4" rx={kind === 'square' ? 0 : 1.5} fill="currentColor" stroke="none" />
    </svg>
  );
}
