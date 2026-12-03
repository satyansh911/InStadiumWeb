"use client";

import { forwardRef, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { VenueSpec } from "@/lib/venue3d/types";
import { createSim, type Kit, type Prop } from "./sims";

const SKIN = ["#8d5a3b", "#a86b45", "#6f4630", "#b77c52"];

/**
 * A simple low-poly athlete. Origin at the feet, facing +z. Legs and arms are
 * pivot groups that LiveAction swings each frame.
 */
const Athlete = forwardRef<THREE.Group, { kit: Kit; prop: Prop; skin: string }>(function Athlete({ kit, prop, skin }, ref) {
  return (
    <group ref={ref}>
      <group name="body">
        {/* Legs: pivot at the hip */}
        {[-0.11, 0.11].map((x, i) => (
          <group key={x} name={i === 0 ? "legL" : "legR"} position={[x, 0.92, 0]}>
            <mesh position={[0, -0.25, 0]}>
              <boxGeometry args={[0.16, 0.5, 0.18]} />
              <meshStandardMaterial color={kit.shorts} />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <boxGeometry args={[0.13, 0.42, 0.14]} />
              <meshStandardMaterial color={skin} />
            </mesh>
            <mesh position={[0, -0.88, 0.05]}>
              <boxGeometry args={[0.14, 0.08, 0.26]} />
              <meshStandardMaterial color="#f4f1e6" />
            </mesh>
          </group>
        ))}
        {/* Torso and head */}
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.44, 0.6, 0.24]} />
          <meshStandardMaterial color={kit.shirt} />
        </mesh>
        <mesh position={[0, 1.66, 0]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color={skin} />
        </mesh>
        {/* Arms: pivot at the shoulder */}
        {[-0.3, 0.3].map((x, i) => (
          <group key={x} name={i === 0 ? "armL" : "armR"} position={[x, 1.46, 0]}>
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[0.11, 0.56, 0.12]} />
              <meshStandardMaterial color={i === 0 ? skin : kit.shirt} />
            </mesh>
            {i === 1 && prop === "bat" && (
              <mesh position={[0, -0.72, 0.12]} rotation-x={0.3}>
                <boxGeometry args={[0.11, 0.8, 0.05]} />
                <meshStandardMaterial color="#e2c58f" />
              </mesh>
            )}
            {i === 1 && prop === "stick" && (
              <group position={[0, -0.6, 0.15]} rotation-x={0.5}>
                <mesh position={[0, -0.3, 0]}>
                  <boxGeometry args={[0.04, 0.9, 0.04]} />
                  <meshStandardMaterial color="#1b1717" />
                </mesh>
                <mesh position={[0, -0.75, 0.08]}>
                  <boxGeometry args={[0.05, 0.08, 0.2]} />
                  <meshStandardMaterial color="#1b1717" />
                </mesh>
              </group>
            )}
            {i === 1 && prop === "racket" && (
              <group position={[0, -0.62, 0.05]}>
                <mesh position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.015, 0.015, 0.3, 6]} />
                  <meshStandardMaterial color="#1b1717" />
                </mesh>
                <mesh position={[0, -0.38, 0]} rotation-y={Math.PI / 2}>
                  <torusGeometry args={[0.13, 0.015, 6, 16]} />
                  <meshStandardMaterial color="#c0262d" />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>
    </group>
  );
});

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
      if (!g) return;
      g.position.set(a.x, 0.14, a.z); // stand on top of the playing surface
      g.rotation.y = a.face;
      g.scale.setScalar(sim.scale);

      // Stride: faster running = longer, quicker steps
      const run = Math.min(1, a.speed / 6);
      phases.current[i] = (phases.current[i] ?? i) + dt * (4 + a.speed * 1.6);
      const stride = Math.sin(phases.current[i]) * (0.15 + 0.6 * run) * (a.speed > 0.2 ? 1 : 0);
      const body = g.getObjectByName("body")!;
      body.rotation.x = 0.15 * run + 0.35 * a.crouch;
      body.position.y = -0.25 * a.crouch + Math.abs(Math.sin(phases.current[i])) * 0.05 * run;
      const legL = body.getObjectByName("legL")!;
      const legR = body.getObjectByName("legR")!;
      const armL = body.getObjectByName("armL")!;
      const armR = body.getObjectByName("armR")!;
      legL.rotation.x = stride;
      legR.rotation.x = -stride;
      armL.rotation.x = -stride * 0.8;
      // A swing raises the right arm overhead (bowling, smashes) or across (shots, tackles)
      armR.rotation.x = stride * 0.8 - a.swing * 2.6;
      armR.rotation.z = -a.swing * 0.4;
    });

    const b = ballRef.current;
    if (b) {
      b.visible = sim.ball.visible;
      b.position.set(sim.ball.x, Math.max(sim.ball.y, sim.ball.radius) + 0.14, sim.ball.z);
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
