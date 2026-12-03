import { NextResponse } from 'next/server';
import { handleChat } from '@/lib/chat/engine';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await handleChat(body);
  return NextResponse.json(result.body, { status: result.status });
}
