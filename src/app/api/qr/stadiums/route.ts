import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { qrScanUrl, stadiumQrCode } from '@/lib/qr';

export const dynamic = 'force-dynamic';

/** Every stadium with its main QR code and scan URL, for the QR print dashboard. */
export async function GET() {
  try {
    const stadiums = await prisma.stadium.findMany({
      select: { id: true, name: true, city: true, state: true },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(
      stadiums.map((stadium) => {
        const qrCode = stadiumQrCode(stadium.id);
        return {
          ...stadium,
          qrCode,
          scanUrl: qrScanUrl(qrCode),
          imagePath: `/api/qr/stadium/${encodeURIComponent(stadium.id)}`,
        };
      })
    );
  } catch (error) {
    console.error('GET /api/qr/stadiums failed:', error);
    return NextResponse.json({ error: 'Failed to fetch QR codes' }, { status: 500 });
  }
}
