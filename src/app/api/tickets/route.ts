import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireClerkUser } from "@/lib/clerk-auth";
import { prisma } from "@/lib/prisma";
import { generateLayout, locateSeat } from "@/lib/venue3d/geometry";
import { resolveVenueSpec } from "@/lib/venue3d/resolve";

export const dynamic = "force-dynamic";

const stadiumSelect = { select: { id: true, name: true, city: true } } as const;

/** Adds the stand's display name from the venue model to each ticket */
async function withStandNames<T extends { stadiumId: string; stand: string }>(tickets: T[]) {
  const names = new Map<string, Map<string, string>>();
  for (const id of new Set(tickets.map((t) => t.stadiumId))) {
    const spec = await resolveVenueSpec(id).catch(() => null);
    names.set(id, new Map((spec?.stands ?? []).map((s) => [s.id, s.name])));
  }
  return tickets.map((t) => ({ ...t, standName: names.get(t.stadiumId)?.get(t.stand) ?? t.stand }));
}

/** The signed-in user's tickets, soonest match first. */
export async function GET(request: Request) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const tickets = await prisma.ticket.findMany({
      where: { userId: auth.userId },
      include: { stadium: stadiumSelect },
      orderBy: [{ matchDate: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(await withStandNames(tickets));
  } catch (error) {
    console.error("GET /api/tickets failed:", error);
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

/**
 * Adds a ticket. Body: { stadiumId, matchTitle, matchDate?, stand, level, block, row, seat, source? }
 * The seat is checked against the stadium's venue model.
 */
export async function POST(request: Request) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => ({}));
  const stadiumId = typeof body.stadiumId === "string" ? body.stadiumId : "";
  const matchTitle = typeof body.matchTitle === "string" && body.matchTitle.trim() ? body.matchTitle.trim().slice(0, 120) : "";
  const stand = typeof body.stand === "string" ? body.stand : "";
  const block = typeof body.block === "string" ? body.block.toUpperCase() : "";
  const level = Number(body.level);
  const row = Number(body.row);
  const seat = Number(body.seat);
  const matchDate = typeof body.matchDate === "string" && body.matchDate ? new Date(body.matchDate) : null;
  const source = body.source === "qr" ? "qr" : "manual";

  if (!stadiumId || !matchTitle || !stand || !block || ![level, row, seat].every(Number.isInteger)) {
    return NextResponse.json(
      { error: "stadiumId, matchTitle, stand, level, block, row and seat are required" },
      { status: 400 }
    );
  }
  if (matchDate && Number.isNaN(matchDate.getTime())) {
    return NextResponse.json({ error: "matchDate is not a valid date" }, { status: 400 });
  }

  try {
    const exists = await prisma.stadium.findUnique({ where: { id: stadiumId }, select: { id: true } });
    const spec = exists ? await resolveVenueSpec(stadiumId) : null;
    if (!spec) return NextResponse.json({ error: "Stadium not found" }, { status: 404 });
    if (!locateSeat(generateLayout(spec), { stand, level, block, row, seat })) {
      return NextResponse.json({ error: "That seat does not exist in this stadium" }, { status: 422 });
    }

    const ticket = await prisma.ticket.create({
      data: { userId: auth.userId, stadiumId, matchTitle, matchDate, stand, level, block, row, seat, source },
      include: { stadium: stadiumSelect },
    });
    const [named] = await withStandNames([ticket]);
    return NextResponse.json(named, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "This ticket is already in your wallet" }, { status: 409 });
    }
    console.error("POST /api/tickets failed:", error);
    return NextResponse.json({ error: "Failed to save ticket" }, { status: 500 });
  }
}
