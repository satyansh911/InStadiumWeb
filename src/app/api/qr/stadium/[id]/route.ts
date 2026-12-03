import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureStadiumQrMapping, renderQrPng } from '@/lib/qr';

export const dynamic = 'force-dynamic';

/**
 * PNG of a stadium's main QR code. Creates the QR mapping on first request so a
 * printed code always resolves. Add ?download=1 to download instead of display.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const stadium = await prisma.stadium.findUnique({ where: { id }, select: { id: true } });
    if (!stadium) {
      return NextResponse.json({ error: 'Stadium not found' }, { status: 404 });
    }

    const mapping = await ensureStadiumQrMapping(stadium.id);
    const png = await renderQrPng(mapping.qrPayload ?? '');

    const headers: Record<string, string> = {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600',
    };
    if (request.nextUrl.searchParams.get('download')) {
      headers['Content-Disposition'] = `attachment; filename="${stadium.id}-qr.png"`;
    }

    return new NextResponse(new Uint8Array(png), { headers });
  } catch (error) {
    console.error('GET /api/qr/stadium/[id] failed:', error);
    return NextResponse.json({ error: 'Failed to generate QR image' }, { status: 500 });
  }
}
