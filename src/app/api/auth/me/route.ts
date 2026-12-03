import { NextResponse } from 'next/server';
import { requireClerkUser } from '@/lib/clerk-auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: auth.userId },
      include: { _count: { select: { visits: true } } },
    });

    const { payload } = auth;
    const email = payload.email ?? payload.email_address;
    const givenName = typeof payload.given_name === 'string' ? payload.given_name : '';
    const familyName = typeof payload.family_name === 'string' ? payload.family_name : '';
    const computedName = `${givenName} ${familyName}`.trim();

    return NextResponse.json({
      user: {
        id: auth.userId,
        sub: auth.clerkId,
        email: typeof email === 'string' ? email : null,
        name: typeof payload.name === 'string' ? payload.name : computedName || null,
        imageUrl: dbUser?.imageUrl ?? null,
        visitCount: dbUser?._count.visits ?? 0,
      },
    });
  } catch (error) {
    console.error('GET /api/auth/me failed:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}
