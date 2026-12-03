"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "@/lib/venue3d/types";

export interface CameraRigHandle {
  /** Smoothly move the camera to look at `target` from `position` */
  flyTo(position: Vec3, target: Vec3, options?: { duration?: number; lookAround?: boolean; onDone?: () => void }): void;
  /** Walk the camera along a path, following a marker */
  walk(points: Vec3[], options?: { speed?: number; onProgress?: (point: Vec3) => void; onDone?: () => void }): void;
  stop(): void;
}

type Flight = {
  from: THREE.Vector3;
  fromTarget: THREE.Vector3;
  to: THREE.Vector3;
  toTarget: THREE.Vector3;
  t: number;
  duration: number;
  lookAround: boolean;
  onDone?: () => void;
};

type Walk = {
  points: THREE.Vector3[];
  cumulative: number[];
  distance: number;
  speed: number;
  onProgress?: (point: Vec3) => void;
  onDone?: () => void;
};

/** The parts of drei's OrbitControls the rig touches */
type Controls = {
  target: THREE.Vector3;
  enabled: boolean;
  enableZoom: boolean;
  enablePan: boolean;
  rotateSpeed: number;
  update(): void;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const v = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);

/**
 * Drives the camera for scripted moves (fly-to, guided walk, view-from-seat)
 * and hands control back to OrbitControls when a move ends.
 */
const CameraRig = forwardRef<CameraRigHandle>(function CameraRig(_, ref) {
  const camera = useThree((s) => s.camera);
  const get = useThree((s) => s.get);
  // Read lazily: OrbitControls registers itself after this component mounts
  const ctl = () => get().controls as unknown as Controls | null;
  const flight = useRef<Flight | null>(null);
  const walkState = useRef<Walk | null>(null);
  const walked = useRef(0);

  const setLookAround = (on: boolean) => {
    const controls = ctl();
    if (!controls) return;
    controls.enableZoom = !on;
    controls.enablePan = !on;
    controls.rotateSpeed = on ? -0.35 : 0.6;
  };

  useImperativeHandle(ref, () => ({
    flyTo(position, target, options = {}) {
      const controls = ctl();
      walkState.current = null;
      setLookAround(false);
      if (controls) controls.enabled = false;
      flight.current = {
        from: camera.position.clone(),
        fromTarget: controls ? controls.target.clone() : new THREE.Vector3(),
        to: v(position),
        toTarget: v(target),
        t: 0,
        duration: options.duration ?? 1.6,
        lookAround: !!options.lookAround,
        onDone: options.onDone,
      };
    },
    walk(points, options = {}) {
      const controls = ctl();
      flight.current = null;
      setLookAround(false);
      if (controls) controls.enabled = false;
      const vecs = points.map(v);
      const cumulative = [0];
      for (let i = 1; i < vecs.length; i++) cumulative.push(cumulative[i - 1] + vecs[i].distanceTo(vecs[i - 1]));
      walked.current = 0;
      walkState.current = {
        points: vecs,
        cumulative,
        distance: cumulative[cumulative.length - 1],
        speed: options.speed ?? Math.max(12, cumulative[cumulative.length - 1] / 9),
        onProgress: options.onProgress,
        onDone: options.onDone,
      };
    },
    stop() {
      const controls = ctl();
      flight.current = null;
      walkState.current = null;
      setLookAround(false);
      if (controls) controls.enabled = true;
    },
  }));

  const pointAt = (w: Walk, s: number) => {
    const d = Math.min(Math.max(s, 0), w.distance);
    let i = 1;
    while (i < w.cumulative.length - 1 && w.cumulative[i] < d) i++;
    const seg = w.cumulative[i] - w.cumulative[i - 1] || 1;
    return w.points[i - 1].clone().lerp(w.points[i], (d - w.cumulative[i - 1]) / seg);
  };

  useFrame((_, delta) => {
    const controls = ctl();
    const f = flight.current;
    if (f) {
      f.t = Math.min(1, f.t + delta / f.duration);
      const k = ease(f.t);
      camera.position.lerpVectors(f.from, f.to, k);
      const target = f.fromTarget.clone().lerp(f.toTarget, k);
      if (controls) controls.target.copy(target);
      camera.lookAt(target);
      if (f.t >= 1) {
        flight.current = null;
        if (f.lookAround && controls) {
          // Orbit a point just in front of the eye, which feels like turning your head
          const dir = f.toTarget.clone().sub(f.to).normalize();
          controls.target.copy(f.to.clone().add(dir.multiplyScalar(0.6)));
          setLookAround(true);
        }
        if (controls) {
          controls.enabled = true;
          controls.update();
        }
        f.onDone?.();
      }
      return;
    }

    const w = walkState.current;
    if (w) {
      walked.current += w.speed * delta;
      const here = pointAt(w, walked.current);
      const ahead = pointAt(w, walked.current + 10);
      const dir = ahead.clone().sub(here).setY(0);
      if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
      dir.normalize();
      const desired = here.clone().add(dir.clone().multiplyScalar(-24)).add(new THREE.Vector3(0, 18, 0));
      camera.position.lerp(desired, 1 - Math.exp(-delta * 4));
      if (controls) controls.target.lerp(ahead, 1 - Math.exp(-delta * 6));
      camera.lookAt(controls ? controls.target : ahead);
      w.onProgress?.([here.x, here.y, here.z]);
      if (walked.current >= w.distance) {
        walkState.current = null;
        if (controls) controls.enabled = true;
        w.onDone?.();
      }
    }
  });

  return null;
});

export default CameraRig;
