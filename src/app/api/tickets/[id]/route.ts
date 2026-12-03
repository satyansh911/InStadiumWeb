import { NextResponse } from "next/server";
import { requireClerkUser } from "@/lib/clerk-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;

  try {
    const ticket = await prisma.ticket.findFirst({
      where: { id, userId: auth.userId },
      include: { stadium: { select: { id: true, name: true, city: true } } },
    });
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    return NextResponse.json(ticket);
  } catch (error) {
    console.error("GET /api/tickets/[id] failed:", error);
    return NextResponse.json({ error: "Failed to fetch ticket" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const auth = await requireClerkUser(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;

  try {
    const { count } = await prisma.ticket.deleteMany({ where: { id, userId: auth.userId } });
    if (count === 0) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/tickets/[id] failed:", error);
    return NextResponse.json({ error: "Failed to delete ticket" }, { status: 500 });
  }
}
