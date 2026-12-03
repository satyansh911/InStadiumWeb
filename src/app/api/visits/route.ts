import { NextResponse } from 'next/server';
import { requireClerkUser } from '@/lib/clerk-auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/** The signed-in user's stadium visits, newest first. */
export async function GET(request: Request) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const visits = await prisma.visit.findMany({
      where: { userId: auth.userId },
      include: { stadium: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(visits);
  } catch (error) {
    console.error('GET /api/visits failed:', error);
    return NextResponse.json({ error: 'Failed to fetch visits' }, { status: 500 });
  }
}

/** Records a visit when the user scans a stadium QR code. Body: { stadiumId } */
export async function POST(request: Request) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => ({}));
  const stadiumId = typeof body.stadiumId === 'string' ? body.stadiumId : '';
  if (!stadiumId) {
    return NextResponse.json({ error: 'Stadium ID is required' }, { status: 400 });
  }

  try {
    const stadium = await prisma.stadium.findUnique({ where: { id: stadiumId }, select: { id: true } });
    if (!stadium) {
      return NextResponse.json({ error: 'Stadium not found' }, { status: 404 });
    }

    const visit = await prisma.visit.create({
      data: { userId: auth.userId, stadiumId },
      include: { stadium: true },
    });
    return NextResponse.json({ message: 'Visit recorded successfully', visit }, { status: 201 });
  } catch (error) {
    console.error('POST /api/visits failed:', error);
    return NextResponse.json({ error: 'Failed to record visit' }, { status: 500 });
  }
}
