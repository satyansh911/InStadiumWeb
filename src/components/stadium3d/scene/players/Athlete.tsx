"use client";

import { forwardRef } from "react";
import type * as THREE from "three";
import type { Kit, Prop } from "./sims";

export const SKIN = ["#8d5a3b", "#a86b45", "#6f4630", "#b77c52"];

/** Standing height offset so feet sit on top of the playing surface layers */
export const SURFACE_Y = 0.14;

/**
 * A simple low-poly athlete. Origin at the feet, facing +z. Legs and arms are
 * named pivot groups that `poseAthlete` swings each frame.
 */
export const Athlete = forwardRef<THREE.Group, { kit: Kit; prop: Prop; skin: string }>(function Athlete({ kit, prop, skin }, ref) {
  return (
    <group ref={ref}>
      <group name="body">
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
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.44, 0.6, 0.24]} />
          <meshStandardMaterial color={kit.shirt} />
        </mesh>
        <mesh position={[0, 1.66, 0]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color={skin} />
        </mesh>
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

export interface Pose {
  x: number;
  z: number;
  face: number;
  speed: number;
  swing: number;
  crouch: number;
}

/**
 * Places an athlete and animates the run cycle. `phase` is a per-athlete
 * accumulator (returned updated) so strides stay continuous between frames.
 */
export function poseAthlete(g: THREE.Group, p: Pose, phase: number, dt: number, scale: number) {
  g.position.set(p.x, SURFACE_Y, p.z);
  g.rotation.y = p.face;
  g.scale.setScalar(scale);
  const run = Math.min(1, p.speed / 6);
  const next = phase + dt * (4 + p.speed * 1.6);
  const stride = Math.sin(next) * (0.15 + 0.6 * run) * (p.speed > 0.2 ? 1 : 0);
  const body = g.getObjectByName("body");
  if (!body) return next;
  body.rotation.x = 0.15 * run + 0.35 * p.crouch;
  body.position.y = -0.25 * p.crouch + Math.abs(Math.sin(next)) * 0.05 * run;
  const legL = body.getObjectByName("legL")!;
  const legR = body.getObjectByName("legR")!;
  const armL = body.getObjectByName("armL")!;
  const armR = body.getObjectByName("armR")!;
  legL.rotation.x = stride;
  legR.rotation.x = -stride;
  armL.rotation.x = -stride * 0.8;
  // A swing raises the right arm (bowling, smashes, showing a card)
  armR.rotation.x = stride * 0.8 - p.swing * 2.6;
  armR.rotation.z = -p.swing * 0.4;
  return next;
}
