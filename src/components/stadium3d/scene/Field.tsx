"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { VenueSpec } from "@/lib/venue3d/types";

/**
 * Playing surfaces with regulation dimensions (metres), centred on the origin
 * with the long axis along x.
 */

const LINE = "#f7f5ef";
const Y = 0.2; // markings sit above all surface layers (layers are 4–5 cm apart to avoid z-fighting)

function stripes(colorA: string, colorB: string, count: number, vertical = false) {
  const canvas = document.createElement("canvas");
  canvas.width = vertical ? 4 : 256;
  canvas.height = vertical ? 256 : 4;
  const ctx = canvas.getContext("2d")!;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 ? colorA : colorB;
    if (vertical) ctx.fillRect(0, (i * 256) / count, 4, 256 / count + 1);
    else ctx.fillRect((i * 256) / count, 0, 256 / count + 1, 4);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Plane({ w, h, color, y = Y, x = 0, z = 0, map }: { w: number; h: number; color?: string; y?: number; x?: number; z?: number; map?: THREE.Texture }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, y, z]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={map ? "#ffffff" : color} map={map} roughness={0.95} />
    </mesh>
  );
}

/** Rectangle outline made of four thin strips */
function Outline({ w, h, x = 0, z = 0, t = 0.08, y = Y + 0.01 }: { w: number; h: number; x?: number; z?: number; t?: number; y?: number }) {
  return (
    <group position={[x, 0, z]}>
      <Plane w={w} h={t} color={LINE} y={y} z={-h / 2} />
      <Plane w={w} h={t} color={LINE} y={y} z={h / 2} />
      <Plane w={t} h={h} color={LINE} y={y} x={-w / 2} />
      <Plane w={t} h={h} color={LINE} y={y} x={w / 2} />
    </group>
  );
}

function Ring({ r, x = 0, z = 0, t = 0.1, start = 0, length = Math.PI * 2, color = LINE }: { r: number; x?: number; z?: number; t?: number; start?: number; length?: number; color?: string }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, Y + 0.01, z]}>
      <ringGeometry args={[r - t / 2, r + t / 2, 96, 1, start, length]} />
      <meshBasicMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Goal({ x, width, height, depth }: { x: number; width: number; height: number; depth: number }) {
  const dir = Math.sign(x);
  const post = 0.12;
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, height / 2, -width / 2]}>
        <boxGeometry args={[post, height, post]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, height / 2, width / 2]}>
        <boxGeometry args={[post, height, post]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, height, 0]}>
        <boxGeometry args={[post, post, width]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[(dir * depth) / 2, height / 2, 0]}>
        <boxGeometry args={[depth, height, width]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function Net({ width, height, color = "#1b1717" }: { width: number; height: number; color?: string }) {
  return (
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[0.04, height, width]} />
      <meshStandardMaterial color={color} transparent opacity={0.55} />
    </mesh>
  );
}

function Cricket({ spec }: { spec: VenueSpec }) {
  const grass = useMemo(() => stripes("#4f9a3c", "#5aa845", 14), []);
  const a = spec.field.a - 1;
  const b = spec.field.b - 1;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} scale={[a, b, 1]}>
        <circleGeometry args={[1, 96]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      {/* Boundary rope ~4 m inside the edge */}
      <mesh rotation-x={-Math.PI / 2} position={[0, Y + 0.01, 0]} scale={[a - 4, b - 4, 1]}>
        <ringGeometry args={[0.995, 1, 128]} />
        <meshBasicMaterial color={LINE} />
      </mesh>
      {/* 30-yard circle */}
      <Ring r={27.4} t={0.12} />
      {/* Pitch 20.12 m × 3.05 m with creases */}
      <Plane w={3.05} h={22} color="#c9b27c" y={0.16} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Plane w={3.66} h={0.06} color={LINE} y={Y + 0.03} z={s * 10.06} />
          <Plane w={2.64} h={0.06} color={LINE} y={Y + 0.03} z={s * 8.84} />
          {[-0.11, 0, 0.11].map((x) => (
            <mesh key={x} position={[x, 0.36, s * 10.06]}>
              <cylinderGeometry args={[0.018, 0.018, 0.71, 6]} />
              <meshStandardMaterial color="#f2e7c9" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Football({ spec }: { spec: VenueSpec }) {
  const grass = useMemo(() => stripes("#3f8f3a", "#4a9c43", 18), []);
  const L = 105;
  const W = 68;
  const surroundA = spec.shape === "rect" ? spec.field.a * 2 : L + 10;
  const surroundB = spec.shape === "rect" ? spec.field.b * 2 : W + 10;
  return (
    <group>
      {spec.shape === "rect" ? (
        <Plane w={surroundA} h={surroundB} color="#3c8636" y={0.04} />
      ) : (
        <>
          {/* Athletics track around the pitch */}
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]} scale={[spec.field.a - 1, spec.field.b - 1, 1]}>
            <circleGeometry args={[1, 96]} />
            <meshStandardMaterial color="#a8503b" roughness={1} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.055, 0]} scale={[spec.field.a - 11, spec.field.b - 11, 1]}>
            <circleGeometry args={[1, 96]} />
            <meshStandardMaterial color="#3c8636" roughness={1} />
          </mesh>
        </>
      )}
      <Plane w={L} h={W} map={grass} y={0.08} />
      <Outline w={L} h={W} t={0.12} />
      <Plane w={0.12} h={W} color={LINE} y={Y + 0.01} />
      <Ring r={9.15} t={0.12} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Outline w={16.5} h={40.32} x={s * (L / 2 - 8.25)} t={0.12} />
          <Outline w={5.5} h={18.32} x={s * (L / 2 - 2.75)} t={0.12} />
          <Ring r={9.15} x={s * (L / 2 - 11)} t={0.12} start={s > 0 ? Math.PI * 0.705 : -Math.PI * 0.295} length={Math.PI * 0.59} />
          <Goal x={s * (L / 2)} width={7.32} height={2.44} depth={2} />
        </group>
      ))}
    </group>
  );
}

function Hockey({ spec }: { spec: VenueSpec }) {
  const L = 91.4;
  const W = 55;
  return (
    <group>
      <Plane w={spec.field.a * 2} h={spec.field.b * 2} color="#2e7d4f" y={0.04} />
      <Plane w={L} h={W} color="#2f5fa8" y={0.08} />
      <Outline w={L} h={W} t={0.1} />
      <Plane w={0.1} h={W} color={LINE} y={Y + 0.01} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Plane w={0.1} h={W} color={LINE} y={Y + 0.01} x={s * (L / 2 - 22.9)} />
          {/* Shooting circle: two quarter circles joined by a straight line */}
          <Ring r={14.63} x={s * (L / 2)} z={-1.83} t={0.1} start={s > 0 ? Math.PI / 2 : 0} length={Math.PI / 2} />
          <Ring r={14.63} x={s * (L / 2)} z={1.83} t={0.1} start={s > 0 ? Math.PI : -Math.PI / 2} length={Math.PI / 2} />
          <Plane w={0.1} h={3.66} color={LINE} y={Y + 0.01} x={s * (L / 2 - 14.63)} />
          <Goal x={s * (L / 2)} width={3.66} height={2.14} depth={1.2} />
        </group>
      ))}
    </group>
  );
}

function Kabaddi({ spec }: { spec: VenueSpec }) {
  // Men's ground 13 m × 10 m: 13 m × 8 m of play plus a 1 m lobby along each
  // side line; baulk lines 3.75 m and bonus lines 4.75 m from the mid line
  return (
    <group>
      <Plane w={spec.field.a * 2} h={spec.field.b * 2} color="#2b3a55" y={0.04} />
      <Plane w={13} h={10} color="#d9822b" y={0.08} />
      <Plane w={13} h={8} color="#e39a3b" y={0.12} />
      <Outline w={13} h={10} t={0.05} />
      <Outline w={13} h={8} t={0.05} />
      <Plane w={0.08} h={10} color={LINE} y={Y + 0.01} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Plane w={0.05} h={8} color={LINE} y={Y + 0.01} x={s * 3.75} />
          <Plane w={0.05} h={8} color={LINE} y={Y + 0.01} x={s * 4.75} />
        </group>
      ))}
    </group>
  );
}

function Badminton({ spec }: { spec: VenueSpec }) {
  // 13.4 m × 6.1 m doubles court
  return (
    <group>
      <Plane w={spec.field.a * 2} h={spec.field.b * 2} color="#7a5a3a" y={0.04} />
      <Plane w={17} h={9} color="#1f6b4a" y={0.08} />
      <Outline w={13.4} h={6.1} t={0.04} />
      <Outline w={13.4} h={5.18} t={0.04} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Plane w={0.04} h={6.1} color={LINE} y={Y + 0.01} x={s * 1.98} />
          <Plane w={0.04} h={6.1} color={LINE} y={Y + 0.01} x={s * 5.94} />
          <Plane w={4.72} h={0.04} color={LINE} y={Y + 0.01} x={s * 4.34} />
        </group>
      ))}
      <Net width={6.1} height={1.55} />
    </group>
  );
}

function Tennis({ spec }: { spec: VenueSpec }) {
  // 23.77 m × 10.97 m doubles court; singles 8.23 m; service line 6.4 m from the net
  return (
    <group>
      <Plane w={spec.field.a * 2} h={spec.field.b * 2} color="#2d6a4f" y={0.04} />
      <Plane w={36.6} h={18.3} color="#3a6fb0" y={0.08} />
      <Plane w={23.77} h={10.97} color="#2c5aa0" y={0.12} />
      <Outline w={23.77} h={10.97} t={0.05} />
      <Outline w={23.77} h={8.23} t={0.05} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Plane w={0.05} h={8.23} color={LINE} y={Y + 0.01} x={s * 6.4} />
          <Plane w={6.4} h={0.05} color={LINE} y={Y + 0.01} x={s * 3.2} />
        </group>
      ))}
      <Net width={12.8} height={0.95} color="#f7f5ef" />
    </group>
  );
}

export default function Field({ spec }: { spec: VenueSpec }) {
  switch (spec.sport) {
    case "cricket":
      return <Cricket spec={spec} />;
    case "football":
      return <Football spec={spec} />;
    case "hockey":
      return <Hockey spec={spec} />;
    case "kabaddi":
      return <Kabaddi spec={spec} />;
    case "badminton":
      return <Badminton spec={spec} />;
    case "tennis":
      return <Tennis spec={spec} />;
  }
}
