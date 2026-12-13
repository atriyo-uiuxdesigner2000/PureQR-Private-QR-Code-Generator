export type QRContentType = 'url' | 'wifi' | 'whatsapp' | 'upi' | 'vcard' | 'text';

export type TextSubType = 'plain' | 'email' | 'sms';

export type WifiSecurityType = 'WPA' | 'WEP' | 'nopass';

export type QRDotStyle = 'square' | 'rounded' | 'dots' | 'classy';

export type QRCornerStyle = 'square' | 'rounded' | 'extra-rounded';

export type BuiltinLogoId = 'none' | 'wifi' | 'whatsapp' | 'link' | 'upi' | 'custom';

export type QRFramePreset = 'none' | 'scan-me' | 'join-wifi' | 'pay-here';

export type ExportResolution = 512 | 1024 | 2048;

export interface QRContentData {
  url: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiSecurity: WifiSecurityType;
  wifiHidden: boolean;
  whatsappCountryCode: string;
  whatsappPhone: string;
  whatsappMessage: string;
  upiId: string;
  upiName: string;
  upiAmount: string;
  vcardName: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardCompany: string;
  vcardWebsite: string;
  textSubType: TextSubType;
  plainText: string;
  emailAddress: string;
  emailSubject: string;
  emailBody: string;
  smsPhone: string;
  smsMessage: string;
}

export interface QRStyleConfig {
  qrColor: string;
  bgColor: string;
  transparentBg: boolean;
  dotStyle: QRDotStyle;
  cornerStyle: QRCornerStyle;
  logoId: BuiltinLogoId;
  customLogoUrl: string;
  framePreset: QRFramePreset;
  frameText: string;
}

export interface QRHistoryItem {
  id: string;
  label: string;
  contentType: QRContentType;
  contentData: QRContentData;
  styleConfig: QRStyleConfig;
  createdAt: number;
}

export interface ScannabilityResult {
  ratio: number;
  isGood: boolean;
  statusLabel: string;
  hint?: string;
}

export interface ColorPalettePreset {
  id: string;
  name: string;
  qrColor: string;
  bgColor: string;
}

export const COLOR_PALETTES: ColorPalettePreset[] = [
  { id: 'classic', name: 'Classic Black', qrColor: '#0F172A', bgColor: '#FFFFFF' },
  { id: 'navy', name: 'Navy Blue', qrColor: '#1E3A8A', bgColor: '#F8FAFC' },
  { id: 'forest', name: 'Forest Green', qrColor: '#14532D', bgColor: '#F7FEE7' },
  { id: 'purple', name: 'Deep Purple', qrColor: '#4C1D95', bgColor: '#FAF5FF' },
  { id: 'crimson', name: 'Crimson', qrColor: '#881337', bgColor: '#FFF1F2' },
];

export const DEFAULT_CONTENT_DATA: QRContentData = {
  url: 'https://example.com',
  wifiSsid: '',
  wifiPassword: '',
  wifiSecurity: 'WPA',
  wifiHidden: false,
  whatsappCountryCode: '+91',
  whatsappPhone: '',
  whatsappMessage: '',
  upiId: '',
  upiName: '',
  upiAmount: '',
  vcardName: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardCompany: '',
  vcardWebsite: '',
  textSubType: 'plain',
  plainText: '',
  emailAddress: '',
  emailSubject: '',
  emailBody: '',
  smsPhone: '',
  smsMessage: '',
};

export const DEFAULT_STYLE_CONFIG: QRStyleConfig = {
  qrColor: '#0F172A',
  bgColor: '#FFFFFF',
  transparentBg: false,
  dotStyle: 'rounded',
  cornerStyle: 'extra-rounded',
  logoId: 'none',
  customLogoUrl: '',
  framePreset: 'none',
  frameText: 'SCAN ME',
};
