import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { APP_SCHEME, SITE_URL } from '@/lib/site';

/** Code printed for a stadium's main entrance QR. */
export function stadiumQrCode(stadiumId: string) {
  return `stadium-${stadiumId}`;
}

/** What the printed QR encodes: a web URL that opens the app if installed, else the web page. */
export function qrScanUrl(qrCode: string) {
  return `${SITE_URL}/qr/${encodeURIComponent(qrCode)}`;
}

export function appDeepLink(stadiumId: string) {
  return `${APP_SCHEME}://stadium/${encodeURIComponent(stadiumId)}?welcome=1`;
}

/** Creates or refreshes the QR mapping for a stadium's main QR code. */
export async function ensureStadiumQrMapping(stadiumId: string) {
  const qrCode = stadiumQrCode(stadiumId);
  const scanUrl = qrScanUrl(qrCode);
  const data = { appDeepLink: appDeepLink(stadiumId), scanUrl, qrPayload: scanUrl };

  return prisma.qRMapping.upsert({
    where: { qrCode },
    create: { qrCode, stadiumId, ...data },
    update: data,
  });
}

/** Renders the QR image for a scan URL. Generated on demand, so nothing is stored. */
export function renderQrPng(payload: string) {
  return QRCode.toBuffer(payload, { type: 'png', margin: 1, width: 480, errorCorrectionLevel: 'M' });
}
