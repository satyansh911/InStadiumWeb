import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { appDeepLink, qrScanUrl } from '@/lib/qr';

export const dynamic = 'force-dynamic';

/** Resolves a scanned QR code to its stadium. Used by the mobile scanner. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')?.trim();
  if (!code) {
    return NextResponse.json({ error: 'QR code required' }, { status: 400 });
  }

  try {
    const mapping = await prisma.qRMapping.findUnique({
      where: { qrCode: code },
      include: { stadium: true },
    });

    if (!mapping) {
      return NextResponse.json({ error: 'QR code not found' }, { status: 404 });
    }

    return NextResponse.json({
      qrCode: mapping.qrCode,
      stadiumId: mapping.stadiumId,
      locationInsideStadium: mapping.locationInsideStadium,
      stadium: mapping.stadium,
      appDeepLink: appDeepLink(mapping.stadiumId),
      scanUrl: qrScanUrl(mapping.qrCode),
    });
  } catch (error) {
    console.error('GET /api/qr/resolve failed:', error);
    return NextResponse.json({ error: 'Failed to resolve QR' }, { status: 500 });
  }
}
