import QRCodeStyling, { Options } from 'qr-code-styling';
import { ExportResolution, QRStyleConfig } from '../types/qr';
import { getBuiltinLogoUri } from './builtinLogos';

export function buildQrStylingOptions(
  payload: string,
  style: QRStyleConfig,
  size: number,
  drawType: 'canvas' | 'svg' = 'svg'
): Options {
  const activeLogo =
    style.logoId === 'custom'
      ? style.customLogoUrl || undefined
      : getBuiltinLogoUri(style.logoId, style.qrColor);

  const hasLogo = Boolean(activeLogo);

  const cornerDotType = style.cornerStyle === 'square' ? 'square' : 'dot';

  return {
    width: size,
    height: size,
    type: drawType,
    data: payload,
    margin: Math.round(size * 0.045),
    image: activeLogo,
    qrOptions: {
      typeNumber: 0,
      mode: 'Byte',
      // Auto-safety rule: High (H - 30%) whenever a logo is present
      errorCorrectionLevel: hasLogo ? 'H' : 'M',
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.28,
      margin: Math.max(4, Math.round(size * 0.015)),
      crossOrigin: 'anonymous',
    },
    dotsOptions: {
      color: style.qrColor,
      type: style.dotStyle,
    },
    cornersSquareOptions: {
      color: style.qrColor,
      type: style.cornerStyle,
    },
    cornersDotOptions: {
      color: style.qrColor,
      type: cornerDotType,
    },
    backgroundOptions: {
      color: style.transparentBg ? 'transparent' : style.bgColor,
    },
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function generatePngBlob(
  payload: string,
  style: QRStyleConfig,
  resolution: ExportResolution
): Promise<Blob> {
  const hasFrame = style.framePreset !== 'none';
  const frameLabel = (style.frameText || 'SCAN ME').trim().toUpperCase().slice(0, 24);

  const qrSize = hasFrame ? Math.round(resolution * 0.84) : resolution;
  const qr = new QRCodeStyling(buildQrStylingOptions(payload, style, qrSize, 'canvas'));
  const rawBlob = await qr.getRawData('png');
  if (!rawBlob) {
    throw new Error('Failed to generate PNG data.');
  }

  const blobObj = rawBlob instanceof Blob ? rawBlob : new Blob([new Uint8Array(rawBlob as any)], { type: 'image/png' });

  if (!hasFrame) {
    return blobObj;
  }

  // Composite QR onto framed canvas so exported PNG matches Live Preview
  const qrImgUrl = URL.createObjectURL(blobObj);
  try {
    const qrImg = await loadImage(qrImgUrl);
    const bannerHeight = Math.round(resolution * 0.16);
    const totalWidth = resolution;
    const totalHeight = resolution + bannerHeight;

    const canvas = document.createElement('canvas');
    canvas.width = totalWidth;
    canvas.height = totalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable.');

    const cardBg = style.transparentBg ? 'transparent' : style.bgColor;
    const radius = Math.round(resolution * 0.06);

    // Outer card fill (skip when transparent background is active) & crisp border
    if (!style.transparentBg) {
      drawRoundedRect(ctx, 0, 0, totalWidth, totalHeight, radius);
      ctx.fillStyle = cardBg;
      ctx.fill();
    }

    ctx.lineWidth = Math.max(4, Math.round(resolution * 0.012));
    ctx.strokeStyle = style.qrColor;
    drawRoundedRect(
      ctx,
      ctx.lineWidth / 2,
      ctx.lineWidth / 2,
      totalWidth - ctx.lineWidth,
      totalHeight - ctx.lineWidth,
      radius
    );
    ctx.stroke();

    // Draw QR centered in top region
    const qrOffset = Math.round((totalWidth - qrSize) / 2);
    ctx.drawImage(qrImg, qrOffset, qrOffset, qrSize, qrSize);

    // Bottom label banner
    const bannerPad = Math.round(resolution * 0.045);
    const pillH = bannerHeight - Math.round(resolution * 0.025);
    const pillY = totalHeight - pillH - bannerPad * 0.55;
    const pillR = Math.round(resolution * 0.035);

    ctx.fillStyle = style.qrColor;
    drawRoundedRect(ctx, bannerPad, pillY, totalWidth - bannerPad * 2, pillH, pillR);
    ctx.fill();

    // Frame text
    const fontSize = Math.round(resolution * 0.068);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(frameLabel, totalWidth / 2, pillY + pillH / 2 + fontSize * 0.04, totalWidth - bannerPad * 3);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((out) => {
        if (out) resolve(out);
        else reject(new Error('Failed to encode PNG.'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(qrImgUrl);
  }
}

export async function generateSvgString(
  payload: string,
  style: QRStyleConfig
): Promise<string> {
  const baseSize = 512;
  const hasFrame = style.framePreset !== 'none';
  const qrSize = hasFrame ? 430 : baseSize;

  const qr = new QRCodeStyling(buildQrStylingOptions(payload, style, qrSize, 'svg'));
  const rawSvg = await qr.getRawData('svg');
  if (!rawSvg) {
    throw new Error('Failed to generate SVG data.');
  }

  let svgText: string;
  if (rawSvg instanceof Blob) {
    svgText = await rawSvg.text();
  } else {
    svgText = new TextDecoder().decode(new Uint8Array(rawSvg as any));
  }

  if (!hasFrame) {
    return svgText;
  }

  const frameLabel = (style.frameText || 'SCAN ME')
    .trim()
    .toUpperCase()
    .slice(0, 24)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const cardBg = style.transparentBg ? 'none' : style.bgColor;
  const totalHeight = 594;
  const qrOffset = Math.round((baseSize - qrSize) / 2);

  // Extract inner contents of generated SVG
  const innerMatch = svgText.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const innerSvg = innerMatch ? innerMatch[1] : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${baseSize} ${totalHeight}" width="${baseSize}" height="${totalHeight}">
  <rect x="3" y="3" width="${baseSize - 6}" height="${totalHeight - 6}" rx="30" fill="${cardBg}" stroke="${style.qrColor}" stroke-width="6"/>
  <g transform="translate(${qrOffset}, ${qrOffset})">
    ${innerSvg}
  </g>
  <rect x="24" y="492" width="${baseSize - 48}" height="74" rx="18" fill="${style.qrColor}"/>
  <text x="${baseSize / 2}" y="531" text-anchor="middle" dominant-baseline="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="32" font-weight="700" letter-spacing="1.5">${frameLabel}</text>
</svg>`;
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
