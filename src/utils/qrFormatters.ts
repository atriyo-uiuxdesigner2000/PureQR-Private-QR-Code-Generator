import { QRContentData, QRContentType, ScannabilityResult } from '../types/qr';

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://example.com';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function buildQrPayload(type: QRContentType, data: QRContentData): string {
  switch (type) {
    case 'url':
      return normalizeUrl(data.url);

    case 'wifi': {
      const ssid = escapeWifiField(data.wifiSsid.trim() || 'MyWiFi');
      const security = data.wifiSecurity;
      const password = security === 'nopass' ? '' : escapeWifiField(data.wifiPassword);
      const hidden = data.wifiHidden ? 'true' : 'false';
      return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};;`;
    }

    case 'whatsapp': {
      const ccDigits = data.whatsappCountryCode.replace(/\D/g, '');
      const phoneDigits = data.whatsappPhone.replace(/\D/g, '');
      const combined = `${ccDigits}${phoneDigits}` || '15551234567';
      const base = `https://wa.me/${combined}`;
      const msg = data.whatsappMessage.trim();
      return msg ? `${base}?text=${encodeURIComponent(msg)}` : base;
    }

    case 'upi': {
      const pa = data.upiId.trim() || 'name@upi';
      const pn = data.upiName.trim() || 'Payee';
      const params = new URLSearchParams();
      params.set('pa', pa);
      params.set('pn', pn);
      const cleanAmount = data.upiAmount.trim();
      if (cleanAmount && Number(cleanAmount) > 0) {
        params.set('am', Number(cleanAmount).toFixed(2).replace(/\.00$/, ''));
      }
      params.set('cu', 'INR');
      return `upi://pay?${params.toString()}`;
    }

    case 'vcard': {
      const fullName = data.vcardName.trim() || 'Alex Morgan';
      const nameParts = fullName.split(/\s+/);
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ');
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName};${firstName};;;`,
        `FN:${fullName}`,
      ];
      if (data.vcardCompany.trim()) lines.push(`ORG:${data.vcardCompany.trim()}`);
      if (data.vcardPhone.trim()) lines.push(`TEL;TYPE=CELL:${data.vcardPhone.trim()}`);
      if (data.vcardEmail.trim()) lines.push(`EMAIL:${data.vcardEmail.trim()}`);
      if (data.vcardWebsite.trim()) lines.push(`URL:${normalizeUrl(data.vcardWebsite)}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    case 'text': {
      if (data.textSubType === 'email') {
        const to = data.emailAddress.trim() || 'hello@example.com';
        const params = new URLSearchParams();
        if (data.emailSubject.trim()) params.set('subject', data.emailSubject.trim());
        if (data.emailBody.trim()) params.set('body', data.emailBody.trim());
        const query = params.toString();
        return query ? `mailto:${to}?${query}` : `mailto:${to}`;
      }
      if (data.textSubType === 'sms') {
        const phone = data.smsPhone.trim() || '+15551234567';
        const msg = data.smsMessage.trim();
        return msg ? `SMSTO:${phone}:${msg}` : `SMSTO:${phone}`;
      }
      return data.plainText.trim() || 'Hello! Scan this QR code.';
    }
  }
}

export function getSummaryLabel(type: QRContentType, data: QRContentData): string {
  switch (type) {
    case 'url': {
      const clean = (data.url.trim() || 'example.com').replace(/^https?:\/\//i, '').replace(/\/$/, '');
      return clean.length > 26 ? `${clean.slice(0, 24)}…` : clean;
    }
    case 'wifi':
      return `Wi-Fi: ${data.wifiSsid.trim() || 'MyWiFi'}`;
    case 'whatsapp': {
      const phone = `${data.whatsappCountryCode} ${data.whatsappPhone}`.trim();
      return `WhatsApp: ${phone || 'Chat'}`;
    }
    case 'upi':
      return `UPI: ${data.upiId.trim() || 'name@upi'}`;
    case 'vcard':
      return `Contact: ${data.vcardName.trim() || 'vCard'}`;
    case 'text':
      if (data.textSubType === 'email') return `Email: ${data.emailAddress.trim() || 'Draft'}`;
      if (data.textSubType === 'sms') return `SMS: ${data.smsPhone.trim() || 'Message'}`;
      return `Text: ${(data.plainText.trim() || 'Note').slice(0, 20)}`;
  }
}

export function hasCustomUserInput(type: QRContentType, data: QRContentData): boolean {
  switch (type) {
    case 'url':
      return data.url.trim().length > 0;
    case 'wifi':
      return data.wifiSsid.trim().length > 0;
    case 'whatsapp':
      return data.whatsappPhone.trim().length > 0;
    case 'upi':
      return data.upiId.trim().length > 0;
    case 'vcard':
      return (
        data.vcardName.trim().length > 0 ||
        data.vcardPhone.trim().length > 0 ||
        data.vcardEmail.trim().length > 0
      );
    case 'text':
      if (data.textSubType === 'email') return data.emailAddress.trim().length > 0;
      if (data.textSubType === 'sms') return data.smsPhone.trim().length > 0;
      return data.plainText.trim().length > 0;
  }
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  return null;
}

function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
  const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const sRGB = channel / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateScannability(
  qrColor: string,
  bgColor: string,
  transparentBg: boolean
): ScannabilityResult {
  // When transparent background is enabled, evaluate against a typical light paper surface (#FFFFFF)
  const effectiveBg = transparentBg ? '#FFFFFF' : bgColor;
  const ratio = getContrastRatio(qrColor, effectiveBg);
  const qrLum = relativeLuminance(qrColor);
  const bgLum = relativeLuminance(effectiveBg);

  // QR scanners reliably expect dark modules on a lighter background with strong contrast (>= 4.5:1)
  const isInverted = qrLum > bgLum;
  const isGood = ratio >= 4.5 && !isInverted;

  if (isGood) {
    return {
      ratio,
      isGood: true,
      statusLabel: 'Easy to Scan (Great Contrast)',
      hint: transparentBg
        ? 'Transparent BG — place on a light/contrasting surface'
        : undefined,
    };
  }

  return {
    ratio,
    isGood: false,
    statusLabel: 'Hard to Scan — Use darker QR or lighter background',
    hint: transparentBg
      ? 'Transparent BG — use darker QR dots on a light/contrasting surface'
      : isInverted
        ? 'Most phone cameras struggle with light QR dots on dark backgrounds'
        : 'Low color contrast may fail on older phone cameras',
  };
}
