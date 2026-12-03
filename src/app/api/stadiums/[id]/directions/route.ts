import { NextRequest, NextResponse } from "next/server";
import { generateLayout, locateSeat } from "@/lib/venue3d/geometry";
import { planRoute } from "@/lib/venue3d/plan";
import { resolveVenueSpec, seatRefFrom } from "@/lib/venue3d/resolve";

export const dynamic = "force-dynamic";

/**
 * Step-by-step directions from the best gate to a seat.
 * Query: stand, level, block, row, seat, stepFree=1, minutesToStart=45, gate=G2
 *
 * "Best gate" weighs walking time against the simulated queue at each gate.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const query = request.nextUrl.searchParams;
  const ref = seatRefFrom(query);
  if (!ref) {
    return NextResponse.json({ error: "stand, level, block, row and seat are required" }, { status: 400 });
  }

  try {
    const spec = await resolveVenueSpec(id);
    if (!spec) return NextResponse.json({ error: "Stadium not found" }, { status: 404 });

    const layout = generateLayout(spec);
    if (!locateSeat(layout, ref)) return NextResponse.json({ error: "Seat not found in this stadium" }, { status: 404 });

    const minutes = Number(query.get("minutesToStart") ?? 45);
    const plan = planRoute(layout, ref, {
      stepFree: query.get("stepFree") === "1",
      minutesToStart: Number.isFinite(minutes) ? minutes : 45,
      gateId: query.get("gate") ?? undefined,
    })!;

    return NextResponse.json({
      seat: ref,
      gate: plan.route.gate,
      gateWaitMinutes: plan.gateWait,
      distanceMeters: Math.round(plan.route.distance),
      walkMinutes: Math.round(plan.route.walkMinutes * 10) / 10,
      totalMinutes: Math.round(plan.totalMinutes * 10) / 10,
      nearestGate: plan.nearestGate
        ? { ...plan.nearestGate, totalMinutes: Math.round(plan.nearestGate.totalMinutes * 10) / 10 }
        : null,
      steps: plan.route.steps,
      estimated: true,
    });
  } catch (error) {
    console.error("GET /api/stadiums/[id]/directions failed:", error);
    return NextResponse.json({ error: "Failed to compute directions" }, { status: 500 });
  }
}
