/**
 * Lightweight match simulations for the 3D venue guide — decoration only.
 *
 * Each sport is a small state machine that moves "agents" (players) and a
 * ball over the regulation playing area. Coordinates match Field.tsx: x is
 * the long axis, z the short axis, y up, origin at the centre of the field.
 * A player's `face` is the rotation about y (0 = facing +z).
 */
import type { VenueSpec } from "@/lib/venue3d/types";

export type Prop = "bat" | "stick" | "racket" | null;
export type Kit = { shirt: string; shorts: string };

export interface Agent {
  x: number;
  z: number;
  face: number;
  /** m/s, drives the running animation */
  speed: number;
  /** 0–1, arm swing for bowling / hitting / tackling */
  swing: number;
  /** Crouch 0–1 (kabaddi stance, goalkeepers) */
  crouch: number;
}

export interface Ball {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  visible: boolean;
}

export interface Sim {
  roster: { kit: Kit; prop: Prop }[];
  agents: Agent[];
  ball: Ball;
  /** Visual scale for players (a little larger on big outdoor fields so they read from the stands) */
  scale: number;
  step(dt: number): void;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const agent = (x: number, z: number, face = 0): Agent => ({ x, z, face, speed: 0, swing: 0, crouch: 0 });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const dist = (ax: number, az: number, bx: number, bz: number) => Math.hypot(bx - ax, bz - az);

/** Move toward a point at up to `max` m/s; turns to face the direction of travel */
function moveTo(a: Agent, tx: number, tz: number, max: number, dt: number) {
  const dx = tx - a.x;
  const dz = tz - a.z;
  const d = Math.hypot(dx, dz);
  const step = Math.min(d, max * dt);
  if (d > 0.05) {
    a.x += (dx / d) * step;
    a.z += (dz / d) * step;
    a.face = turnToward(a.face, Math.atan2(dx, dz), dt * 8);
  }
  const speed = dt > 0 ? step / dt : 0;
  a.speed = lerp(a.speed, speed, Math.min(1, dt * 10));
}

function faceToward(a: Agent, tx: number, tz: number, dt: number) {
  a.face = turnToward(a.face, Math.atan2(tx - a.x, tz - a.z), dt * 6);
}

function turnToward(current: number, target: number, rate: number) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return current + d * Math.min(1, rate);
}

/** Point on a parabolic arc from (a, ay) to (b, by) peaking `peak` above the higher end */
function arc(ax: number, ay: number, az: number, bx: number, by: number, bz: number, peak: number, t: number) {
  const y = lerp(ay, by, t) + peak * 4 * t * (1 - t);
  return { x: lerp(ax, bx, t), y, z: lerp(az, bz, t) };
}

function decay(v: number, dt: number, rate = 6) {
  return v * Math.exp(-dt * rate);
}

// ── Cricket ────────────────────────────────────────────────────────────────

function cricketSim(spec: VenueSpec): Sim {
  const rand = rng(11);
  const batting: Kit = { shirt: "#1f4fa3", shorts: "#183c7a" };
  const fielding: Kit = { shirt: "#f2c230", shorts: "#1f5f3a" };
  const umpire: Kit = { shirt: "#1b1717", shorts: "#2b2b2b" };

  // Pitch runs along z; the striker is at +z facing -z
  const STRIKER = { x: 0.35, z: 9.6 };
  const NON_STRIKER = { x: -1.3, z: -9.6 };
  const RUNUP_START = { x: 0.9, z: -30 };
  const CREASE = { x: 0.7, z: -10.8 };
  const KEEPER = { x: 0, z: 14.5 };
  const reach = Math.min(spec.field.a, spec.field.b) - 12;
  const s = (v: number) => clamp(v, -reach, reach);
  const FIELD = [
    [-2.4, 15.8], // slip
    [-9, 13], // gully
    [-24, 8], // point
    [-26, -9], // cover
    [-10, -32], // mid-off
    [10, -32], // mid-on
    [26, -9], // midwicket
    [25, 11], // square leg
    [14, Math.min(48, reach)], // fine leg
  ].map(([x, z]) => ({ x: s(x), z: s(z) }));

  const roster: Sim["roster"] = [
    { kit: batting, prop: "bat" }, // 0 batsman A
    { kit: batting, prop: "bat" }, // 1 batsman B
    { kit: fielding, prop: null }, // 2 bowler
    { kit: fielding, prop: null }, // 3 keeper
    ...FIELD.map(() => ({ kit: fielding, prop: null as Prop })),
    { kit: umpire, prop: null },
    { kit: umpire, prop: null },
  ];
  const agents: Agent[] = [
    agent(STRIKER.x, STRIKER.z, Math.PI),
    agent(NON_STRIKER.x, NON_STRIKER.z, 0),
    agent(RUNUP_START.x, RUNUP_START.z, 0),
    agent(KEEPER.x, KEEPER.z, Math.PI),
    ...FIELD.map((p) => agent(p.x, p.z, Math.atan2(-p.x, STRIKER.z - p.z))),
    agent(0, -12.8, 0),
    agent(s(31), 9.5, -Math.PI / 2),
  ];
  const ball: Ball = { x: 0, y: 1.5, z: -30, radius: 0.22, color: "#b3121b", visible: true };

  let striker = 0;
  let nonStriker = 1;
  let phase: "runup" | "delivery" | "shot" | "field" | "throw" | "reset" = "runup";
  let t = 0;
  let target = { x: 0, z: 0 };
  let shotTime = 1;
  let chaser = 4;
  let running = false;
  let throwFrom = { x: 0, z: 0 };

  return {
    roster,
    agents,
    ball,
    scale: 1.3,
    step(dt) {
      t += dt;
      const bowler = agents[2];
      const keeper = agents[3];
      agents.forEach((a) => (a.swing = decay(a.swing, dt, 4)));

      // Batsmen stand at their ends unless running
      const strikerEnd = STRIKER;
      const otherEnd = NON_STRIKER;
      if (!running) {
        moveTo(agents[striker], strikerEnd.x, strikerEnd.z, 3, dt);
        moveTo(agents[nonStriker], otherEnd.x, otherEnd.z, 3, dt);
        if (agents[striker].speed < 0.3) faceToward(agents[striker], 0, -20, dt);
        if (agents[nonStriker].speed < 0.3) faceToward(agents[nonStriker], 0, 20, dt);
      }
      // Keeper crouches behind the stumps and faces the bowler
      moveTo(keeper, KEEPER.x, KEEPER.z, 4, dt);
      if (keeper.speed < 0.3) faceToward(keeper, 0, 0, dt);

      if (phase === "runup") {
        // Fielders walk in as the bowler runs in
        const k = Math.min(1, t / 2.4);
        FIELD.forEach((p, i) => {
          const f = agents[4 + i];
          const inX = p.x * (1 - 0.08 * k);
          const inZ = p.z + (STRIKER.z - p.z) * 0.08 * k;
          moveTo(f, inX, inZ, 1.5, dt);
          faceToward(f, STRIKER.x, STRIKER.z, dt);
        });
        moveTo(bowler, CREASE.x, CREASE.z, 9.5, dt);
        Object.assign(ball, { x: bowler.x + 0.35, y: 1.1, z: bowler.z, visible: true });
        if (dist(bowler.x, bowler.z, CREASE.x, CREASE.z) < 0.2) {
          phase = "delivery";
          t = 0;
          bowler.swing = 1;
        }
      } else if (phase === "delivery") {
        moveTo(bowler, CREASE.x - 0.2, CREASE.z + 4, 5, dt); // follow-through
        const D = 0.5; // ~130 km/h
        const k = Math.min(1, t / D);
        const bounce = 0.62;
        if (k < bounce) {
          const p = arc(CREASE.x, 2.3, CREASE.z + 0.5, 0.3, 0, 4, 0.2, k / bounce);
          Object.assign(ball, p);
        } else {
          const p = arc(0.3, 0, 4, STRIKER.x + 0.1, 0.8, STRIKER.z - 0.6, 0.15, (k - bounce) / (1 - bounce));
          Object.assign(ball, p);
        }
        if (k > 0.8) agents[striker].swing = 1;
        if (k >= 1) {
          // Pick a shot
          const angle = (rand() - 0.5) * Math.PI * 1.7 + Math.PI; // mostly in front of square
          const length = 22 + rand() * (reach - 18);
          target = { x: s(STRIKER.x + Math.sin(angle) * length), z: s(STRIKER.z + Math.cos(angle) * length) };
          shotTime = length / 20;
          chaser = 4 + FIELD.reduce((best, p, i) => (dist(p.x, p.z, target.x, target.z) < dist(FIELD[best].x, FIELD[best].z, target.x, target.z) ? i : best), 0);
          running = length > 32;
          phase = "shot";
          t = 0;
        }
      } else if (phase === "shot" || phase === "field") {
        moveTo(bowler, CREASE.x - 0.5, CREASE.z + 3, 2, dt);
        const f = agents[chaser];
        if (phase === "shot") {
          const k = Math.min(1, t / shotTime);
          const e = 1 - (1 - k) * (1 - k); // slows as it rolls
          Object.assign(ball, { x: lerp(STRIKER.x, target.x, e), y: 0.22, z: lerp(STRIKER.z - 0.6, target.z, e) });
          if (k >= 1) phase = "field";
        }
        moveTo(f, ball.x, ball.z, 7, dt);
        if (phase === "field" && dist(f.x, f.z, ball.x, ball.z) < 0.9) {
          phase = "throw";
          t = 0;
          throwFrom = { x: f.x, z: f.z };
          f.swing = 1;
        }
        if (running) {
          moveTo(agents[striker], otherEnd.x + 0.3, otherEnd.z + 0.4, 6.5, dt);
          moveTo(agents[nonStriker], strikerEnd.x - 0.3, strikerEnd.z - 0.4, 6.5, dt);
        }
      } else if (phase === "throw") {
        const D = Math.max(0.6, dist(throwFrom.x, throwFrom.z, KEEPER.x, KEEPER.z) / 28);
        const k = Math.min(1, t / D);
        Object.assign(ball, arc(throwFrom.x, 2, throwFrom.z, KEEPER.x, 1.2, KEEPER.z - 0.5, D * 3, k));
        if (running) {
          moveTo(agents[striker], otherEnd.x, otherEnd.z, 6.5, dt);
          moveTo(agents[nonStriker], strikerEnd.x, strikerEnd.z, 6.5, dt);
        }
        if (k >= 1) {
          if (running) {
            [striker, nonStriker] = [nonStriker, striker];
            running = false;
          }
          phase = "reset";
          t = 0;
        }
      } else if (phase === "reset") {
        Object.assign(ball, { x: keeper.x + 0.3, y: 1.1, z: keeper.z - 0.3 });
        moveTo(bowler, RUNUP_START.x, RUNUP_START.z, 3.2, dt);
        FIELD.forEach((p, i) => moveTo(agents[4 + i], p.x, p.z, 2.5, dt));
        if (t > 1.2) Object.assign(ball, { x: bowler.x + 0.35, y: 1.1, z: bowler.z });
        if (dist(bowler.x, bowler.z, RUNUP_START.x, RUNUP_START.z) < 0.3 && t > 2) {
          faceToward(bowler, 0, 10, 1);
          phase = "runup";
          t = 0;
        }
      }
      // Umpires watch the batsman
      faceToward(agents[agents.length - 2], STRIKER.x, STRIKER.z, dt);
      faceToward(agents[agents.length - 1], 0, 0, dt);
      agents[agents.length - 2].speed = decay(agents[agents.length - 2].speed, dt);
      agents[agents.length - 1].speed = decay(agents[agents.length - 1].speed, dt);
    },
  };
}

// ── Football and hockey ────────────────────────────────────────────────────

interface TeamConfig {
  length: number;
  width: number;
  goalWidth: number;
  kits: [Kit, Kit];
  keeperKits: [Kit, Kit];
  prop: Prop;
  ball: { radius: number; color: string };
  passSpeed: number;
  runSpeed: number;
  scale: number;
}

// 4-4-2; x from own goal (-1) to opponent goal (+1), z across (-1..1)
const FORMATION: [number, number][] = [
  [-0.93, 0],
  [-0.6, -0.62],
  [-0.66, -0.22],
  [-0.66, 0.22],
  [-0.6, 0.62],
  [-0.22, -0.6],
  [-0.28, -0.2],
  [-0.28, 0.2],
  [-0.22, 0.6],
  [0.12, -0.22],
  [0.12, 0.22],
];

function teamSim(c: TeamConfig, seed: number): Sim {
  const rand = rng(seed);
  const halfL = c.length / 2;
  const halfW = c.width / 2;
  const n = FORMATION.length;
  // Team 0 attacks +x, team 1 attacks -x
  const home = (team: number, i: number) => {
    const [fx, fz] = FORMATION[i];
    const dir = team === 0 ? 1 : -1;
    return { x: fx * halfL * 0.95 * dir, z: fz * halfW * 0.85 * dir };
  };
  const roster: Sim["roster"] = [];
  const agents: Agent[] = [];
  for (let team = 0; team < 2; team++) {
    for (let i = 0; i < n; i++) {
      roster.push({ kit: i === 0 ? c.keeperKits[team] : c.kits[team], prop: c.prop });
      const h = home(team, i);
      agents.push(agent(h.x, h.z, team === 0 ? Math.PI / 2 : -Math.PI / 2));
    }
  }
  const ball: Ball = { x: 0, y: c.ball.radius, z: 0, radius: c.ball.radius, color: c.ball.color, visible: true };
  const idx = (team: number, i: number) => team * n + i;
  const teamOf = (a: number) => (a < n ? 0 : 1);

  let carrier = idx(0, 10);
  let state: "dribble" | "pass" | "shot" | "kickoff" = "kickoff";
  let t = 0;
  let hold = 1.5;
  let from = { x: 0, z: 0 };
  let to = { x: 0, z: 0 };
  let receiver = carrier;
  let flight = 1;
  let goalScored = false;

  const kickoff = (team: number) => {
    state = "kickoff";
    t = 0;
    carrier = idx(team, 10);
    goalScored = false;
  };

  return {
    roster,
    agents,
    ball,
    scale: c.scale,
    step(dt) {
      t += dt;
      agents.forEach((a) => (a.swing = decay(a.swing, dt, 5)));
      const team = teamOf(carrier);
      const dir = team === 0 ? 1 : -1;
      const shiftX = clamp(ball.x * 0.35, -halfL * 0.3, halfL * 0.3);

      // Everyone not involved holds formation, shifted toward the ball
      agents.forEach((a, k) => {
        const tm = teamOf(k);
        const i = k % n;
        if (k === carrier || (state === "pass" && k === receiver)) return;
        if (i === 0) {
          // Keepers guard the goal mouth
          const gx = (tm === 0 ? -1 : 1) * (halfL - 1.5);
          moveTo(a, gx, clamp(ball.z * 0.25, -c.goalWidth / 2, c.goalWidth / 2), 4, dt);
          faceToward(a, ball.x, ball.z, dt);
          a.crouch = 0.4;
          return;
        }
        const h = home(tm, i);
        const wander = Math.sin(t * 0.4 + k) * 1.5;
        moveTo(a, clamp(h.x + shiftX, -halfL + 3, halfL - 3), clamp(h.z + ball.z * 0.2 + wander, -halfW + 2, halfW - 2), c.runSpeed * 0.6, dt);
        if (a.speed < 1) faceToward(a, ball.x, ball.z, dt);
      });

      // The nearest opponent presses the ball
      if (state === "dribble") {
        let presser = -1;
        let best = Infinity;
        for (let i = 1; i < n; i++) {
          const k = idx(1 - team, i);
          const d = dist(agents[k].x, agents[k].z, ball.x, ball.z);
          if (d < best) {
            best = d;
            presser = k;
          }
        }
        if (presser >= 0) moveTo(agents[presser], ball.x - dir * 1.8, ball.z, c.runSpeed * 0.85, dt);
      }

      if (state === "kickoff") {
        const a = agents[carrier];
        moveTo(a, -dir * 0.6, 0, 4, dt);
        Object.assign(ball, { x: 0, y: c.ball.radius, z: 0 });
        if (t > 2.5) {
          state = "dribble";
          t = 0;
          hold = 0.4;
        }
        return;
      }

      if (state === "dribble") {
        const a = agents[carrier];
        const goalX = dir * halfL;
        moveTo(a, clamp(a.x + dir * 6, -halfL + 2, halfL - 2), clamp(a.z * 0.9, -halfW + 3, halfW - 3), c.runSpeed * 0.75, dt);
        Object.assign(ball, { x: a.x + Math.sin(a.face) * 0.7, y: c.ball.radius, z: a.z + Math.cos(a.face) * 0.7 });
        if (t < hold) return;
        t = 0;
        from = { x: ball.x, z: ball.z };
        if (Math.abs(goalX - a.x) < 26 && Math.abs(a.z) < halfW * 0.6) {
          // Shoot
          state = "shot";
          to = { x: goalX, z: (rand() - 0.5) * c.goalWidth * 0.9 };
          flight = dist(from.x, from.z, to.x, to.z) / (c.passSpeed * 1.4);
          goalScored = rand() < 0.3;
          a.swing = 1;
          return;
        }
        // Pass, preferring teammates further forward
        const mates = Array.from({ length: n - 1 }, (_, i) => idx(team, i + 1)).filter((k) => k !== carrier);
        mates.sort((p, q) => (agents[q].x - agents[p].x) * dir + (rand() - 0.5) * 20);
        receiver = mates[Math.floor(rand() * Math.min(4, mates.length))];
        to = { x: agents[receiver].x + dir * 3, z: agents[receiver].z };
        // Some passes are cut out by the nearest opponent to the ball's path
        if (rand() < 0.18) {
          const mid = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 };
          let best = Infinity;
          for (let i = 1; i < n; i++) {
            const k = idx(1 - team, i);
            const d = dist(agents[k].x, agents[k].z, mid.x, mid.z);
            if (d < best) {
              best = d;
              receiver = k;
            }
          }
          to = { x: lerp(mid.x, agents[receiver].x, 0.5), z: lerp(mid.z, agents[receiver].z, 0.5) };
        }
        flight = Math.max(0.4, dist(from.x, from.z, to.x, to.z) / c.passSpeed);
        state = "pass";
        a.swing = 1;
        return;
      }

      if (state === "pass") {
        const k = Math.min(1, t / flight);
        Object.assign(ball, { x: lerp(from.x, to.x, k), y: c.ball.radius, z: lerp(from.z, to.z, k) });
        moveTo(agents[receiver], to.x, to.z, c.runSpeed, dt);
        moveTo(agents[carrier], agents[carrier].x + dir * 2, agents[carrier].z, 3, dt);
        if (k >= 1) {
          carrier = receiver;
          state = "dribble";
          t = 0;
          hold = 0.8 + rand() * 1.6;
        }
        return;
      }

      if (state === "shot") {
        const k = Math.min(1, t / flight);
        const keeper = agents[idx(1 - team, 0)];
        moveTo(keeper, keeper.x, to.z * (goalScored ? 0.3 : 1), 7, dt);
        Object.assign(ball, arc(from.x, c.ball.radius, from.z, to.x, goalScored ? 1.2 : 1, to.z, goalScored ? 0.8 : 0.5, k));
        if (k >= 1) {
          if (goalScored) {
            Object.assign(ball, { x: to.x + dir * 1, y: c.ball.radius });
            kickoff(1 - team);
          } else {
            keeper.swing = 1;
            carrier = idx(1 - team, 0);
            state = "dribble";
            t = 0;
            hold = 1.2;
          }
        }
      }
    },
  };
}

// ── Kabaddi ────────────────────────────────────────────────────────────────

function kabaddiSim(): Sim {
  const kits: [Kit, Kit] = [
    { shirt: "#1f4fa3", shorts: "#152d5c" },
    { shirt: "#c0262d", shorts: "#6e1418" },
  ];
  const roster: Sim["roster"] = [];
  const agents: Agent[] = [];
  const Z = [-3.4, -2.3, -1.15, 0, 1.15, 2.3, 3.4];
  // Defensive arc in a half: corners nearer the midline, the centre deeper
  const arcX = (z: number) => 4.3 + 1.3 * (1 - Math.abs(z) / 3.4);
  for (let team = 0; team < 2; team++) {
    const side = team === 0 ? -1 : 1;
    Z.forEach((z) => {
      roster.push({ kit: kits[team], prop: null });
      agents.push(agent(side * arcX(z), z, side > 0 ? -Math.PI / 2 : Math.PI / 2));
    });
  }
  const ball: Ball = { x: 0, y: -5, z: 0, radius: 0.01, color: "#000", visible: false };

  let raid = 0;
  let t = 0;
  let raiderIdx = 3;

  return {
    roster,
    agents,
    ball,
    scale: 1,
    step(dt) {
      t += dt;
      const attacking = raid % 2; // team raiding this time
      const s = attacking === 0 ? 1 : -1; // side the raider attacks (+1 = +x half)
      const raider = agents[attacking * 7 + raiderIdx];
      const defenders = agents.slice((1 - attacking) * 7, (1 - attacking) * 7 + 7);
      const waiting = agents.slice(attacking * 7, attacking * 7 + 7).filter((a) => a !== raider);
      const tackle = raid % 3 === 2;
      agents.forEach((a) => (a.swing = decay(a.swing, dt, 3)));

      // Raiding team waits in its own half
      waiting.forEach((a, i) => {
        moveTo(a, -s * 3.2, -3 + i * 1.2, 2, dt);
        faceToward(a, raider.x, raider.z, dt);
        a.crouch = 0.2;
      });

      // Defenders hold the arc and shadow the raider
      const home = (i: number) => ({ x: s * arcX(Z[i]), z: Z[i] });
      const nearest = defenders
        .map((d, i) => ({ i, d: dist(d.x, d.z, raider.x, raider.z) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map((e) => e.i);

      if (t < 0.8) {
        moveTo(raider, -s * 0.6, 0, 3, dt);
        raider.crouch = 0.3;
      } else if (t < 4.6) {
        // Advance past the baulk line, weaving side to side
        const k = (t - 0.8) / 3.8;
        moveTo(raider, s * lerp(0.2, 4.4, Math.min(1, k * 1.3)), Math.sin(t * 2.2) * 2.4, 2.6, dt);
        faceToward(raider, s * 6, 0, dt);
        raider.crouch = 0.35;
      } else if (t < 5.2) {
        const target = defenders[nearest[0]];
        moveTo(raider, target.x - s * 0.6, target.z, 5, dt);
        if (t > 4.95) raider.swing = 1; // the touch
      } else if (t < 7.6) {
        if (tackle && t > 6.3) {
          raider.speed = decay(raider.speed, dt, 8);
          raider.crouch = 0.6;
        } else {
          moveTo(raider, -s * 0.8, raider.z * 0.8, 5.5, dt);
          raider.crouch = 0.15;
        }
      } else {
        moveTo(raider, -s * 3.2, Z[raiderIdx] * 0.9, 3, dt);
        raider.crouch = 0;
      }

      defenders.forEach((d, i) => {
        const h = home(i);
        const chasing = t > 5.1 && t < 7.6 && nearest.slice(0, tackle ? 3 : 2).includes(i);
        if (chasing) {
          moveTo(d, raider.x + s * 0.5, raider.z + (i - 3) * 0.25, tackle ? 6.2 : 5, dt);
          if (tackle && t > 6.2) d.swing = 1;
        } else if (t > 7.6) {
          moveTo(d, h.x, h.z, 2.5, dt);
        } else {
          moveTo(d, h.x - s * 0.4 * Math.min(1, t / 3), h.z + raider.z * 0.25, 2, dt);
        }
        if (d.speed < 0.5) faceToward(d, raider.x, raider.z, dt);
        d.crouch = 0.45;
      });

      if (t > 9.5) {
        t = 0;
        raid++;
        raiderIdx = (raiderIdx + 2) % 7;
      }
    },
  };
}

// ── Badminton and tennis ───────────────────────────────────────────────────

interface RallyConfig {
  halfLength: number;
  halfWidth: number;
  kits: [Kit, Kit];
  ball: { radius: number; color: string };
  hitHeight: number;
  bounce: boolean;
  minFlight: number;
  scale: number;
}

function rallySim(c: RallyConfig, seed: number): Sim {
  const rand = rng(seed);
  const roster: Sim["roster"] = c.kits.map((kit) => ({ kit, prop: "racket" as Prop }));
  const base = (p: number) => ({ x: (p === 0 ? -1 : 1) * c.halfLength * 0.75, z: 0 });
  const agents = [agent(base(0).x, 0, Math.PI / 2), agent(base(1).x, 0, -Math.PI / 2)];
  const ball: Ball = { x: base(0).x, y: c.hitHeight, z: 0, radius: c.ball.radius, color: c.ball.color, visible: true };

  let hitter = 0;
  let t = 0;
  let flight = 1;
  let peak = 3;
  let shots = 0;
  let rallyLength = 5;
  let state: "serve" | "flight" | "dead" = "serve";
  let from = { x: 0, y: 0, z: 0 };
  let to = { x: 0, z: 0 };
  let bounceAt = { x: 0, z: 0 };

  const hit = () => {
    const p = agents[hitter];
    const other = 1 - hitter;
    const side = other === 0 ? -1 : 1;
    from = { x: p.x + Math.sin(p.face) * 0.5, y: c.hitHeight + 0.3, z: p.z };
    const final = shots >= rallyLength;
    to = {
      x: side * lerp(c.halfLength * 0.35, c.halfLength * (final ? 0.7 : 0.95), rand()),
      z: (rand() - 0.5) * 2 * c.halfWidth * 0.8,
    };
    const smash = !c.bounce && rand() < 0.2;
    flight = Math.max(smash ? 0.45 : c.minFlight, dist(from.x, from.z, to.x, to.z) / (smash ? 30 : c.bounce ? 20 : 11));
    peak = smash ? 0.3 : c.bounce ? 1.6 : 2.5 + rand() * 3.5;
    bounceAt = { x: lerp(from.x, to.x, 0.72), z: lerp(from.z, to.z, 0.72) };
    agents[hitter].swing = 1;
    shots++;
    state = final ? "dead" : "flight";
    t = 0;
    hitter = other;
  };

  return {
    roster,
    agents,
    ball,
    scale: c.scale,
    step(dt) {
      t += dt;
      agents.forEach((a) => (a.swing = decay(a.swing, dt, 5)));
      const receiver = agents[hitter];
      const server = agents[1 - hitter];

      if (state === "serve") {
        agents.forEach((a, i) => moveTo(a, base(i).x, (i === 0 ? 1 : -1) * c.halfWidth * 0.3, 3, dt));
        Object.assign(ball, { x: receiver.x + Math.sin(receiver.face) * 0.6, y: c.hitHeight, z: receiver.z });
        if (t > 1.6) {
          shots = 0;
          rallyLength = 3 + Math.floor(rand() * 7);
          hit();
        }
      } else {
        const k = Math.min(1, t / flight);
        if (c.bounce && state === "flight") {
          const kb = 0.72;
          if (k < kb) Object.assign(ball, arc(from.x, from.y, from.z, bounceAt.x, 0, bounceAt.z, peak, k / kb));
          else Object.assign(ball, arc(bounceAt.x, 0, bounceAt.z, to.x, c.hitHeight, to.z, peak * 0.7, (k - kb) / (1 - kb)));
        } else {
          Object.assign(ball, arc(from.x, from.y, from.z, to.x, state === "dead" ? 0 : c.hitHeight, to.z, peak, k));
        }
        if (state === "flight") {
          // Receiver gets to the ball just in time
          moveTo(receiver, to.x - Math.sin(receiver.face) * 0.5, to.z, 7, dt);
          if (k >= 1) hit();
        } else {
          // Point over: the ball lands and players walk back
          moveTo(receiver, lerp(receiver.x, to.x, 0.3), receiver.z, 3, dt);
          if (k >= 1 && t > flight + 1.8) {
            state = "serve";
            t = 0;
          }
        }
        moveTo(server, base(agents.indexOf(server)).x, server.z * 0.6, 3.5, dt);
      }
      agents.forEach((a, i) => {
        if (a.speed < 0.8) faceToward(a, (i === 0 ? 1 : -1) * c.halfLength, a.z * 0.5, dt);
      });
    },
  };
}

// ── Factory ────────────────────────────────────────────────────────────────

export function createSim(spec: VenueSpec): Sim {
  switch (spec.sport) {
    case "cricket":
      return cricketSim(spec);
    case "football":
      return teamSim(
        {
          length: 105,
          width: 68,
          goalWidth: 7.32,
          kits: [
            { shirt: "#c0262d", shorts: "#f4f1e6" },
            { shirt: "#1f4fa3", shorts: "#14295a" },
          ],
          keeperKits: [
            { shirt: "#2f9e5b", shorts: "#1b1717" },
            { shirt: "#f5c542", shorts: "#1b1717" },
          ],
          prop: null,
          ball: { radius: 0.32, color: "#f7f5ef" },
          passSpeed: 17,
          runSpeed: 7,
          scale: 1.3,
        },
        7
      );
    case "hockey":
      return teamSim(
        {
          length: 91.4,
          width: 55,
          goalWidth: 3.66,
          kits: [
            { shirt: "#f08a24", shorts: "#ffffff" },
            { shirt: "#1b1717", shorts: "#c0262d" },
          ],
          keeperKits: [
            { shirt: "#2f9e5b", shorts: "#1b1717" },
            { shirt: "#f5c542", shorts: "#1b1717" },
          ],
          prop: "stick",
          ball: { radius: 0.2, color: "#f7f5ef" },
          passSpeed: 20,
          runSpeed: 7.5,
          scale: 1.25,
        },
        13
      );
    case "kabaddi":
      return kabaddiSim();
    case "badminton":
      return rallySim(
        {
          halfLength: 6.7,
          halfWidth: 2.6,
          kits: [
            { shirt: "#1f4fa3", shorts: "#1b1717" },
            { shirt: "#c0262d", shorts: "#1b1717" },
          ],
          ball: { radius: 0.09, color: "#ffffff" },
          hitHeight: 2,
          bounce: false,
          minFlight: 0.8,
          scale: 1,
        },
        5
      );
    case "tennis":
      return rallySim(
        {
          halfLength: 11.9,
          halfWidth: 4.1,
          kits: [
            { shirt: "#f4f1e6", shorts: "#1f4fa3" },
            { shirt: "#c2553f", shorts: "#1b1717" },
          ],
          ball: { radius: 0.12, color: "#d7f03a" },
          hitHeight: 1,
          bounce: true,
          minFlight: 0.9,
          scale: 1.05,
        },
        3
      );
  }
}
