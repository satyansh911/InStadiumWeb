import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';

  try {
    const sports = await prisma.sport.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: { _count: { select: { stadiums: true } } },
      orderBy: { name: 'asc' },
      take: q ? 20 : undefined,
    });

    return NextResponse.json(sports);
  } catch (error) {
    console.error('GET /api/sports failed:', error);
    return NextResponse.json({ error: 'Failed to fetch sports' }, { status: 500 });
  }
}
