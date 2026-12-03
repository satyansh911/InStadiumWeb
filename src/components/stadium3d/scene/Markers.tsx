"use client";

import { Html } from "@react-three/drei";
import { BriefcaseMedical, Banknote, Droplet, ShoppingBag, SquareParking, Toilet, Utensils, type LucideIcon } from "lucide-react";
import { boundaryPoint, facilityPosition, gatePosition, standLabelPosition, to3, type Layout } from "@/lib/venue3d/geometry";
import type { CrowdLevel, GateCrowd } from "@/lib/venue3d/crowd";
import type { FacilitySpec, FacilityType } from "@/lib/venue3d/types";

export const CROWD_COLORS: Record<CrowdLevel, string> = {
  low: "#2f9e5b",
  moderate: "#d9a21b",
  busy: "#e0672a",
  packed: "#c0262d",
};

export const FACILITY_META: Record<FacilityType, { label: string; icon: LucideIcon; color: string }> = {
  food: { label: "Food", icon: Utensils, color: "#c2553f" },
  restroom: { label: "Restrooms", icon: Toilet, color: "#3f5f8a" },
  firstaid: { label: "First aid", icon: BriefcaseMedical, color: "#c0262d" },
  water: { label: "Water", icon: Droplet, color: "#2a8fbd" },
  merch: { label: "Merchandise", icon: ShoppingBag, color: "#7a3e5d" },
  atm: { label: "ATM", icon: Banknote, color: "#2f7d6d" },
  parking: { label: "Parking", icon: SquareParking, color: "#1b1717" },
};

export function Gates({
  layout,
  crowd,
  showCrowd,
  activeGateId,
  compact,
}: {
  layout: Layout;
  crowd: GateCrowd[];
  showCrowd: boolean;
  activeGateId?: string;
  compact?: boolean;
}) {
  const byId = new Map(crowd.map((c) => [c.gateId, c]));
  const height = layout.spec.indoor ? 3.5 : 6;
  return (
    <group>
      {layout.spec.gates.map((gate) => {
        const [x, , z] = gatePosition(layout, gate);
        const c = byId.get(gate.id);
        const active = gate.id === activeGateId;
        const color = active ? "#f5c542" : showCrowd && c ? CROWD_COLORS[c.level] : "#1b1717";
        const yaw = Math.atan2(x, z);
        return (
          <group key={gate.id} position={[x, 0, z]} rotation-y={yaw}>
            {[-2, 2].map((dx) => (
              <mesh key={dx} position={[dx, height / 2, 0]}>
                <boxGeometry args={[0.6, height, 0.6]} />
                <meshStandardMaterial color={color} />
              </mesh>
            ))}
            <mesh position={[0, height, 0]}>
              <boxGeometry args={[4.6, 0.8, 0.6]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <Html position={[0, height + 2.5, 0]} center zIndexRange={[20, 0]}>
              <div
                className={`pointer-events-none select-none whitespace-nowrap rounded-full px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-wider shadow-lg ${
                  active ? "bg-[#f5c542] text-plum" : "bg-plum text-blush"
                }`}
                style={showCrowd && c && !active ? { background: CROWD_COLORS[c.level] } : undefined}
              >
                {compact ? gate.id : gate.name}
                {gate.accessible && " ♿"}
                {showCrowd && c && ` · ${Math.round(c.waitMinutes)} min`}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export function Facilities({
  layout,
  facilities,
  visible,
  activeId,
}: {
  layout: Layout;
  facilities: FacilitySpec[];
  visible: Set<FacilityType>;
  activeId?: string;
}) {
  const shown = facilities.filter((f) => visible.has(f.type) || f.id === activeId);
  return (
    <group>
      {shown.map((f) => {
        const [x, , z] = facilityPosition(layout, f);
        const meta = FACILITY_META[f.type];
        const Icon = meta.icon;
        const active = f.id === activeId;
        return (
          <Html key={f.id} position={[x, f.zone === "outside" ? 1 : 2.2, z]} center zIndexRange={[active ? 15 : 10, 0]}>
            <div className="pointer-events-none flex flex-col items-center gap-1">
              <div
                title={f.label}
                className={`flex items-center justify-center rounded-full border-2 border-white text-white shadow-lg ${active ? "h-10 w-10 animate-pulse" : "h-7 w-7"}`}
                style={{ background: meta.color }}
              >
                <Icon size={active ? 18 : 14} />
              </div>
              {active && (
                <span className="whitespace-nowrap rounded-full bg-plum px-2 py-0.5 font-sans text-[10px] font-bold text-blush shadow">{f.label}</span>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

export function StandLabels({ layout }: { layout: Layout }) {
  return (
    <group>
      {layout.stands.map((stand) => (
        <Html key={stand.id} position={standLabelPosition(layout, stand)} center zIndexRange={[5, 0]}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded-md bg-blush/85 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.15em] text-plum shadow">
            {stand.name}
          </div>
        </Html>
      ))}
    </group>
  );
}

/** Floodlight towers at the four diagonals of outdoor venues */
export function Floodlights({ layout }: { layout: Layout }) {
  if (layout.spec.indoor) return null;
  const top = layout.tiers[layout.tiers.length - 1];
  const height = top.base + top.rows * top.rise + 22;
  return (
    <group>
      {[45, 135, 225, 315].map((deg) => {
        const [x, , z] = to3(boundaryPoint(layout.spec, layout.n, layout.outer + 6, deg), 0);
        return (
          <group key={deg} position={[x, 0, z]} rotation-y={Math.atan2(x, z)}>
            <mesh position={[0, height / 2, 0]}>
              <cylinderGeometry args={[0.5, 0.9, height, 8]} />
              <meshStandardMaterial color="#8d8a82" />
            </mesh>
            <mesh position={[0, height, 0]} rotation-x={-0.5}>
              <boxGeometry args={[10, 5, 0.6]} />
              <meshStandardMaterial color="#f4f1e6" emissive="#fff6d5" emissiveIntensity={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
