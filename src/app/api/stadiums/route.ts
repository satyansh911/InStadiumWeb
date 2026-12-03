import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';

  try {
    const stadiums = await prisma.stadium.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { city: { contains: q, mode: 'insensitive' } },
              { state: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: { sportsPlayed: true, players: true },
      orderBy: { capacity: 'desc' },
      take: q ? 20 : undefined,
    });

    return NextResponse.json(stadiums);
  } catch (error) {
    console.error('GET /api/stadiums failed:', error);
    return NextResponse.json({ error: 'Failed to fetch stadiums' }, { status: 500 });
  }
}
