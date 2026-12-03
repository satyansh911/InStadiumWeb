import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const player = await prisma.player.findUnique({
      where: { id },
      include: { sport: true, stadiumsPlayed: true },
    });

    if (!player) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }

    return NextResponse.json(player);
  } catch (error) {
    console.error('GET /api/players/[id] failed:', error);
    return NextResponse.json({ error: 'Failed to fetch player' }, { status: 500 });
  }
}
