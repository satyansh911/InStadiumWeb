import { NextResponse } from "next/server";
import { generateLayout } from "@/lib/venue3d/geometry";
import { resolveVenueSpec } from "@/lib/venue3d/resolve";
import { facilitiesFor } from "@/lib/venue3d/venues";

export const dynamic = "force-dynamic";

/**
 * Seating layout summary for a stadium: stands → levels → blocks → seats per
 * row, plus gates and facilities. The app uses it to build its seat picker;
 * the web viewer generates the full 3D model from the same spec.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const spec = await resolveVenueSpec(id);
    if (!spec) return NextResponse.json({ error: "Stadium not found" }, { status: 404 });

    const layout = generateLayout(spec);
    const stands = layout.stands.map((stand) => ({
      id: stand.id,
      name: stand.name,
      levels: layout.tiers
        .filter((t) => stand.levels.includes(t.level))
        .map((t) => ({
          level: t.level,
          blocks: layout.blocks
            .filter((b) => b.stand === stand.id && b.level === t.level)
            .map((b) => ({ label: b.label, seatsPerRow: b.rows })),
        })),
    }));

    return NextResponse.json({
      stadiumId: spec.id,
      name: spec.name,
      city: spec.city,
      sport: spec.sport,
      indoor: spec.indoor,
      capacity: spec.capacity,
      modelSeats: layout.totalSeats,
      estimated: true,
      source: spec.source,
      stands,
      gates: spec.gates,
      facilities: facilitiesFor(spec),
    });
  } catch (error) {
    console.error("GET /api/stadiums/[id]/layout failed:", error);
    return NextResponse.json({ error: "Failed to build layout" }, { status: 500 });
  }
}
