"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { boundaryPoint, type Layout } from "@/lib/venue3d/geometry";

export const STAND_COLORS = ["#9b2c2c", "#3f5f8a", "#b08436", "#2f7d6d", "#7a3e5d", "#c2553f", "#5b4a8a", "#8a6d55"];
const HIGHLIGHT = "#f5c542";
const SELECTED = "#ffffff";

/** Concrete terraces for every stand and tier, as one merged mesh */
function buildStructure(layout: Layout) {
  const { spec, n } = layout;
  const positions: number[] = [];
  const push = (...pts: [number, number, number][]) => pts.forEach((p) => positions.push(...p));
  const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
    push(a, b, c, a, c, d);
  const P = (d: number, deg: number, y: number): [number, number, number] => {
    const [x, z] = boundaryPoint(spec, n, d, deg);
    return [x, y, -z];
  };

  for (const stand of layout.stands) {
    for (const t of layout.tiers) {
      if (!stand.levels.includes(t.level)) continue;
      const lower = t.level === layout.tiers[0].level;
      const d0 = t.start - 0.5;
      const d1 = t.start + t.rows * t.depth;
      const h0 = t.base - 0.1;
      const h1 = t.base + (t.rows - 1) * t.rise + 0.3;
      const foot = lower ? 0 : Math.max(0, h0 - 2.8);
      const steps = Math.max(6, Math.ceil((stand.to - stand.from) / 2));
      for (let i = 0; i < steps; i++) {
        const a = stand.from + ((stand.to - stand.from) * i) / steps;
        const b = stand.from + ((stand.to - stand.from) * (i + 1)) / steps;
        quad(P(d0, a, h0), P(d1, a, h1), P(d1, b, h1), P(d0, b, h0)); // raked seating deck
        quad(P(d1, a, h1), P(d1, a, 0), P(d1, b, 0), P(d1, b, h1)); // back wall
        quad(P(d0, a, foot), P(d0, a, h0), P(d0, b, h0), P(d0, b, foot)); // front fascia
        if (!lower) quad(P(d0, a, foot), P(d0, b, foot), P(d1, b, foot), P(d1, a, foot)); // underside
      }
      for (const end of [stand.from, stand.to]) {
        quad(P(d0, end, foot), P(d0, end, h0), P(d1, end, h1), P(d1, end, foot)); // side walls
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export default function Bowl({
  layout,
  highlightBlock,
  selectedIndex,
  onSeatClick,
}: {
  layout: Layout;
  highlightBlock: number | null;
  selectedIndex: number | null;
  onSeatClick?: (index: number) => void;
}) {
  const structure = useMemo(() => buildStructure(layout), [layout]);
  const seatsRef = useRef<THREE.InstancedMesh>(null);
  const standColor = useMemo(() => {
    const map = new Map<string, THREE.Color>();
    layout.stands.forEach((s, i) => map.set(s.id, new THREE.Color(STAND_COLORS[i % STAND_COLORS.length])));
    return map;
  }, [layout]);

  useEffect(() => () => structure.dispose(), [structure]);

  // Place every seat once
  useLayoutEffect(() => {
    const mesh = seatsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const { positions, yaws } = layout;
    for (let i = 0; i < layout.totalSeats; i++) {
      dummy.position.set(positions[i * 3], positions[i * 3 + 1] + 0.22, positions[i * 3 + 2]);
      dummy.rotation.set(0, yaws[i], 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [layout]);

  // Colour by stand, highlight the chosen block and seat
  useLayoutEffect(() => {
    const mesh = seatsRef.current;
    if (!mesh) return;
    const highlight = new THREE.Color(HIGHLIGHT);
    const selected = new THREE.Color(SELECTED);
    for (const block of layout.blocks) {
      const color = block.index === highlightBlock ? highlight : standColor.get(block.stand)!;
      for (let i = block.first; i < block.first + block.seatCount; i++) mesh.setColorAt(i, color);
    }
    if (selectedIndex != null) mesh.setColorAt(selectedIndex, selected);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [layout, highlightBlock, selectedIndex, standColor]);

  // Seat picking: raycast only on a real click (not a drag), because
  // raycasting ~100k instances on every pointer move would be too slow
  const { gl, camera } = useThree();
  useEffect(() => {
    if (!onSeatClick) return;
    const el = gl.domElement;
    const raycaster = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      const mesh = seatsRef.current;
      if (!down || !mesh || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      const rect = el.getBoundingClientRect();
      const pointer = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(mesh, false)[0];
      if (hit?.instanceId != null) onSeatClick(hit.instanceId);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
    };
  }, [gl, camera, onSeatClick]);

  return (
    <group>
      <mesh geometry={structure}>
        <meshStandardMaterial color="#cfc6b6" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <instancedMesh
        key={layout.totalSeats}
        ref={seatsRef}
        args={[undefined, undefined, layout.totalSeats]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.46, 0.4, 0.46]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  );
}
