import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const text = (value: unknown, max = 500) => (typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null);

/**
 * Stadium inquiry form used by the mobile app (ported from the old Express
 * backend). Writes to the existing `inquiries` table, which is not managed by
 * Prisma, so a parameterised raw query is used.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const message = text(body.message, 4000);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email and message are required" }, { status: 400 });
  }

  const guestCount = Number(body.guest_count);
  const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.event_date ?? "")) ? String(body.event_date) : null;

  try {
    const [inquiry] = await prisma.$queryRaw<Record<string, unknown>[]>`
      INSERT INTO inquiries (name, email, phone, event_type, event_date, guest_count, budget_range, message, status, location)
      VALUES (${name}, ${email}, ${text(body.phone, 40)}, ${text(body.event_type, 80)}, CAST(${eventDate} AS date),
              ${Number.isFinite(guestCount) ? guestCount : null}, ${text(body.budget_range, 80)}, ${message}, 'new', ${text(body.location, 200)})
      RETURNING *
    `;
    return NextResponse.json(inquiry, { status: 201 });
  } catch (error) {
    console.error("POST /api/inquiries failed:", error);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
