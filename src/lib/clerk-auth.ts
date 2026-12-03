import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Verifies Clerk session tokens sent by the mobile app as `Authorization: Bearer <token>`.
 * Configure with CLERK_ISSUER (and optionally CLERK_JWKS_URL, CLERK_AUDIENCE,
 * CLERK_AUTHORIZED_PARTIES).
 */

let cachedJwksUrl: string | null = null;
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getAuthConfig() {
  const issuer = process.env.CLERK_ISSUER?.trim();
  if (!issuer) return null;

  const jwksUrl = process.env.CLERK_JWKS_URL?.trim() || `${issuer.replace(/\/$/, '')}/.well-known/jwks.json`;
  const audience = process.env.CLERK_AUDIENCE?.trim() || undefined;
  const authorizedParties = process.env.CLERK_AUTHORIZED_PARTIES?.split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  return { issuer, jwksUrl, audience, authorizedParties };
}

function getJwks(jwksUrl: string) {
  if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
    cachedJwksUrl = jwksUrl;
    cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
  }
  return cachedJwks;
}

export type ClerkUser = {
  payload: JWTPayload;
  clerkId: string;
  userId: string;
};

function claimString(payload: JWTPayload, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = payload[key];
    if (typeof value === 'string' && value) return value;
  }
  return null;
}

/**
 * Verifies the bearer token and makes sure a matching User row exists.
 * Returns the user, or a ready-to-send error response.
 */
export async function requireClerkUser(request: Request): Promise<ClerkUser | NextResponse> {
  const config = getAuthConfig();
  if (!config) {
    return NextResponse.json({ error: 'Sign-in is not configured on the server (CLERK_ISSUER missing)' }, { status: 503 });
  }

  const header = request.headers.get('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  if (!token) {
    return NextResponse.json({ error: 'Missing bearer token' }, { status: 401 });
  }

  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, getJwks(config.jwksUrl), {
      issuer: config.issuer,
      audience: config.audience,
    }));
  } catch {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  if (config.authorizedParties?.length) {
    const azp = typeof payload.azp === 'string' ? payload.azp : '';
    if (!config.authorizedParties.includes(azp)) {
      return NextResponse.json({ error: 'Unauthorized token origin' }, { status: 401 });
    }
  }

  const clerkId = typeof payload.sub === 'string' ? payload.sub : '';
  if (!clerkId) {
    return NextResponse.json({ error: 'Token has no subject' }, { status: 401 });
  }

  const email = claimString(payload, 'email', 'email_address');
  const name = claimString(payload, 'name');
  const imageUrl = claimString(payload, 'image', 'imageUrl', 'picture');

  // Awaited so the User row always exists before any route uses it
  const user = await prisma.user.upsert({
    where: { clerkId },
    update: { email, name, imageUrl },
    create: { clerkId, email, name, imageUrl },
    select: { id: true },
  });

  return { payload, clerkId, userId: user.id };
}
