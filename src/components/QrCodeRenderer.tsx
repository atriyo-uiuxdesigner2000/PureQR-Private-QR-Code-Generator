import { useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { QRStyleConfig } from '../types/qr';
import { buildQrStylingOptions } from '../utils/qrExporter';

interface QrCodeRendererProps {
  payload: string;
  style: QRStyleConfig;
  size?: number;
  className?: string;
}

export function QrCodeRenderer({
  payload,
  style,
  size = 240,
  className = '',
}: QrCodeRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    const options = buildQrStylingOptions(payload, style, size, 'svg');

    if (!qrInstanceRef.current) {
      qrInstanceRef.current = new QRCodeStyling(options);
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
        qrInstanceRef.current.append(containerRef.current);
      }
    } else {
      qrInstanceRef.current.update(options);
    }
  }, [payload, style, size]);

  return (
    <div
      ref={containerRef}
      className={`flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:block ${className}`}
      style={{ width: size, height: size, maxWidth: '100%' }}
      aria-label="Live QR code preview"
    />
  );
}
