/**
 * Scripted rule demonstrations, played on the field when a rule is picked in
 * the Rulebook. Each demo is a short timeline: actor paths, a ball path,
 * highlighted zones/lines/cards and captions. Keyed by the rule titles in
 * SPORT_GUIDES (src/lib/sports-data.ts). Coordinates match Field.tsx.
 */
import type { Vec3, VenueSpec } from "@/lib/venue3d/types";
import type { Kit, Prop } from "../players/sims";

/** [time, x, z] */
export type Key = [number, number, number];
/** [time, x, y, z] */
export type BallKey = [number, number, number, number];

export interface DemoActor {
  kit: Kit;
  prop: Prop;
  path: Key[];
  /** Times at which the actor swings (bowl, hit, tackle, show a card) */
  swings?: number[];
  /** [from, to, amount] crouch windows (falls, stances) */
  crouch?: [number, number, number][];
  /** Point to face when standing still (defaults to the ball) */
  look?: [number, number];
}

type Window = { from?: number; to?: number };
export type Highlight = Window &
  (
    | {
        kind: "zone";
        x: number;
        z: number;
        w: number;
        d: number;
        color: string;
        label?: string;
      }
    | {
        kind: "line";
        x1: number;
        z1: number;
        x2: number;
        z2: number;
        color: string;
        label?: string;
        width?: number;
      }
    | {
        kind: "ring";
        x?: number;
        z?: number;
        actor?: number;
        r: number;
        color: string;
        label?: string;
        /** Partial arc in radians (e.g. the hockey shooting circle) */
        start?: number;
        length?: number;
      }
    | { kind: "ellipse"; rx: number; rz: number; color: string; label?: string }
    | { kind: "card"; actor: number; color: string }
    | {
        kind: "text";
        x: number;
        z: number;
        y?: number;
        text: string;
        color?: string;
      }
    | { kind: "bubble"; actor: number; text: string }
  );

export interface RuleDemo {
  duration: number;
  camera: { position: Vec3; target: Vec3 };
  actors: DemoActor[];
  ball?: { keys: BallKey[]; color: string; radius: number };
  highlights: Highlight[];
  captions: { at: number; text: string }[];
  /** Player scale (bigger on large outdoor fields) */
  scale: number;
}

// ── Helpers ────────────────────────────────────────────────────────────────

const hold = (x: number, z: number, t0 = 0): Key[] => [[t0, x, z]];

/** Parabolic flight between two points, sampled as keys */
function arc(
  t0: number,
  t1: number,
  a: [number, number, number],
  b: [number, number, number],
  peak: number,
  n = 8,
): BallKey[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [
      t0 + (t1 - t0) * k,
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k + peak * 4 * k * (1 - k),
      a[2] + (b[2] - a[2]) * k,
    ];
  });
}

/** Ball held at a point (or carried) between two times */
const at = (t: number, x: number, y: number, z: number): BallKey => [
  t,
  x,
  y,
  z,
];

const RED: Kit = { shirt: "#c0262d", shorts: "#f4f1e6" };
const BLUE: Kit = { shirt: "#1f4fa3", shorts: "#14295a" };
const YELLOW: Kit = { shirt: "#f2c230", shorts: "#1f5f3a" };
const GREEN_GK: Kit = { shirt: "#2f9e5b", shorts: "#1b1717" };
const OFFICIAL: Kit = { shirt: "#1b1717", shorts: "#2b2b2b" };
const ORANGE: Kit = { shirt: "#f08a24", shorts: "#ffffff" };

const HL = { yes: "#2f9e5b", no: "#c0262d", info: "#f5c542", alt: "#2a8fbd" };

// ── Cricket ────────────────────────────────────────────────────────────────

function cricket(spec: VenueSpec): Record<string, RuleDemo> {
  const S = { x: 0.35, z: 9.6 };
  const NS = { x: -1.3, z: -9.6 };
  const cam = { position: [32, 21, 14] as Vec3, target: [-3, 0, -1] as Vec3 };
  const rx = spec.field.a - 5;
  const rz = spec.field.b - 5;
  const base = (bowler: Key[]): DemoActor[] => [
    { kit: BLUE, prop: "bat", path: hold(S.x, S.z), look: [0, -20] },
    { kit: BLUE, prop: "bat", path: hold(NS.x, NS.z), look: [0, 20] },
    { kit: YELLOW, prop: null, path: bowler },
    {
      kit: YELLOW,
      prop: null,
      path: hold(0, 14.5),
      look: [0, 0],
      crouch: [[0, 99, 0.5]],
    },
    { kit: OFFICIAL, prop: null, path: hold(0.2, -12.8), look: [0, 10] },
  ];
  // A delivery released at time r: bowler hand → bounce → batter
  const delivery = (r: number): BallKey[] => [
    at(r, 0.6, 2.3, -10.5),
    at(r + 0.3, 0.3, 0.05, 3),
    at(r + 0.5, 0.3, 0.8, 9.2),
  ];

  return {
    "The Pitch": {
      duration: 10,
      scale: 1.3,
      camera: cam,
      actors: base([
        [0, 0.9, -22],
        [4, 0.9, -22],
        [5.8, 0.7, -10.8],
        [6.6, 0.5, -7],
      ]),
      ball: {
        color: "#b3121b",
        radius: 0.22,
        keys: [
          at(0, 1.2, 1.1, -22),
          at(4, 1.2, 1.1, -22),
          at(5.8, 1, 1.4, -10.8),
          ...delivery(5.9),
          at(6.7, 0, 1, 14.2),
        ],
      },
      highlights: [
        {
          kind: "zone",
          x: 0,
          z: 0,
          w: 3.05,
          d: 20.12,
          color: HL.info,
          label: "22 yards (20.12 m)",
        },
        {
          kind: "line",
          x1: -1.83,
          z1: 8.84,
          x2: 1.83,
          z2: 8.84,
          color: HL.alt,
          from: 2.5,
          width: 0.12,
        },
        {
          kind: "line",
          x1: -1.83,
          z1: -8.84,
          x2: 1.83,
          z2: -8.84,
          color: HL.alt,
          from: 2.5,
          width: 0.12,
          label: "Popping crease",
        },
        {
          kind: "ring",
          x: 0,
          z: 10.06,
          r: 0.5,
          color: HL.no,
          from: 4.5,
          label: "Stumps",
        },
        { kind: "ring", x: 0, z: -10.06, r: 0.5, color: HL.no, from: 4.5 },
      ],
      captions: [
        {
          at: 0,
          text: "The pitch is the 22-yard (20.12 m) strip in the middle of the ground. All the main action happens here.",
        },
        {
          at: 2.5,
          text: "The popping crease marks the batter's safe ground. The bowler's front foot must land behind it.",
        },
        {
          at: 4.5,
          text: "Stumps stand at each end: the bowler aims at them, the batter defends them.",
        },
        {
          at: 6,
          text: "Grass, cracks and moisture change how the ball bounces and spins, so every pitch plays differently.",
        },
      ],
    },

    "The Over": (() => {
      const bowler: Key[] = [];
      const ball: BallKey[] = [];
      const captions: RuleDemo["captions"] = [
        {
          at: 0,
          text: "An over is six legal balls bowled by one bowler from one end.",
        },
      ];
      for (let i = 0; i < 6; i++) {
        const t = 0.8 + i * 2.2;
        bowler.push(
          [t, 0.9, -16],
          [t + 0.9, 0.7, -10.8],
          [t + 1.2, 0.6, -8.8],
          [t + 2.15, 0.9, -16],
        );
        ball.push(
          at(t, 1.2, 1.1, -16),
          at(t + 0.9, 1, 1.5, -10.8),
          ...delivery(t + 0.95),
          at(t + 1.6, 0, 1, 14.2),
          ...arc(t + 1.65, t + 2.15, [0, 1, 14.2], [1.2, 1.1, -16], 3, 4),
        );
        captions.push({ at: t + 1, text: `Ball ${i + 1} of 6` });
      }
      captions.push({
        at: 14.1,
        text: "Over! The next over is bowled from the other end by a different bowler. Wides and no-balls don't count toward the six.",
      });
      const actors = base(bowler);
      actors.push({
        kit: YELLOW,
        prop: null,
        path: [
          [0, 26, 30],
          [13.8, 26, 30],
          [15.6, 0.9, 18],
        ],
        look: [0, 0],
      });
      return {
        duration: 17,
        scale: 1.3,
        camera: cam,
        actors,
        ball: { color: "#b3121b", radius: 0.22, keys: ball },
        highlights: [
          { kind: "zone", x: 0, z: 0, w: 3.05, d: 20.12, color: HL.info },
        ],
        captions,
      };
    })(),

    Wickets: (() => {
      const fielder: Key[] = [
        [0, -22, -6],
        [7.3, -22, -6],
        [9.3, -19, -9],
      ];
      const actors = base([
        [0, 0.9, -18],
        [1.2, 0.7, -10.8],
        [1.6, 0.5, -8],
        [4, 0.9, -18],
        [6.2, 0.7, -10.8],
        [6.8, 0.5, -8],
      ]);
      actors.push({ kit: YELLOW, prop: null, path: fielder, look: [0, 9] });
      return {
        duration: 12,
        scale: 1.3,
        camera: cam,
        actors: actors.map((a, i) =>
          i === 0 ? { ...a, swings: [2.5, 7.1] } : a,
        ),
        ball: {
          color: "#b3121b",
          radius: 0.22,
          keys: [
            at(0, 1.2, 1.1, -18),
            at(1.2, 1, 1.5, -10.8),
            at(1.25, 0.6, 2.3, -10.5),
            at(1.55, 0.2, 0.05, 3),
            at(1.85, 0.05, 0.5, 10.06),
            at(2.3, 0.4, 0.2, 12),
            at(4, 1.2, 1.1, -18),
            at(6.2, 1, 1.5, -10.8),
            ...delivery(6.25),
            ...arc(7.1, 9.3, [0.3, 1, 9], [-19, 1.8, -9], 18, 12),
          ],
        },
        highlights: [
          {
            kind: "ring",
            x: 0,
            z: 10.06,
            r: 0.7,
            color: HL.no,
            from: 1.85,
            to: 4.5,
            label: "Bowled!",
          },
          {
            kind: "ring",
            actor: 5,
            r: 1.2,
            color: HL.no,
            from: 9.3,
            label: "Caught!",
          },
        ],
        captions: [
          {
            at: 0,
            text: "A batter can be out in ten ways. The most common are bowled, caught, LBW and run out.",
          },
          {
            at: 1.85,
            text: "Bowled: the ball hits the stumps and knocks a bail off.",
          },
          { at: 4.5, text: "Next ball: the batter goes for a big shot…" },
          {
            at: 9.3,
            text: "Caught: a fielder catches the ball before it touches the ground.",
          },
          {
            at: 10.5,
            text: "Also: LBW (the ball would have hit the stumps but hits the pad) and run out (stumps broken while a batter is out of the crease).",
          },
        ],
      };
    })(),

    "Scoring Runs": (() => {
      const four = {
        x: rx * Math.cos((200 * Math.PI) / 180),
        z: rz * Math.sin((200 * Math.PI) / 180),
      };
      const six = {
        x: rx * 1.1 * Math.cos((75 * Math.PI) / 180),
        z: rz * 1.1 * Math.sin((75 * Math.PI) / 180),
      };
      const actors = base([
        [0, 0.9, -15],
        [1, 0.7, -10.8],
        [1.4, 0.5, -8],
        [4.5, 0.9, -15],
        [5.5, 0.7, -10.8],
        [5.9, 0.5, -8],
        [9.5, 0.9, -15],
        [10.5, 0.7, -10.8],
        [10.9, 0.5, -8],
      ]);
      // Batters run one, swapping ends
      actors[0] = {
        ...actors[0],
        path: [
          [0, S.x, S.z],
          [1.7, S.x, S.z],
          [4, NS.x + 0.3, NS.z + 0.4],
        ],
        swings: [1.6],
      };
      actors[1] = {
        ...actors[1],
        path: [
          [0, NS.x, NS.z],
          [1.7, NS.x, NS.z],
          [4, S.x - 0.3, S.z - 0.4],
        ],
        swings: [6.1, 11.1],
      };
      return {
        duration: 15,
        scale: 1.3,
        camera: { position: [rx * 0.55, 30, rz * 0.9], target: [0, 0, 0] },
        actors,
        ball: {
          color: "#b3121b",
          radius: 0.22,
          keys: [
            at(0, 1.2, 1.1, -15),
            at(1, 1, 1.5, -10.8),
            ...delivery(1.05),
            at(3.5, -12, 0.22, 2),
            at(4.5, 1.2, 1.1, -15),
            at(5.5, 1, 1.5, -10.8),
            ...delivery(5.55),
            at(8.8, four.x, 0.22, four.z),
            at(9.2, four.x * 1.03, 0.22, four.z * 1.03),
            at(9.5, 1.2, 1.1, -15),
            at(10.5, 1, 1.5, -10.8),
            ...delivery(10.55),
            ...arc(11.1, 13.6, [0.3, 1, 9], [six.x, 0.3, six.z], 28, 12),
          ],
        },
        highlights: [
          {
            kind: "zone",
            x: 0,
            z: 0,
            w: 3.05,
            d: 20.12,
            color: HL.info,
            to: 4.5,
          },
          { kind: "text", x: 0, z: 0, y: 4, text: "1 run", from: 4, to: 5.5 },
          {
            kind: "ellipse",
            rx,
            rz,
            color: HL.info,
            from: 5,
            label: "Boundary rope",
          },
          {
            kind: "text",
            x: four.x,
            z: four.z,
            y: 5,
            text: "FOUR",
            color: HL.yes,
            from: 8.8,
          },
          {
            kind: "text",
            x: six.x,
            z: six.z,
            y: 8,
            text: "SIX",
            color: HL.yes,
            from: 13.4,
          },
        ],
        captions: [
          {
            at: 0,
            text: "Batters score runs by hitting the ball and running between the wickets.",
          },
          {
            at: 2,
            text: "They cross and each reaches the other crease: that's one run.",
          },
          {
            at: 5.5,
            text: "If the ball reaches the boundary rope along the ground, it's four runs. No running needed.",
          },
          {
            at: 10.5,
            text: "If it clears the rope without bouncing, it's six runs, the maximum.",
          },
        ],
      };
    })(),
  };
}

// ── Football ───────────────────────────────────────────────────────────────

function football(): Record<string, RuleDemo> {
  const cam = { position: [28, 16, 28] as Vec3, target: [44, 0, 0] as Vec3 };
  const R = 0.32;
  const ball = (keys: BallKey[]) => ({ color: "#f7f5ef", radius: R, keys });
  const gk = (path: Key[] = hold(51.5, 0)): DemoActor => ({
    kit: GREEN_GK,
    prop: null,
    path,
    crouch: [[0, 99, 0.3]],
  });
  const goalLine: Highlight = {
    kind: "line",
    x1: 52.5,
    z1: -3.66,
    x2: 52.5,
    z2: 3.66,
    color: HL.info,
    width: 0.2,
    label: "Goal line",
  };

  return {
    "The Goal": {
      duration: 10,
      scale: 1.3,
      camera: cam,
      actors: [
        {
          kit: RED,
          prop: null,
          path: [
            [0, 30, 8],
            [2.6, 40, 4],
            [3.5, 41, 3.5],
            [4.5, 44, 2.5],
            [6.5, 49.5, 2.2],
          ],
          swings: [2.7],
        },
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, 38, -4],
            [3, 42, -1],
          ],
        },
        gk([
          [0, 51.5, 0],
          [3, 51.5, 0],
          [3.4, 51.8, -1.4],
        ]),
      ],
      ball: ball([
        at(0, 30.7, R, 8),
        at(2.6, 40.7, R, 4),
        ...arc(2.7, 3.3, [41, R, 4], [53.4, 1, -1.8], 0.6, 4),
        at(4.5, 44.5, R, 2.3),
        at(6, 52.35, R, 2.2),
        at(7.6, 52.35, R, 2.2),
        at(8, 52.95, R, 2.2),
      ]),
      highlights: [
        goalLine,
        {
          kind: "zone",
          x: 53.5,
          z: 0,
          w: 2,
          d: 7.32,
          color: HL.yes,
          from: 3.3,
          to: 4.4,
          label: "GOAL",
        },
        {
          kind: "ring",
          x: 52.35,
          z: 2.2,
          r: 0.8,
          color: HL.no,
          from: 6,
          to: 7.6,
          label: "On the line: no goal",
        },
        {
          kind: "ring",
          x: 52.95,
          z: 2.2,
          r: 0.8,
          color: HL.yes,
          from: 7.9,
          label: "Over the line: goal",
        },
      ],
      captions: [
        {
          at: 0,
          text: "A goal is scored when the whole ball crosses the whole goal line, between the posts and under the crossbar.",
        },
        { at: 3.3, text: "Goal!" },
        {
          at: 4.5,
          text: "If any part of the ball is still on or above the line, it is not a goal…",
        },
        { at: 7.9, text: "…only once the whole ball is over the line." },
      ],
    },

    "Offside Rule": {
      duration: 12,
      scale: 1.3,
      camera: { position: [30, 40, 56], target: [32, 0, 0] },
      actors: [
        { kit: RED, prop: null, path: hold(20, -10), swings: [2.5, 8.5] },
        {
          kit: RED,
          prop: null,
          path: [
            [0, 37, 6],
            [2.5, 38, 6],
            [3.5, 41, 6],
            [5.5, 41, 6],
            [6, 31.5, 6],
            [8.5, 32.5, 6],
            [9.6, 40, 6],
          ],
        },
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, 34, 3],
            [5.5, 34, 3],
            [6, 34, 3],
          ],
          look: [20, -10],
        },
        { kit: BLUE, prop: null, path: hold(33, -7), look: [20, -10] },
        gk(),
        {
          kit: OFFICIAL,
          prop: null,
          path: [
            [0, 34, 35],
            [6, 34, 35],
          ],
          swings: [3.3, 3.8, 4.3],
          look: [34, 0],
        },
      ],
      ball: ball([
        at(0, 20.6, R, -10),
        at(2.5, 20.6, R, -10),
        at(3.5, 41, R, 6),
        at(5.4, 41, R, 6),
        at(5.6, 20.6, R, -10),
        at(8.5, 20.6, R, -10),
        at(9.6, 40.3, R, 6),
      ]),
      highlights: [
        {
          kind: "line",
          x1: 34,
          z1: -34,
          x2: 34,
          z2: 34,
          color: HL.no,
          width: 0.25,
          label: "Second-last defender",
          from: 0.8,
        },
        {
          kind: "zone",
          x: 43.25,
          z: 0,
          w: 18.5,
          d: 68,
          color: HL.no,
          from: 1.5,
          to: 5.5,
          label: "Offside area",
        },
        { kind: "card", actor: 5, color: "#f5c542", from: 3.3, to: 5.4 },
        {
          kind: "zone",
          x: 43.25,
          z: 0,
          w: 18.5,
          d: 68,
          color: HL.yes,
          from: 8.5,
          label: "Onside: play on",
        },
      ],
      captions: [
        {
          at: 0,
          text: "An attacker is offside if, when a teammate passes to them, they are nearer the goal line than both the ball and the second-last defender.",
        },
        {
          at: 2.5,
          text: "The pass is played while the attacker is past the line: offside! The assistant referee raises the flag.",
        },
        {
          at: 6,
          text: "Same move again, but this time the attacker stays level or behind the line until the pass is played…",
        },
        {
          at: 8.6,
          text: "…then runs through. That's onside, so play on. You can't be offside in your own half.",
        },
      ],
    },

    "Fouls & Cards": {
      duration: 10,
      scale: 1.3,
      camera: { position: [14, 12, 18], target: [28, 0, 0] },
      actors: [
        {
          kit: RED,
          prop: null,
          path: [
            [0, 18, 0],
            [2.2, 27, 0],
            [2.6, 27.4, 0],
          ],
          crouch: [[2.3, 5, 1]],
        },
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, 14, -2],
            [2.2, 26.2, -0.3],
            [2.6, 26.6, -0.2],
          ],
          swings: [2.2],
        },
        {
          kit: OFFICIAL,
          prop: null,
          path: [
            [0, 20, 12],
            [3.5, 26, 4],
            [9, 26, 4],
          ],
          swings: [4, 4.4, 4.8, 6.6, 7, 7.4],
          look: [26.6, -0.2],
        },
      ],
      ball: ball([at(0, 18.7, R, 0), at(2.2, 27.7, R, 0), at(3, 30, R, 0.5)]),
      highlights: [
        {
          kind: "ring",
          actor: 1,
          r: 1.2,
          color: HL.no,
          from: 2.3,
          to: 4,
          label: "Foul from behind",
        },
        { kind: "card", actor: 2, color: "#f5c542", from: 4, to: 6.4 },
        { kind: "card", actor: 2, color: "#c0262d", from: 6.6 },
      ],
      captions: [
        {
          at: 0,
          text: "Contact is part of football, but tackling recklessly or from behind is a foul.",
        },
        {
          at: 2.3,
          text: "Foul! The other team gets a free kick, or a penalty if it happens inside the penalty area.",
        },
        {
          at: 4,
          text: "Yellow card: a caution for reckless or unsporting play.",
        },
        {
          at: 6.6,
          text: "Red card: sent off for serious foul play or a second yellow. The team plays with one player fewer.",
        },
      ],
    },

    "Corner Kicks": {
      duration: 11,
      scale: 1.3,
      camera: { position: [30, 20, 34], target: [46, 0, 10] },
      actors: [
        {
          kit: RED,
          prop: null,
          path: [
            [0, 38, 12],
            [1.6, 46, 12],
            [3, 47, 20],
            [5.2, 52, 33.5],
            [6.5, 52, 33.5],
          ],
          swings: [1.4, 6.2],
        },
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, 48, 10],
            [1.8, 49, 11.5],
          ],
          swings: [1.9],
        },
        {
          kit: RED,
          prop: null,
          path: [
            [0, 40, -2],
            [6.2, 42, -1],
            [7.3, 47, 0],
          ],
          swings: [7.4],
        },
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, 47, -1],
            [7.3, 47.5, 1],
          ],
        },
        { kit: RED, prop: null, path: hold(44, 6) },
        gk(),
      ],
      ball: ball([
        at(0, 38.7, R, 12),
        at(1.5, 46.7, R, 12),
        at(1.9, 49.3, 0.8, 11.5),
        at(2.6, 54, R, 13),
        at(4.8, 54, R, 13),
        at(5.1, 52.3, R, 33.6),
        at(6.2, 52.3, R, 33.6),
        ...arc(6.2, 7.4, [52.3, R, 33.6], [47.2, 2.2, 0.1], 7, 8),
        ...arc(7.4, 7.9, [47.2, 2.2, 0.1], [53.2, 1.2, -1.8], 0.5, 3),
      ]),
      highlights: [
        {
          kind: "line",
          x1: 52.5,
          z1: -34,
          x2: 52.5,
          z2: 34,
          color: HL.info,
          width: 0.2,
          from: 1.9,
          to: 4.5,
          label: "Goal line",
        },
        {
          kind: "ring",
          x: 52.5,
          z: 34,
          r: 1.5,
          color: HL.alt,
          from: 3,
          label: "Corner arc",
        },
        {
          kind: "zone",
          x: 47,
          z: 0,
          w: 11,
          d: 20,
          color: HL.yes,
          from: 6.2,
          to: 9,
          label: "Set-piece target",
        },
      ],
      captions: [
        {
          at: 0,
          text: "The attacker shoots, but a defender deflects the ball…",
        },
        {
          at: 2.6,
          text: "…over his own goal line. The last touch was by a defender, so it's a corner kick.",
        },
        { at: 3.5, text: "The ball is placed in the corner arc on that side." },
        {
          at: 6.2,
          text: "A set-piece chance: teams practise routines for headers and volleys.",
        },
      ],
    },

    Duration: {
      duration: 11,
      scale: 1.3,
      camera: { position: [0, 55, 60], target: [0, 0, 0] },
      actors: [
        ...[-30, -20, -10].flatMap((x, i) => [
          {
            kit: RED,
            prop: null,
            path: [
              [0, x, (i - 1) * 14],
              [5, x, (i - 1) * 14],
              [9, -x, (i - 1) * 14 + 4],
            ] as Key[],
            look: [0, 0] as [number, number],
          },
        ]),
        ...[30, 20, 10].flatMap((x, i) => [
          {
            kit: BLUE,
            prop: null,
            path: [
              [0, x, (i - 1) * 14],
              [5, x, (i - 1) * 14],
              [9, -x, (i - 1) * 14 - 4],
            ] as Key[],
            look: [0, 0] as [number, number],
          },
        ]),
      ],
      ball: ball([at(0, 0, R, 0)]),
      highlights: [
        {
          kind: "zone",
          x: -26.25,
          z: 0,
          w: 52.5,
          d: 68,
          color: HL.no,
          to: 5,
          label: "Red defend this half",
        },
        {
          kind: "zone",
          x: 26.25,
          z: 0,
          w: 52.5,
          d: 68,
          color: HL.alt,
          to: 5,
          label: "Blue defend this half",
        },
        { kind: "text", x: 0, z: 0, y: 10, text: "45′ + 45′", from: 1 },
        { kind: "zone", x: 26.25, z: 0, w: 52.5, d: 68, color: HL.no, from: 9 },
        {
          kind: "zone",
          x: -26.25,
          z: 0,
          w: 52.5,
          d: 68,
          color: HL.alt,
          from: 9,
        },
      ],
      captions: [
        {
          at: 0,
          text: "A match is two halves of 45 minutes, plus added time for stoppages.",
        },
        {
          at: 5,
          text: "At half-time (a 15-minute break) the teams swap ends…",
        },
        {
          at: 9,
          text: "…so both sides play with and against any wind or sun. Knockout ties can add extra time and penalties.",
        },
      ],
    },
  };
}

// ── Kabaddi ────────────────────────────────────────────────────────────────

function kabaddi(): Record<string, RuleDemo> {
  const Z = [-3.4, -2.3, -1.15, 0, 1.15, 2.3, 3.4];
  const arcX = (z: number) => 4.3 + 1.3 * (1 - Math.abs(z) / 3.4);
  const cam = { position: [-3, 8, 11] as Vec3, target: [2.5, 0, 0] as Vec3 };
  const defenders = (
    custom: Record<number, Key[]> = {},
    shift: Key[] = [],
  ): DemoActor[] =>
    Z.map((z, i) => ({
      kit: RED,
      prop: null,
      crouch: [[0, 99, 0.45]] as [number, number, number][],
      path:
        custom[i] ??
        (shift.length
          ? shift.map(([t, dx, dz]) => [t, arcX(z) + dx, z + dz] as Key)
          : hold(arcX(z), z)),
    }));
  const waiting: DemoActor[] = [-2.5, -1.2, 0, 1.2, 2.5].map((z) => ({
    kit: BLUE,
    prop: null,
    path: hold(-4, z),
    look: [4, 0],
  }));
  const midline: Highlight = {
    kind: "line",
    x1: 0,
    z1: -5,
    x2: 0,
    z2: 5,
    color: HL.info,
    width: 0.1,
    label: "Mid line",
  };
  const baulk: Highlight = {
    kind: "line",
    x1: 3.75,
    z1: -4,
    x2: 3.75,
    z2: 4,
    color: HL.alt,
    width: 0.08,
    label: "Baulk line",
  };
  const bonus: Highlight = {
    kind: "line",
    x1: 4.75,
    z1: -4,
    x2: 4.75,
    z2: 4,
    color: HL.yes,
    width: 0.08,
    label: "Bonus line",
  };
  const shadow: Key[] = [
    [0, 0, 0],
    [3, -0.4, 0.6],
    [5, -0.3, -0.4],
    [8, 0, 0],
  ];

  return {
    "The Raid": {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: [
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, -1.2, 0],
            [1, 0.3, 0.3],
            [3, 2.8, 1.2],
            [4.3, 3.95, 0.5],
            [5, 3.2, -0.5],
            [7, -0.6, -0.2],
            [9, -2.5, 0],
          ],
          crouch: [[0, 99, 0.3]],
        },
        ...defenders({}, shadow),
        ...waiting,
      ],
      highlights: [
        midline,
        { ...baulk, from: 2 },
        {
          kind: "bubble",
          actor: 0,
          text: "kabaddi… kabaddi…",
          from: 0.8,
          to: 7,
        },
      ],
      captions: [
        {
          at: 0,
          text: "One raider crosses the mid line into the opponents' half.",
        },
        {
          at: 1,
          text: "Raiders chant 'kabaddi' continuously to show they are on one breath.",
        },
        {
          at: 3,
          text: "The raider must cross the baulk line for the raid to count…",
        },
        {
          at: 5,
          text: "…then get back across the mid line within 30 seconds.",
        },
      ],
    },

    "Touch & Tag": {
      duration: 11,
      scale: 1,
      camera: cam,
      actors: [
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, -1.2, 0],
            [1, 0.3, 0],
            [3, 3.2, 1.6],
            [4, 3.9, 2.5],
            [4.4, 3.5, 2.2],
            [6.5, -0.6, 0.5],
            [8, -2.5, 0],
          ],
          swings: [4],
          crouch: [[0, 99, 0.3]],
        },
        ...defenders({
          5: [
            [0, arcX(2.3), 2.3],
            [4, arcX(2.3) - 0.2, 2.4],
            [6.5, arcX(2.3), 2.4],
            [9, 7.5, 5.8],
          ],
        }),
        ...waiting,
      ],
      highlights: [
        midline,
        {
          kind: "ring",
          actor: 6,
          r: 0.7,
          color: HL.no,
          from: 4,
          label: "Touched",
        },
        {
          kind: "text",
          x: -1,
          z: 0,
          y: 3,
          text: "+1 point",
          color: HL.yes,
          from: 6.5,
        },
      ],
      captions: [
        {
          at: 0,
          text: "The raider tries to touch as many defenders as possible.",
        },
        { at: 4, text: "Touch! The defender is tagged." },
        {
          at: 6.5,
          text: "The raider makes it back over the mid line: one point for every defender touched.",
        },
        {
          at: 8,
          text: "Tagged defenders are out and leave the mat until their team scores to revive them.",
        },
      ],
    },

    "The Tackle": {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: (
        [
          {
            kit: BLUE,
            prop: null,
            path: [
              [0, -1.2, 0],
              [1, 0.3, 0],
              [3.5, 3.4, 1],
              [4.3, 3.6, 0.6],
              [5.6, 2.2, 0.4],
              [9, 2.2, 0.4],
            ],
            crouch: [
              [0, 5.6, 0.3],
              [5.6, 99, 0.8],
            ],
          },
          ...defenders({
            2: [
              [0, arcX(-1.15), -1.15],
              [4.3, arcX(-1.15), -1.15],
              [5.6, 2.6, -0.2],
            ],
            3: [
              [0, arcX(0), 0],
              [4.3, arcX(0), 0.2],
              [5.6, 2.9, 0.4],
            ],
            4: [
              [0, arcX(1.15), 1.15],
              [4.3, arcX(1.15), 1.15],
              [5.6, 2.6, 1],
            ],
          }),
          ...waiting,
        ] as DemoActor[]
      ).map((a, i) => (i >= 3 && i <= 5 ? { ...a, swings: [5.6] } : a)),
      highlights: [
        midline,
        {
          kind: "ring",
          actor: 0,
          r: 1.2,
          color: HL.no,
          from: 5.6,
          label: "Tackled",
        },
        {
          kind: "text",
          x: 5,
          z: 0,
          y: 3,
          text: "+1 defence",
          color: HL.yes,
          from: 6.5,
        },
      ],
      captions: [
        {
          at: 0,
          text: "Defenders (antis) hold their positions as a chain, shadowing the raider.",
        },
        {
          at: 4.3,
          text: "As the raider turns to escape, the nearest defenders close in together…",
        },
        {
          at: 5.6,
          text: "…and hold the raider before the mid line. Successful tackle!",
        },
        {
          at: 6.5,
          text: "The defending team scores a point and revives one of its own out players.",
        },
      ],
    },

    "Bonus Point": {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: [
        {
          kit: BLUE,
          prop: null,
          path: [
            [0, -1.2, 0],
            [1, 0.3, -0.5],
            [3.5, 4.2, -0.2],
            [4.2, 5, -0.1],
            [4.7, 4.3, -0.2],
            [7, -0.6, 0],
            [9, -2.5, 0],
          ],
          crouch: [[0, 99, 0.3]],
        },
        ...defenders({}, shadow),
        ...waiting,
      ],
      highlights: [
        midline,
        baulk,
        bonus,
        {
          kind: "text",
          x: 5,
          z: 0,
          y: 3,
          text: "+1 bonus",
          color: HL.yes,
          from: 4.2,
        },
      ],
      captions: [
        { at: 0, text: "The bonus line is just past the baulk line." },
        {
          at: 3,
          text: "When six or seven defenders are on the mat, a raider who gets a foot past the bonus line (with the other foot in the air) earns a bonus point…",
        },
        {
          at: 6,
          text: "…even without touching anyone, as long as they get back safely.",
        },
      ],
    },
  };
}

// ── Rally sports ───────────────────────────────────────────────────────────

/** Ball keys for a rally: each shot flies from one hit point to the next */
function rally(
  shots: {
    t: number;
    from: [number, number, number];
    to: [number, number, number];
    dur: number;
    peak: number;
    bounce?: boolean;
  }[],
): BallKey[] {
  return shots.flatMap((s) => {
    if (!s.bounce) return arc(s.t, s.t + s.dur, s.from, s.to, s.peak, 8);
    const b: [number, number, number] = [
      s.from[0] + (s.to[0] - s.from[0]) * 0.72,
      0.06,
      s.from[2] + (s.to[2] - s.from[2]) * 0.72,
    ];
    return [
      ...arc(s.t, s.t + s.dur * 0.72, s.from, b, s.peak, 6),
      ...arc(s.t + s.dur * 0.72, s.t + s.dur, b, s.to, s.peak * 0.6, 3),
    ];
  });
}

function badminton(): Record<string, RuleDemo> {
  const cam = { position: [0, 9.5, 13.5] as Vec3, target: [0, 0, 0] as Vec3 };
  const shuttle = (keys: BallKey[]) => ({
    color: "#ffffff",
    radius: 0.09,
    keys,
  });
  const A = (path: Key[], swings: number[]): DemoActor => ({
    kit: BLUE,
    prop: "racket",
    path,
    swings,
    look: [6, 0],
  });
  const B = (path: Key[], swings: number[]): DemoActor => ({
    kit: RED,
    prop: "racket",
    path,
    swings,
    look: [-6, 0],
  });
  return {
    "The Serve": {
      duration: 9,
      scale: 1,
      camera: cam,
      actors: [
        A(hold(-2.5, -0.8), [3]),
        B(
          [
            [0, 2.7, 0.9],
            [3.6, 2.7, 0.9],
            [4.1, 2.4, 1.2],
          ],
          [4.2],
        ),
      ],
      ball: shuttle([
        at(0, -2.2, 0.8, -0.8),
        at(3, -2.2, 0.8, -0.8),
        ...arc(3, 4.2, [-2.2, 0.9, -0.8], [2.3, 1.4, 1.2], 0.9),
        ...arc(4.2, 5.4, [2.3, 1.4, 1.2], [-4.5, 0.06, 1.6], 3.5),
      ]),
      highlights: [
        {
          kind: "zone",
          x: -4.34,
          z: -1.295,
          w: 4.72,
          d: 2.59,
          color: HL.alt,
          label: "Serve from here",
          to: 6,
        },
        {
          kind: "zone",
          x: 4.34,
          z: 1.295,
          w: 4.72,
          d: 2.59,
          color: HL.yes,
          label: "Must land here",
          from: 1.5,
          to: 6,
        },
      ],
      captions: [
        {
          at: 0,
          text: "The server stands in their service court and serves diagonally across the net.",
        },
        {
          at: 1.5,
          text: "The shuttle must land in the opposite service court, past the short service line.",
        },
        {
          at: 3,
          text: "Serves are hit underhand: the whole shuttle must be below 1.15 m when struck.",
        },
      ],
    },
    "Rally Scoring": {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: [
        A(
          [
            [0, -2.5, -0.8],
            [1.8, -4.5, 0.6],
            [4, -2, -1],
            [6.2, -4, 1],
          ],
          [1, 3.4, 5.6],
        ),
        B(
          [
            [0, 2.7, 0.9],
            [2.4, 4.8, -0.5],
            [4.6, 2.2, 1.2],
            [6.6, 3.5, -2.2],
          ],
          [2.3, 4.6],
        ),
      ],
      ball: shuttle(
        rally([
          {
            t: 1,
            from: [-2.2, 1, -0.8],
            to: [4.6, 2.2, -0.5],
            dur: 1.3,
            peak: 3.5,
          },
          {
            t: 2.3,
            from: [4.6, 2.2, -0.5],
            to: [-2.2, 1.6, -1],
            dur: 1.1,
            peak: 1.5,
          },
          {
            t: 3.4,
            from: [-2.2, 1.6, -1],
            to: [2.3, 1.2, 1.2],
            dur: 1.2,
            peak: 0.6,
          },
          {
            t: 4.6,
            from: [2.3, 1.2, 1.2],
            to: [-3.8, 2.1, 1],
            dur: 1,
            peak: 2.5,
          },
          {
            t: 5.6,
            from: [-3.8, 2.4, 1],
            to: [5.2, 0.06, -2.4],
            dur: 0.6,
            peak: 0.1,
          },
        ]),
      ),
      highlights: [
        {
          kind: "ring",
          x: 5.2,
          z: -2.4,
          r: 0.6,
          color: HL.yes,
          from: 6.2,
          label: "In!",
        },
        {
          kind: "text",
          x: 0,
          z: 0,
          y: 3.2,
          text: "1 – 0",
          color: HL.yes,
          from: 6.4,
        },
      ],
      captions: [
        {
          at: 0,
          text: "Every rally wins a point, whoever served. That's rally scoring.",
        },
        { at: 5.6, text: "A smash lands inside the lines…" },
        {
          at: 6.4,
          text: "Point to blue. A game goes to 21 points (win by 2, capped at 30); a match is best of three games.",
        },
      ],
    },
    Let: {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: [
        A(hold(-2.5, -0.8), [2, 6.5]),
        B(
          [
            [0, 4.5, 2.5],
            [2.4, 4.5, 2.5],
            [4, 2.7, 0.9],
          ],
          [7.7],
        ),
      ],
      ball: shuttle([
        at(0, -2.2, 0.8, -0.8),
        ...arc(2, 3.2, [-2.2, 0.9, -0.8], [3.1, 0.06, 1.4], 0.9),
        at(4.5, 3.1, 0.06, 1.4),
        at(4.6, -2.2, 0.8, -0.8),
        at(6.5, -2.2, 0.8, -0.8),
        ...arc(6.5, 7.7, [-2.2, 0.9, -0.8], [2.3, 1.4, 1.2], 0.9),
      ]),
      highlights: [
        {
          kind: "ring",
          actor: 1,
          r: 0.8,
          color: HL.info,
          from: 1.5,
          to: 3.5,
          label: "Not ready",
        },
        {
          kind: "text",
          x: 0,
          z: 0,
          y: 3.2,
          text: "LET: replay",
          color: HL.info,
          from: 3.2,
          to: 6.4,
        },
      ],
      captions: [
        {
          at: 0,
          text: "Sometimes the umpire stops play without awarding a point: a 'let'.",
        },
        { at: 2, text: "Here the server serves before the receiver is ready…" },
        {
          at: 3.2,
          text: "Let! The point is replayed. Lets are also called for distractions, such as a shuttle from another court.",
        },
        { at: 6.5, text: "The serve is taken again." },
      ],
    },
    Faults: {
      duration: 10,
      scale: 1,
      camera: cam,
      actors: [
        A(
          [
            [0, -3.5, 0],
            [5, -3.5, 0],
            [6, -2.2, 0.5],
          ],
          [1, 6.6],
        ),
        B(
          [
            [0, 3.5, 0],
            [1.8, 3.8, 2.2],
            [5, 3.5, 0],
          ],
          [],
        ),
      ],
      ball: shuttle([
        ...arc(1, 2.1, [-3.2, 2.2, 0], [4.2, 0.06, 3.35], 2.6),
        at(5.5, 4.2, 0.06, 3.35),
        at(5.6, -1.9, 1.6, 0.5),
        at(6.6, -1.9, 1.6, 0.5),
        at(7, -0.05, 1.45, 0.5),
        at(7.6, -0.25, 0.06, 0.5),
      ]),
      highlights: [
        {
          kind: "line",
          x1: -6.7,
          z1: 3.05,
          x2: 6.7,
          z2: 3.05,
          color: HL.no,
          width: 0.06,
          label: "Side line",
          from: 1,
          to: 5.5,
        },
        {
          kind: "ring",
          x: 4.2,
          z: 3.35,
          r: 0.5,
          color: HL.no,
          from: 2.1,
          to: 5.5,
          label: "Out: fault",
        },
        {
          kind: "ring",
          x: -0.1,
          z: 0.5,
          r: 0.6,
          color: HL.no,
          from: 7,
          label: "Into the net: fault",
        },
      ],
      captions: [
        {
          at: 0,
          text: "A fault ends the rally and gives the point to the opponent.",
        },
        { at: 2.1, text: "The shuttle lands outside the boundary lines: out." },
        {
          at: 6.6,
          text: "The shuttle fails to pass over the net: fault. Touching the net with your racket or body is also a fault.",
        },
      ],
    },
  };
}

function tennis(): Record<string, RuleDemo> {
  const cam = { position: [0, 14, 27] as Vec3, target: [0, 0, 0] as Vec3 };
  const tb = (keys: BallKey[]) => ({ color: "#d7f03a", radius: 0.12, keys });
  const A = (path: Key[], swings: number[]): DemoActor => ({
    kit: { shirt: "#f4f1e6", shorts: "#1f4fa3" },
    prop: "racket",
    path,
    swings,
    look: [12, 0],
  });
  const B = (path: Key[], swings: number[]): DemoActor => ({
    kit: { shirt: "#c2553f", shorts: "#1b1717" },
    prop: "racket",
    path,
    swings,
    look: [-12, 0],
  });
  // Points where A serves and B can't return (aces), used to show the score
  const acePoints = (starts: number[]) =>
    rally(
      starts.map((t, i) => ({
        t,
        from: [-12.2, 2.6, i % 2 ? 0.8 : -0.8] as [number, number, number],
        to: [13.5, 1, i % 2 ? -2.6 : 2.6] as [number, number, number],
        dur: 0.9,
        peak: 0.4,
        bounce: true,
      })),
    );
  const scoreText = (labels: [number, number, string][]): Highlight[] =>
    labels.map(([from, to, text]) => ({
      kind: "text",
      x: 0,
      z: 0,
      y: 3,
      text,
      color: HL.info,
      from,
      to,
    }));

  return {
    "Game/Set/Match": {
      duration: 12,
      scale: 1.05,
      camera: cam,
      actors: [
        A(
          [
            [0, -12.3, -0.8],
            [2.4, -12.3, -0.8],
            [2.6, -12.3, 0.8],
            [5, -12.3, 0.8],
            [5.2, -12.3, -0.8],
            [7.6, -12.3, -0.8],
            [7.8, -12.3, 0.8],
          ],
          [0.5, 3, 5.5, 8],
        ),
        B(hold(12, 0), []),
      ],
      ball: tb(acePoints([0.5, 3, 5.5, 8])),
      highlights: scoreText([
        [1.4, 3, "15 – 0"],
        [3.9, 5.5, "30 – 0"],
        [6.4, 8, "40 – 0"],
        [8.9, 12, "GAME"],
      ]),
      captions: [
        {
          at: 0,
          text: "Points go 15, 30, 40, then game. Zero is called 'love'.",
        },
        {
          at: 8.9,
          text: "Four points win a game, six games win a set (by two clear, or a tie-break), and the best of three or five sets wins the match.",
        },
      ],
    },
    "The Serve": {
      duration: 10,
      scale: 1.05,
      camera: cam,
      actors: [
        A(hold(-12.3, -0.8), [1, 5]),
        B(
          [
            [0, 12.4, 2.6],
            [5.8, 12.4, 2.6],
            [6, 12.2, 2.4],
          ],
          [6],
        ),
      ],
      ball: tb([
        ...arc(1, 1.4, [-12.2, 2.6, -0.8], [0, 1, 0.4], 0.2, 4),
        ...arc(1.4, 2, [0, 1, 0.4], [3.2, 0.06, 1.4], 0.6, 4),
        at(4.8, -12.2, 2.6, -0.8),
        ...rally([
          {
            t: 5,
            from: [-12.2, 2.6, -0.8],
            to: [12.2, 1, 2.4],
            dur: 1,
            peak: 0.4,
            bounce: true,
          },
        ]),
      ]),
      highlights: [
        {
          kind: "zone",
          x: 3.2,
          z: 2.06,
          w: 6.4,
          d: 4.115,
          color: HL.yes,
          label: "Service box",
        },
        {
          kind: "ring",
          x: 0,
          z: 0.4,
          r: 0.6,
          color: HL.info,
          from: 1.4,
          to: 4,
          label: "Net cord",
        },
        {
          kind: "text",
          x: 0,
          z: 0,
          y: 3,
          text: "LET: serve again",
          color: HL.info,
          from: 2,
          to: 4.6,
        },
        {
          kind: "text",
          x: 0,
          z: 0,
          y: 3,
          text: "In! Play on",
          color: HL.yes,
          from: 5.8,
        },
      ],
      captions: [
        {
          at: 0,
          text: "The server stands behind the baseline and serves diagonally into the opposite service box.",
        },
        {
          at: 1.4,
          text: "This serve clips the net but still lands in the box: that's a let, so it's replayed.",
        },
        {
          at: 5,
          text: "Two attempts per point: miss both and it's a double fault.",
        },
      ],
    },
    "The Deuce": {
      duration: 14,
      scale: 1.05,
      camera: cam,
      actors: [
        A(
          [
            [0, -12.3, -0.8],
            [3, -12.3, 0.8],
            [6, -12.3, -0.8],
            [9, -12.3, 0.8],
          ],
          [0.5, 3.5, 6.5, 9.5],
        ),
        B(hold(12, 0), []),
      ],
      ball: tb(acePoints([0.5, 3.5, 6.5, 9.5])),
      highlights: scoreText([
        [0, 1.4, "40 – 40  Deuce"],
        [1.4, 4.4, "Advantage Blue"],
        [4.4, 7.4, "Deuce"],
        [7.4, 10.4, "Advantage Blue"],
        [10.4, 14, "GAME Blue"],
      ]),
      captions: [
        { at: 0, text: "At 40–40 the score is 'deuce'." },
        {
          at: 1.4,
          text: "Win the next point to get 'advantage'. Lose it and it's back to deuce.",
        },
        {
          at: 10.4,
          text: "You need two points in a row from deuce to win the game.",
        },
      ],
    },
    "Baseline Play": {
      duration: 11,
      scale: 1.05,
      camera: { position: [0, 13, 20], target: [0, 0, 0] },
      actors: [
        A(
          [
            [0, -12.5, 0],
            [1.8, -13, 2.5],
            [3.8, -12.5, -2],
            [5.8, -13, 2],
            [7.8, -12.2, -2.5],
          ],
          [1, 3, 5, 7],
        ),
        B(
          [
            [0, 12.5, 0],
            [2.6, 13, -2.4],
            [4.6, 12.8, 2],
            [6.6, 13, -2],
            [8.6, 12.5, 2.6],
          ],
          [2, 4, 6, 8],
        ),
      ],
      ball: tb(
        rally(
          [1, 2, 3, 4, 5, 6, 7, 8].map((t, i) => {
            const fromA = i % 2 === 0;
            const zs = [0, 2.5, -2.4, 2, -2, 2, -2.5, 2.6, -2.4];
            return {
              t,
              from: [fromA ? -12.6 : 12.6, 1, zs[i]] as [
                number,
                number,
                number,
              ],
              to: [fromA ? 12.8 : -12.8, 1, zs[i + 1]] as [
                number,
                number,
                number,
              ],
              dur: 1,
              peak: 1.6,
              bounce: true,
            };
          }),
        ),
      ),
      highlights: [
        {
          kind: "zone",
          x: -13.4,
          z: 0,
          w: 3,
          d: 10.97,
          color: HL.alt,
          label: "Baseline",
        },
        { kind: "zone", x: 13.4, z: 0, w: 3, d: 10.97, color: HL.alt },
      ],
      captions: [
        {
          at: 0,
          text: "Most points are long exchanges of groundstrokes from behind the baseline.",
        },
        {
          at: 3,
          text: "Players move the opponent side to side with deep shots…",
        },
        {
          at: 6,
          text: "…using topspin to make the ball dip and kick up, and slice to keep it low.",
        },
      ],
    },
  };
}

// ── Hockey ─────────────────────────────────────────────────────────────────

function hockey(): Record<string, RuleDemo> {
  const cam = { position: [24, 15, 24] as Vec3, target: [38, 0, 0] as Vec3 };
  const R = 0.2;
  const hb = (keys: BallKey[]) => ({ color: "#f7f5ef", radius: R, keys });
  const team = (kit: Kit, path: Key[], swings: number[] = []): DemoActor => ({
    kit,
    prop: "stick",
    path,
    swings,
  });
  const umpire = (path: Key[], swings: number[] = []): DemoActor => ({
    kit: OFFICIAL,
    prop: null,
    path,
    swings,
  });
  const circle: Highlight = { kind: "ring", x: 45.7, z: 0, r: 14.63, color: HL.info, label: "Shooting circle", start: Math.PI / 2, length: Math.PI };

  return {
    "Penalty Corner": {
      duration: 10,
      scale: 1.25,
      camera: cam,
      actors: [
        team(ORANGE, hold(45.7, 10), [2]),
        team(ORANGE, hold(31.5, 0.6), [3]),
        team(
          ORANGE,
          [
            [0, 31.5, -1.2],
            [3.2, 31.5, -1.2],
            [3.5, 31.8, -0.4],
          ],
          [3.7],
        ),
        team(BLUE, [
          [0, 45.4, 1.5],
          [2, 45.4, 1.5],
          [3.6, 38, 1],
        ]),
        team(BLUE, [
          [0, 45.4, -1.5],
          [2, 45.4, -1.5],
          [3.6, 39, -1.5],
        ]),
        {
          kit: GREEN_GK,
          prop: "stick",
          path: [
            [0, 45.2, 0],
            [3.4, 43.5, 0],
          ],
          crouch: [[0, 99, 0.4]],
        },
      ],
      ball: hb([
        at(0, 45.7, R, 9.4),
        at(2, 45.7, R, 9.4),
        at(3, 31.6, R, 0.4),
        at(3.6, 31.8, R, 0),
        ...arc(3.7, 4.2, [31.8, 0.3, 0], [45.9, 1.6, -1.3], 0.8, 4),
      ]),
      highlights: [
        circle,
        {
          kind: "ring",
          x: 45.7,
          z: 9.4,
          r: 0.8,
          color: HL.alt,
          label: "Injection spot (10 m from post)",
          to: 3,
        },
        {
          kind: "text",
          x: 45.7,
          z: 0,
          y: 4,
          text: "GOAL",
          color: HL.yes,
          from: 4.2,
        },
      ],
      captions: [
        {
          at: 0,
          text: "A penalty corner is awarded for certain defensive fouls in or near the shooting circle.",
        },
        {
          at: 2,
          text: "The ball is pushed out from the back line; defenders rush out from the goal line.",
        },
        { at: 3, text: "An attacker stops it at the top of the circle…" },
        {
          at: 3.7,
          text: "…and a drag-flicker shoots at goal. Many goals in modern hockey come from penalty corners.",
        },
      ],
    },
    "The Cards": {
      duration: 10,
      scale: 1.25,
      camera: { position: [14, 11, 16], target: [24, 0, 0] },
      actors: [
        team(
          ORANGE,
          [
            [0, 16, 0],
            [2, 23, 0],
          ],
          [],
        ),
        team(
          BLUE,
          [
            [0, 13, -2],
            [2, 22.2, -0.4],
          ],
          [2],
        ),
        umpire(
          [
            [0, 18, 10],
            [3, 22, 4],
            [10, 22, 4],
          ],
          [3.2, 3.6, 5.6, 6, 7.8, 8.2],
        ),
      ].map((a, i) =>
        i === 0
          ? { ...a, crouch: [[2.1, 3.5, 0.9]] as [number, number, number][] }
          : a,
      ),
      ball: hb([at(0, 16.6, R, 0), at(2, 23.6, R, 0), at(2.6, 25, R, 1)]),
      highlights: [
        { kind: "card", actor: 2, color: "#2f9e5b", from: 3.2, to: 5.4 },
        { kind: "card", actor: 2, color: "#f5c542", from: 5.6, to: 7.6 },
        { kind: "card", actor: 2, color: "#c0262d", from: 7.8 },
      ],
      captions: [
        { at: 0, text: "Umpires use three cards to control discipline." },
        { at: 3.2, text: "Green card: a warning plus a 2-minute suspension." },
        {
          at: 5.6,
          text: "Yellow card: a temporary suspension of at least 5 minutes.",
        },
        { at: 7.8, text: "Red card: permanent exclusion from the match." },
      ],
    },
    "No-Feet Rule": {
      duration: 9,
      scale: 1.25,
      camera: { position: [14, 11, 16], target: [24, 0, 0] },
      actors: [
        team(ORANGE, hold(16, -3), [1.5, 6]),
        team(BLUE, hold(24, -1)),
        umpire(hold(22, 12), [2.6, 3]),
      ],
      ball: hb([
        at(0, 16.6, R, -3),
        at(1.5, 16.6, R, -3),
        at(2.5, 23.9, R, -1.05),
        at(3, 23, R, 0),
        at(5.5, 23.8, R, -1.2),
        at(6, 23.8, R, -1.2),
        at(7, 34, R, 3),
      ]),
      highlights: [
        {
          kind: "ring",
          actor: 1,
          r: 0.9,
          color: HL.no,
          from: 2.5,
          to: 5.5,
          label: "Ball hits the foot",
        },
        {
          kind: "text",
          x: 24,
          z: -1,
          y: 4,
          text: "Free hit to orange",
          color: HL.yes,
          from: 5.5,
        },
      ],
      captions: [
        { at: 0, text: "Only the flat face of the stick may play the ball." },
        {
          at: 2.5,
          text: "Using the feet or body is an offence (except for the goalkeeper inside their circle).",
        },
        {
          at: 5.5,
          text: "The umpire awards a free hit to the other team from where it happened.",
        },
      ],
    },
    "Dangerous Play": {
      duration: 9,
      scale: 1.25,
      camera: { position: [14, 11, 16], target: [24, 0, 0] },
      actors: [
        team(ORANGE, hold(17, -2), [1.6]),
        team(BLUE, hold(24, -0.5)),
        umpire(hold(21, 12), [3, 3.4]),
      ],
      ball: hb([
        at(0, 17.6, R, -2),
        at(1.6, 17.6, R, -2),
        ...arc(1.6, 2.4, [17.6, R, -2], [23.8, 1.4, -0.5], 0.6, 4),
        at(3, 23, R, 0.4),
      ]),
      highlights: [
        {
          kind: "ring",
          actor: 1,
          r: 1,
          color: HL.no,
          from: 2.4,
          label: "Dangerous!",
        },
        {
          kind: "text",
          x: 24,
          z: 0,
          y: 4.5,
          text: "Free hit to blue",
          color: HL.yes,
          from: 4,
        },
      ],
      captions: [
        {
          at: 0,
          text: "Players must not play the ball in a way that endangers others.",
        },
        {
          at: 2.4,
          text: "Lifting the ball into an opponent at height is dangerous play.",
        },
        {
          at: 4,
          text: "So are high, wild swings of the stick. The umpire stops play and awards a free hit, or a card for serious cases.",
        },
      ],
    },
  };
}

/** All rule demos for the venue's sport, keyed by rulebook title */
export function ruleDemos(spec: VenueSpec): Record<string, RuleDemo> {
  switch (spec.sport) {
    case "cricket":
      return cricket(spec);
    case "football":
      return football();
    case "kabaddi":
      return kabaddi();
    case "badminton":
      return badminton();
    case "tennis":
      return tennis();
    case "hockey":
      return hockey();
  }
}
