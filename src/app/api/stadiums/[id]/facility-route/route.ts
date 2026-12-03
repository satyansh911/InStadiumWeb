import { NextRequest, NextResponse } from "next/server";
import { computeFacilityRoute, generateLayout, locateSeat, nearestFacilities } from "@/lib/venue3d/geometry";
import { resolveVenueSpec, seatRefFrom } from "@/lib/venue3d/resolve";
import { facilitiesFor } from "@/lib/venue3d/venues";

export const dynamic = "force-dynamic";

/**
 * Directions from a seat to a facility.
 * Query: stand, level, block, row, seat, plus one of
 *   facility=<id>  — a specific facility
 *   type=food|restroom|firstaid|water|merch|atm|parking — the nearest of that type
 *   (neither) — the nearest facility of every type
 * Optional: stepFree=1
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

    const stepFree = query.get("stepFree") === "1";
    const facilities = facilitiesFor(spec);
    const facilityId = query.get("facility");
    const type = query.get("type");

    const shape = (r: NonNullable<ReturnType<typeof computeFacilityRoute>>) => ({
      facility: r.facility,
      distanceMeters: Math.round(r.distance),
      walkMinutes: Math.round(r.walkMinutes * 10) / 10,
      steps: r.steps,
    });

    if (facilityId) {
      const facility = facilities.find((f) => f.id === facilityId);
      if (!facility) return NextResponse.json({ error: "Facility not found" }, { status: 404 });
      return NextResponse.json({ ...shape(computeFacilityRoute(layout, ref, facility, { stepFree })!), estimated: true });
    }

    const nearest = nearestFacilities(layout, ref, type ? facilities.filter((f) => f.type === type) : facilities, { stepFree }).sort(
      (a, b) => a.distance - b.distance
    );
    if (type) {
      if (!nearest.length) return NextResponse.json({ error: `No ${type} facility in this stadium` }, { status: 404 });
      return NextResponse.json({ ...shape(nearest[0]), estimated: true });
    }
    return NextResponse.json({ facilities: nearest.map(shape), estimated: true });
  } catch (error) {
    console.error("GET /api/stadiums/[id]/facility-route failed:", error);
    return NextResponse.json({ error: "Failed to compute facility route" }, { status: 500 });
  }
}
