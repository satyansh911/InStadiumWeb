import { NextRequest, NextResponse } from "next/server";
import { simulateGates } from "@/lib/venue3d/crowd";
import { generateLayout } from "@/lib/venue3d/geometry";
import { resolveVenueSpec } from "@/lib/venue3d/resolve";

export const dynamic = "force-dynamic";

/** Simulated queue at each gate. Query: minutesToStart (0–180, default 45) */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const raw = Number(request.nextUrl.searchParams.get("minutesToStart") ?? 45);
  const minutesToStart = Number.isFinite(raw) ? Math.min(180, Math.max(0, raw)) : 45;

  try {
    const spec = await resolveVenueSpec(id);
    if (!spec) return NextResponse.json({ error: "Stadium not found" }, { status: 404 });

    const gates = simulateGates(generateLayout(spec), minutesToStart);
    const best = gates.reduce((a, b) => (b.waitMinutes < a.waitMinutes ? b : a));
    return NextResponse.json({ minutesToStart, simulated: true, recommendedGateId: best.gateId, gates });
  } catch (error) {
    console.error("GET /api/stadiums/[id]/crowd failed:", error);
    return NextResponse.json({ error: "Failed to simulate crowd" }, { status: 500 });
  }
}
