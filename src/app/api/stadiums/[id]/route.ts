import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const stadium = await prisma.stadium.findUnique({
      where: { id },
      include: { sportsPlayed: true, players: true },
    });

    if (!stadium) {
      return NextResponse.json({ error: 'Stadium not found' }, { status: 404 });
    }

    return NextResponse.json(stadium);
  } catch (error) {
    console.error('GET /api/stadiums/[id] failed:', error);
    return NextResponse.json({ error: 'Failed to fetch stadium' }, { status: 500 });
  }
}
