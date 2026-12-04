"use client";

import { forwardRef, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";
import type { GateCrowd } from "@/lib/venue3d/crowd";
import type { Layout, LocatedSeat } from "@/lib/venue3d/geometry";
import type { FacilitySpec, FacilityType, Vec3 } from "@/lib/venue3d/types";
import Bowl from "./Bowl";
import CameraRig, { type CameraRigHandle } from "./CameraRig";
import Field from "./Field";
import LiveAction from "./players/LiveAction";
import RuleDemoView from "./rules/RuleDemoView";
import type { RuleDemo } from "./rules/demos";
import { Facilities, Floodlights, Gates, StandLabels } from "./Markers";

function SeatPin({ seat }: { seat: LocatedSeat }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = 1 + 0.5 * Math.abs(Math.sin(clock.elapsedTime * 2.5));
    ring.current.scale.set(s, s, s);
  });
  const [x, y, z] = seat.position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 3.2, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.7, 1.8, 16]} />
        <meshStandardMaterial color="#810000" emissive="#810000" emissiveIntensity={0.4} />
      </mesh>
      <mesh ref={ring} position={[0, 0.5, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.6, 0.85, 32]} />
        <meshBasicMaterial color="#f5c542" />
      </mesh>
    </group>
  );
}

export interface SceneProps {
  layout: Layout;
  selected: LocatedSeat | null;
  routePoints: Vec3[] | null;
  routeColor?: string;
  activeGateId?: string;
  activeFacilityId?: string;
  crowd: GateCrowd[];
  showCrowd: boolean;
  facilities: FacilitySpec[];
  visibleFacilities: Set<FacilityType>;
  showLabels: boolean;
  /** Simulated players on the field */
  liveAction: boolean;
  /** A rule demonstration replaces the match simulation while it plays */
  ruleDemo: { demo: RuleDemo; key: string } | null;
  onRuleTick: (t: number) => void;
  /** Highlight the selected seat's block (off in seat view, where it fills the foreground) */
  highlightBlock: boolean;
  compact: boolean;
  walkerRef: React.RefObject<THREE.Mesh | null>;
  onSeatClick: (index: number) => void;
  onReady: () => void;
}

const Scene = forwardRef<CameraRigHandle, SceneProps>(function Scene(
  {
    layout,
    selected,
    routePoints,
    routeColor,
    activeGateId,
    activeFacilityId,
    crowd,
    showCrowd,
    facilities,
    visibleFacilities,
    showLabels,
    liveAction,
    ruleDemo,
    onRuleTick,
    highlightBlock,
    compact,
    walkerRef,
    onSeatClick,
    onReady,
  },
  rigRef
) {
  const R = layout.radius;
  const background = layout.spec.indoor ? "#2a2524" : "#e6e1d3";

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <>
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, R * 2.5, R * 7]} />
      <hemisphereLight args={["#ffffff", "#9c8f78", 1.1]} />
      <directionalLight position={[R, R * 1.6, R * 0.7]} intensity={1.7} />
      <directionalLight position={[-R, R, -R]} intensity={0.4} />

      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <circleGeometry args={[R * 3, 64]} />
        <meshStandardMaterial color={layout.spec.indoor ? "#3b3532" : "#cbc3b2"} roughness={1} />
      </mesh>

      <Field spec={layout.spec} />
      {ruleDemo ? (
        <RuleDemoView key={ruleDemo.key} demo={ruleDemo.demo} onTick={onRuleTick} />
      ) : (
        liveAction && <LiveAction spec={layout.spec} />
      )}
      <Bowl
        layout={layout}
        highlightBlock={selected && highlightBlock ? selected.block.index : null}
        selectedIndex={selected ? selected.index : null}
        onSeatClick={onSeatClick}
      />
      <Floodlights layout={layout} />
      <Gates layout={layout} crowd={crowd} showCrowd={showCrowd} activeGateId={activeGateId} compact={compact} />
      <Facilities layout={layout} facilities={facilities} visible={visibleFacilities} activeId={activeFacilityId} />
      {showLabels && <StandLabels layout={layout} />}

      {routePoints && (
        <Line points={routePoints} color={routeColor ?? "#f5c542"} lineWidth={4} dashed dashSize={2.5} gapSize={1.2} depthTest={false} renderOrder={10} />
      )}
      <mesh ref={walkerRef} visible={false}>
        <sphereGeometry args={[1.1, 20, 20]} />
        <meshStandardMaterial color="#f5c542" emissive="#f5c542" emissiveIntensity={0.6} />
      </mesh>
      {selected && <SeatPin seat={selected} />}

      <OrbitControls makeDefault enableDamping maxPolarAngle={Math.PI * 0.495} minDistance={2} maxDistance={R * 4} />
      <CameraRig ref={rigRef} />
    </>
  );
});

export default Scene;
