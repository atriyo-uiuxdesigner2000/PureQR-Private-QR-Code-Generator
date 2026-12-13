import { useState } from 'react';
import {
  Eye,
  EyeOff,
  Globe,
  IndianRupee,
  Lock,
  MessageCircle,
  MessageSquareText,
  UserSquare2,
  Wifi,
} from 'lucide-react';
import { QRContentData, QRContentType, TextSubType, WifiSecurityType } from '../types/qr';

interface ContentFormProps {
  contentType: QRContentType;
  contentData: QRContentData;
  onTypeChange: (type: QRContentType) => void;
  onDataChange: (patch: Partial<QRContentData>) => void;
}

const CONTENT_TABS: {
  id: QRContentType;
  label: string;
  icon: typeof Globe;
}[] = [
  { id: 'url', label: 'Website', icon: Globe },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'upi', label: 'UPI Pay', icon: IndianRupee },
  { id: 'vcard', label: 'Contact', icon: UserSquare2 },
  { id: 'text', label: 'Text / SMS', icon: MessageSquareText },
];

const inputClass =
  'w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/90 rounded-xl text-base sm:text-[15px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all';

const labelClass = 'block text-sm font-medium text-slate-700 mb-1.5';

export function ContentForm({
  contentType,
  contentData,
  onTypeChange,
  onDataChange,
}: ContentFormProps) {
  const [showWifiPassword, setShowWifiPassword] = useState(false);

  return (
    <section
      aria-label="QR Content"
      className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.06)]"
    >
      <div className="mb-4">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
            1
          </span>
          <span>Choose QR Content</span>
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Pick what happens when someone scans your code.
        </p>
      </div>

      {/* Content Type Tabs */}
      <div
        role="tablist"
        aria-label="QR code types"
        className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6"
      >
        {CONTENT_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = contentType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTypeChange(tab.id)}
              className={`min-h-[54px] px-2 py-2 rounded-xl border text-xs sm:text-[13px] font-semibold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'bg-slate-50/80 border-slate-200/80 text-slate-600 hover:bg-white hover:border-slate-300 hover:text-slate-900 hover:shadow-2xs'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Input Fields */}
      <div className="pt-4 border-t border-slate-100">
        {contentType === 'url' && (
          <div>
            <label htmlFor="qr-url-input" className={labelClass}>
              Website Link
            </label>
            <input
              id="qr-url-input"
              type="url"
              inputMode="url"
              value={contentData.url}
              onChange={(e) => onDataChange({ url: e.target.value })}
              placeholder="https://yourwebsite.com"
              className={inputClass}
            />
            <p className="text-xs text-slate-500 mt-1.5">
              {contentData.url.trim() &&
              !/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(contentData.url.trim()) ? (
                <>
                  Auto-prefixed in QR as{' '}
                  <span className="font-mono-tabular text-slate-700">
                    https://{contentData.url.trim()}
                  </span>
                </>
              ) : (
                'Works with any link, menu, Google Form, or social profile.'
              )}
            </p>
          </div>
        )}

        {contentType === 'wifi' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label htmlFor="wifi-ssid" className={labelClass}>
                  Network Name (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  value={contentData.wifiSsid}
                  onChange={(e) => onDataChange({ wifiSsid: e.target.value })}
                  placeholder="Home_WiFi_5G"
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="wifi-security" className={labelClass}>
                  Security Type
                </label>
                <select
                  id="wifi-security"
                  value={contentData.wifiSecurity}
                  onChange={(e) =>
                    onDataChange({ wifiSecurity: e.target.value as WifiSecurityType })
                  }
                  className={inputClass}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open Wi-Fi)</option>
                </select>
              </div>
            </div>

            {contentData.wifiSecurity !== 'nopass' && (
              <div>
                <label htmlFor="wifi-password" className={labelClass}>
                  Wi-Fi Password
                </label>
                <div className="relative">
                  <input
                    id="wifi-password"
                    type={showWifiPassword ? 'text' : 'password'}
                    value={contentData.wifiPassword}
                    onChange={(e) => onDataChange({ wifiPassword: e.target.value })}
                    placeholder="Enter network password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowWifiPassword((prev) => !prev)}
                    aria-label={showWifiPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
                  >
                    {showWifiPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={contentData.wifiHidden}
                  onChange={(e) => onDataChange({ wifiHidden: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span className="text-sm font-medium text-slate-700">Hidden Network</span>
              </label>

              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Your Wi-Fi password never leaves your device.</span>
              </p>
            </div>
          </div>
        )}

        {contentType === 'whatsapp' && (
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-4 sm:col-span-3 min-w-0">
                <label htmlFor="wa-cc" className={labelClass}>
                  Code
                </label>
                <input
                  id="wa-cc"
                  type="tel"
                  value={contentData.whatsappCountryCode}
                  onChange={(e) =>
                    onDataChange({ whatsappCountryCode: e.target.value })
                  }
                  placeholder="+91"
                  className={inputClass}
                />
              </div>
              <div className="col-span-8 sm:col-span-9 min-w-0">
                <label htmlFor="wa-phone" className={labelClass}>
                  WhatsApp Number
                </label>
                <input
                  id="wa-phone"
                  type="tel"
                  inputMode="tel"
                  value={contentData.whatsappPhone}
                  onChange={(e) => onDataChange({ whatsappPhone: e.target.value })}
                  placeholder="9876543210"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="wa-message" className={labelClass}>
                Pre-filled Message (Optional)
              </label>
              <textarea
                id="wa-message"
                rows={2}
                value={contentData.whatsappMessage}
                onChange={(e) => onDataChange({ whatsappMessage: e.target.value })}
                placeholder="Hi! I scanned your QR code."
                className={`${inputClass} resize-y min-h-[76px]`}
              />
            </div>
          </div>
        )}

        {contentType === 'upi' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label htmlFor="upi-id" className={labelClass}>
                  UPI ID
                </label>
                <input
                  id="upi-id"
                  type="text"
                  value={contentData.upiId}
                  onChange={(e) => onDataChange({ upiId: e.target.value })}
                  placeholder="name@upi"
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="upi-name" className={labelClass}>
                  Payee Name
                </label>
                <input
                  id="upi-name"
                  type="text"
                  value={contentData.upiName}
                  onChange={(e) => onDataChange({ upiName: e.target.value })}
                  placeholder="Store or Person Name"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="sm:max-w-xs">
              <label htmlFor="upi-amount" className={labelClass}>
                Fixed Amount in ₹ (Optional)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                  ₹
                </span>
                <input
                  id="upi-amount"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={contentData.upiAmount}
                  onChange={(e) => onDataChange({ upiAmount: e.target.value })}
                  placeholder="Leave blank for any amount"
                  className={`${inputClass} pl-8 font-mono-tabular`}
                />
              </div>
            </div>
          </div>
        )}

        {contentType === 'vcard' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label htmlFor="vc-name" className={labelClass}>
                  Full Name
                </label>
                <input
                  id="vc-name"
                  type="text"
                  value={contentData.vcardName}
                  onChange={(e) => onDataChange({ vcardName: e.target.value })}
                  placeholder="Alex Morgan"
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="vc-phone" className={labelClass}>
                  Phone Number
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  inputMode="tel"
                  value={contentData.vcardPhone}
                  onChange={(e) => onDataChange({ vcardPhone: e.target.value })}
                  placeholder="+1 555 234 5678"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label htmlFor="vc-email" className={labelClass}>
                  Email Address
                </label>
                <input
                  id="vc-email"
                  type="email"
                  inputMode="email"
                  value={contentData.vcardEmail}
                  onChange={(e) => onDataChange({ vcardEmail: e.target.value })}
                  placeholder="alex@company.com"
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="vc-company" className={labelClass}>
                  Company (Optional)
                </label>
                <input
                  id="vc-company"
                  type="text"
                  value={contentData.vcardCompany}
                  onChange={(e) => onDataChange({ vcardCompany: e.target.value })}
                  placeholder="Northwind Studio"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="vc-website" className={labelClass}>
                Website (Optional)
              </label>
              <input
                id="vc-website"
                type="url"
                inputMode="url"
                value={contentData.vcardWebsite}
                onChange={(e) => onDataChange({ vcardWebsite: e.target.value })}
                placeholder="https://northwind.studio"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {contentType === 'text' && (
          <div className="space-y-4">
            {/* Sub-type switcher for Plain Text / Email / SMS */}
            <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
              {(
                [
                  { id: 'plain', label: 'Plain Text' },
                  { id: 'email', label: 'Email' },
                  { id: 'sms', label: 'SMS' },
                ] as { id: TextSubType; label: string }[]
              ).map((sub) => {
                const active = contentData.textSubType === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onDataChange({ textSubType: sub.id })}
                    className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>

            {contentData.textSubType === 'plain' && (
              <div>
                <label htmlFor="plain-text" className={labelClass}>
                  Your Text or Note
                </label>
                <textarea
                  id="plain-text"
                  rows={3}
                  value={contentData.plainText}
                  onChange={(e) => onDataChange({ plainText: e.target.value })}
                  placeholder="Type any message, serial code, or note..."
                  className={`${inputClass} resize-y min-h-[92px]`}
                />
              </div>
            )}

            {contentData.textSubType === 'email' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="email-to" className={labelClass}>
                      Recipient Email
                    </label>
                    <input
                      id="email-to"
                      type="email"
                      inputMode="email"
                      value={contentData.emailAddress}
                      onChange={(e) => onDataChange({ emailAddress: e.target.value })}
                      placeholder="hello@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="email-subject" className={labelClass}>
                      Subject (Optional)
                    </label>
                    <input
                      id="email-subject"
                      type="text"
                      value={contentData.emailSubject}
                      onChange={(e) => onDataChange({ emailSubject: e.target.value })}
                      placeholder="Quick inquiry"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="email-body" className={labelClass}>
                    Message (Optional)
                  </label>
                  <textarea
                    id="email-body"
                    rows={2}
                    value={contentData.emailBody}
                    onChange={(e) => onDataChange({ emailBody: e.target.value })}
                    placeholder="Write a pre-filled email body..."
                    className={`${inputClass} resize-y min-h-[76px]`}
                  />
                </div>
              </div>
            )}

            {contentData.textSubType === 'sms' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="sms-phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="sms-phone"
                    type="tel"
                    inputMode="tel"
                    value={contentData.smsPhone}
                    onChange={(e) => onDataChange({ smsPhone: e.target.value })}
                    placeholder="+1 555 234 5678"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sms-msg" className={labelClass}>
                    Text Message (Optional)
                  </label>
                  <textarea
                    id="sms-msg"
                    rows={2}
                    value={contentData.smsMessage}
                    onChange={(e) => onDataChange({ smsMessage: e.target.value })}
                    placeholder="Type a pre-filled SMS..."
                    className={`${inputClass} resize-y min-h-[76px]`}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
