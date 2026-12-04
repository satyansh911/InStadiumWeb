"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Athlete, SKIN, SURFACE_Y, poseAthlete, type Pose } from "../players/Athlete";
import type { BallKey, Highlight, Key, RuleDemo } from "./demos";

const PAUSE_AT_END = 2.5;
const HL_Y = 0.24;

function samplePath(path: Key[], t: number): [number, number] {
  if (t <= path[0][0]) return [path[0][1], path[0][2]];
  for (let i = 1; i < path.length; i++) {
    const [t1, x1, z1] = path[i];
    if (t <= t1) {
      const [t0, x0, z0] = path[i - 1];
      const k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k];
    }
  }
  const last = path[path.length - 1];
  return [last[1], last[2]];
}

function sampleBall(keys: BallKey[], t: number): [number, number, number] {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2], keys[0][3]];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const a = keys[i - 1];
      const b = keys[i];
      const k = b[0] === a[0] ? 1 : (t - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
    }
  }
  const l = keys[keys.length - 1];
  return [l[1], l[2], l[3]];
}

const visible = (h: Highlight, t: number) => (h.from ?? 0) <= t && t < (h.to ?? Infinity);

function Label({ text, color }: { text: string; color: string }) {
  return (
    <div
      className="pointer-events-none whitespace-nowrap rounded-full px-2.5 py-1 font-sans text-[11px] font-bold text-white shadow-lg"
      style={{ background: color }}
    >
      {text}
    </div>
  );
}

/** One highlight; actor-attached ones are positioned every frame via `groupRef` */
function HighlightMesh({ h, groupRef, fieldScale }: { h: Highlight; groupRef: (g: THREE.Group | null) => void; fieldScale: number }) {
  switch (h.kind) {
    case "zone":
      return (
        <group position={[h.x, HL_Y, h.z]}>
          <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[h.w, h.d]} />
            <meshBasicMaterial color={h.color} transparent opacity={0.32} depthWrite={false} />
          </mesh>
          {h.label && (
            <Html position={[0, 1.2 * fieldScale, 0]} center zIndexRange={[20, 0]}>
              <Label text={h.label} color={h.color} />
            </Html>
          )}
        </group>
      );
    case "line": {
      const dx = h.x2 - h.x1;
      const dz = h.z2 - h.z1;
      const length = Math.hypot(dx, dz);
      return (
        <group position={[(h.x1 + h.x2) / 2, HL_Y + 0.02, (h.z1 + h.z2) / 2]} rotation-y={-Math.atan2(dz, dx)}>
          <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[length, h.width ?? 0.15]} />
            <meshBasicMaterial color={h.color} depthWrite={false} />
          </mesh>
          {h.label && (
            <Html position={[length / 2 - 0.5, 0.8 * fieldScale, 0]} center zIndexRange={[20, 0]}>
              <Label text={h.label} color={h.color} />
            </Html>
          )}
        </group>
      );
    }
    case "ring": {
      const thickness = Math.max(0.06, h.r * 0.08);
      const start = h.start ?? 0;
      const length = h.length ?? Math.PI * 2;
      // Label at the middle of a partial arc (ring is drawn in XY, then laid flat: y becomes -z)
      const mid = start + length / 2;
      const labelAt: [number, number, number] = h.length ? [Math.cos(mid) * h.r, 2.6 * fieldScale, -Math.sin(mid) * h.r] : [0, 2.6 * fieldScale, 0];
      return (
        <group ref={h.actor != null ? groupRef : undefined} position={[h.x ?? 0, HL_Y + 0.03, h.z ?? 0]}>
          <mesh rotation-x={-Math.PI / 2}>
            <ringGeometry args={[h.r - thickness, h.r, 64, 1, start, length]} />
            <meshBasicMaterial color={h.color} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          {h.label && (
            <Html position={labelAt} center zIndexRange={[20, 0]}>
              <Label text={h.label} color={h.color} />
            </Html>
          )}
        </group>
      );
    }
    case "ellipse":
      return (
        <group position={[0, HL_Y + 0.03, 0]}>
          <mesh rotation-x={-Math.PI / 2} scale={[h.rx, h.rz, 1]}>
            <ringGeometry args={[1 - 0.5 / Math.min(h.rx, h.rz), 1, 128]} />
            <meshBasicMaterial color={h.color} depthWrite={false} />
          </mesh>
          {h.label && (
            <Html position={[0, 3, -h.rz]} center zIndexRange={[20, 0]}>
              <Label text={h.label} color={h.color} />
            </Html>
          )}
        </group>
      );
    case "card":
      return (
        <group ref={groupRef}>
          <mesh position={[0.35 * fieldScale, 2.45 * fieldScale, 0]}>
            <boxGeometry args={[0.32 * fieldScale, 0.45 * fieldScale, 0.04]} />
            <meshStandardMaterial color={h.color} emissive={h.color} emissiveIntensity={0.5} />
          </mesh>
        </group>
      );
    case "text":
      return (
        <Html position={[h.x, h.y ?? 2.5, h.z]} center zIndexRange={[25, 0]}>
          <div
            className="pointer-events-none whitespace-nowrap rounded-xl px-3 py-1.5 font-sans text-sm font-black tracking-wide text-white shadow-xl"
            style={{ background: h.color ?? "#1b1717" }}
          >
            {h.text}
          </div>
        </Html>
      );
    case "bubble":
      return (
        <group ref={groupRef}>
          <Html position={[0, 2.6 * fieldScale, 0]} center zIndexRange={[25, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-2xl rounded-bl-none bg-white px-2.5 py-1 font-sans text-[11px] font-semibold italic text-plum shadow-lg">
              {h.text}
            </div>
          </Html>
        </group>
      );
  }
}

/** Plays one rule demo on the field, looping with a pause at the end */
export default function RuleDemoView({ demo, onTick }: { demo: RuleDemo; onTick: (t: number) => void }) {
  const athletes = useRef<(THREE.Group | null)[]>([]);
  const attached = useRef<(THREE.Group | null)[]>([]);
  const ballRef = useRef<THREE.Mesh>(null);
  const clock = useRef(0);
  const lastPos = useRef<[number, number][]>([]);
  const faces = useRef<number[]>([]);
  const phases = useRef<number[]>([]);
  const lastTick = useRef(-1);
  const [t, setT] = useState(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    if (clock.current > demo.duration + PAUSE_AT_END) {
      clock.current = 0;
      lastPos.current = [];
    }
    const time = Math.min(clock.current, demo.duration);

    const ball = demo.ball ? sampleBall(demo.ball.keys, time) : null;
    const positions: [number, number][] = [];

    demo.actors.forEach((a, i) => {
      const [x, z] = samplePath(a.path, time);
      positions.push([x, z]);
      const prev = lastPos.current[i] ?? [x, z];
      const moved = Math.hypot(x - prev[0], z - prev[1]);
      const speed = dt > 0 ? moved / dt : 0;
      let face = faces.current[i] ?? 0;
      if (speed > 0.4) face = Math.atan2(x - prev[0], z - prev[1]);
      else {
        const look = a.look ?? (ball ? [ball[0], ball[2]] : [0, 0]);
        face = Math.atan2(look[0] - x, look[1] - z);
      }
      // Smooth turning
      let d = face - (faces.current[i] ?? face);
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      faces.current[i] = (faces.current[i] ?? face) + d * Math.min(1, dt * 8);

      const swing = Math.max(0, ...(a.swings ?? []).map((s) => 1 - Math.abs(time - s - 0.1) / 0.35));
      const crouch = (a.crouch ?? []).find(([f, to]) => time >= f && time < to)?.[2] ?? 0;
      const pose: Pose = { x, z, face: faces.current[i], speed, swing, crouch };
      const g = athletes.current[i];
      if (g) phases.current[i] = poseAthlete(g, pose, phases.current[i] ?? i, dt, demo.scale);
    });
    lastPos.current = positions;

    if (ballRef.current && ball && demo.ball) {
      ballRef.current.position.set(ball[0], Math.max(ball[1], demo.ball.radius) + SURFACE_Y, ball[2]);
    }

    // Highlights that follow an actor
    demo.highlights.forEach((h, i) => {
      const g = attached.current[i];
      if (!g || !("actor" in h) || h.actor == null) return;
      const p = positions[h.actor];
      if (p) g.position.set(p[0], HL_Y + 0.03, p[1]);
    });

    // Update captions/highlight visibility ~10 times a second
    if (Math.abs(time - lastTick.current) > 0.1 || (time === 0 && lastTick.current !== 0)) {
      lastTick.current = time;
      setT(time);
      onTick(time);
    }
  });

  return (
    <group>
      {demo.actors.map((a, i) => (
        <Athlete
          key={i}
          ref={(el) => {
            athletes.current[i] = el;
          }}
          kit={a.kit}
          prop={a.prop}
          skin={SKIN[i % SKIN.length]}
        />
      ))}
      {demo.ball && (
        <mesh ref={ballRef}>
          <sphereGeometry args={[demo.ball.radius, 16, 12]} />
          <meshStandardMaterial color={demo.ball.color} emissive={demo.ball.color} emissiveIntensity={0.3} />
        </mesh>
      )}
      {demo.highlights.map((h, i) =>
        visible(h, t) ? (
          <HighlightMesh
            key={i}
            h={h}
            fieldScale={demo.scale}
            groupRef={(g) => {
              attached.current[i] = g;
            }}
          />
        ) : null
      )}
    </group>
  );
}
