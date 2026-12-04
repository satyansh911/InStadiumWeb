"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { VenueSpec } from "@/lib/venue3d/types";
import { createSim } from "./sims";
import { Athlete, SKIN, SURFACE_Y, poseAthlete } from "./Athlete";

/** Simulated players and ball for the venue's sport */
export default function LiveAction({ spec }: { spec: VenueSpec }) {
  const sim = useMemo(() => createSim(spec), [spec]);
  const athletes = useRef<(THREE.Group | null)[]>([]);
  const ballRef = useRef<THREE.Mesh>(null);
  const phases = useRef<number[]>([]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    sim.step(dt);
    sim.agents.forEach((a, i) => {
      const g = athletes.current[i];
      if (g) phases.current[i] = poseAthlete(g, a, phases.current[i] ?? i, dt, sim.scale);
    });
    const b = ballRef.current;
    if (b) {
      b.visible = sim.ball.visible;
      b.position.set(sim.ball.x, Math.max(sim.ball.y, sim.ball.radius) + SURFACE_Y, sim.ball.z);
    }
  });

  return (
    <group>
      {sim.roster.map((r, i) => (
        <Athlete
          key={i}
          ref={(el) => {
            athletes.current[i] = el;
          }}
          kit={r.kit}
          prop={r.prop}
          skin={SKIN[i % SKIN.length]}
        />
      ))}
      <mesh ref={ballRef}>
        <sphereGeometry args={[sim.ball.radius, 16, 12]} />
        <meshStandardMaterial color={sim.ball.color} emissive={sim.ball.color} emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}
