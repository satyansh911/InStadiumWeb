import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const stadiumId = request.nextUrl.searchParams.get('stadiumId');
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';

  try {
    const players = await prisma.player.findMany({
      where: {
        ...(stadiumId ? { stadiumsPlayed: { some: { id: stadiumId } } } : {}),
        ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      },
      include: { sport: true },
      orderBy: { name: 'asc' },
      take: q ? 20 : undefined,
    });

    return NextResponse.json(players);
  } catch (error) {
    console.error('GET /api/players failed:', error);
    return NextResponse.json({ error: 'Failed to fetch players' }, { status: 500 });
  }
}
