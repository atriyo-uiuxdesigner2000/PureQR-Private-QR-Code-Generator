import { BuiltinLogoId } from '../types/qr';

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getBuiltinLogoUri(logoId: BuiltinLogoId, accentColor = '#0F172A'): string | undefined {
  if (logoId === 'none' || logoId === 'custom') return undefined;

  switch (logoId) {
    case 'wifi':
      return svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#FFFFFF"/>
          <rect x="4" y="4" width="56" height="56" rx="12" fill="#EFF6FF"/>
          <path d="M14 27a26 26 0 0 1 36 0" fill="none" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M21 35a16 16 0 0 1 22 0" fill="none" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M27.5 42.5a7 7 0 0 1 9 0" fill="none" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="32" cy="49" r="3.2" fill="#2563EB"/>
        </svg>
      `);

    case 'whatsapp':
      return svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#FFFFFF"/>
          <circle cx="32" cy="32" r="24" fill="#16A34A"/>
          <path d="M21 44l2.4-7.2A12.5 12.5 0 1 1 32 44.5a12.3 12.3 0 0 1-5.8-1.4L21 44z" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M27.5 26.8c.4-.9.8-.9 1.3-.9h1c.3 0 .7.1.9.6l1.1 2.7c.1.4.1.8-.2 1.1l-.8.9c-.2.2-.3.5-.1.8a11 11 0 0 0 3.7 3.7c.3.2.6.1.8-.1l.9-.8c.3-.3.7-.3 1.1-.2l2.7 1.1c.5.2.6.6.6.9v1c0 .5 0 .9-.9 1.3-.9.4-2.8.8-5.4-.4-2.6-1.2-5.4-4-6.6-6.6-1.2-2.6-.8-4.5-.4-5.4z" fill="#FFFFFF"/>
        </svg>
      `);

    case 'link':
      return svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#FFFFFF"/>
          <rect x="4" y="4" width="56" height="56" rx="12" fill="#F1F5F9"/>
          <path d="M26 38l12-12" stroke="${accentColor}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M29 22l3.5-3.5a8.5 8.5 0 0 1 12 12L41 34" fill="none" stroke="${accentColor}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M35 42l-3.5 3.5a8.5 8.5 0 0 1-12-12L23 30" fill="none" stroke="${accentColor}" stroke-width="4.2" stroke-linecap="round"/>
        </svg>
      `);

    case 'upi':
      return svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#FFFFFF"/>
          <circle cx="32" cy="32" r="24" fill="#0F172A"/>
          <path d="M23 20h18M23 27h18M28 20c5 0 8 3 8 7s-3 7-8 7h-5l12 12" fill="none" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
  }
}
