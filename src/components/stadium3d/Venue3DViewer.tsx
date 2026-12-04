"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import {
  Accessibility,
  ArrowLeft,
  ChevronDown,
  Clock,
  DoorOpen,
  Eye,
  Footprints,
  Info,
  Layers,
  MapPin,
  QrCode,
  RotateCcw,
  Shuffle,
  Ticket,
  Users,
  X,
  ChevronRight,
  Pause,
  Play,
  BookOpen,
  Sparkles,
  History,
  Crown,
} from "lucide-react";
import { SPORT_GUIDES } from "@/lib/sports-data";
import { SPORT_STORIES } from "@/lib/sport-stories";
import { ruleDemos } from "./scene/rules/demos";
import WhyModal from "./panels/WhyModal";
import StoryModal from "./panels/StoryModal";
import {
  computeFacilityRoute,
  facilityPosition,
  generateLayout,
  gatePosition,
  locateSeat,
  nearestFacilities,
  seatAt,
  type FacilityRoute,
  type Layout,
  type LocatedSeat,
} from "@/lib/venue3d/geometry";
import { simulateGates } from "@/lib/venue3d/crowd";
import { planRoute } from "@/lib/venue3d/plan";
import { buildTicketLink } from "@/lib/venue3d/ticket-link";
import { facilitiesFor } from "@/lib/venue3d/venues";
import type { FacilitySpec, FacilityType, SeatRef, Vec3, VenueSpec } from "@/lib/venue3d/types";
import Scene from "./scene/Scene";
import type { CameraRigHandle } from "./scene/CameraRig";
import { CROWD_COLORS, FACILITY_META } from "./scene/Markers";
import { STAND_COLORS } from "./scene/Bowl";

export interface Venue3DViewerProps {
  spec: VenueSpec;
  initialSeat: SeatRef | null;
  embed: boolean;
  autoplay: "walk" | "seat" | null;
  nextMatch: { teams: string; date: string } | null;
}

type Tab = "seat" | "gates" | "facilities";
type Mode = "overview" | "block" | "walk" | "seat";

const SPORT_LABEL: Record<VenueSpec["sport"], string> = {
  cricket: "Cricket",
  football: "Football",
  hockey: "Hockey",
  kabaddi: "Kabaddi",
  badminton: "Badminton",
  tennis: "Tennis",
};

// ── Camera poses ───────────────────────────────────────────────────────────

function overviewPose(layout: Layout): [Vec3, Vec3] {
  const R = layout.radius;
  return [[R * 0.1, R * 1.05 + layout.height, R * 1.45], [0, 0, 0]];
}

/** From above the field, looking at the seat's block */
function blockPose(layout: Layout, seat: LocatedSeat): [Vec3, Vec3] {
  const [x, y, z] = seat.position;
  const len = Math.hypot(x, z) || 1;
  const back = Math.max(layout.radius * 0.75, 42);
  const up = Math.max(layout.radius * 0.3, 20);
  return [[x - (x / len) * back, y + up, z - (z / len) * back], seat.position];
}

function seatPose(seat: LocatedSeat): [Vec3, Vec3] {
  return [seat.eye, [0, 0.5, 0]];
}

/**
 * On desktop the panel covers the left 400px, so shift the projection centre
 * right by half of that to keep the stadium centred in the visible area.
 */
function PanelOffset({ rightPanel }: { rightPanel: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    // Left panel ~400px; the rule card on the right ~440px when open
    const shift = -200 + (rightPanel ? 220 : 0);
    if (size.width >= 768 && shift !== 0) camera.setViewOffset(size.width, size.height, shift, 0, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, size, rightPanel]);
  return null;
}

// ── Small UI pieces ────────────────────────────────────────────────────────

function Select({ label, value, onChange, children }: { label: string; value: string | number; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-plum/50">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-rose/15 bg-white/70 px-3 py-2 pr-7 font-sans text-sm text-plum outline-none focus:border-rose"
        >
          {children}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-plum/40" />
      </span>
    </label>
  );
}

function Pill({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 font-sans text-[10px] font-bold text-white" style={{ background: color }}>
      {children}
    </span>
  );
}

function ActionButton({ onClick, icon: Icon, children, primary }: { onClick: () => void; icon: typeof Eye; children: React.ReactNode; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
        primary ? "bg-rose text-blush hover:bg-rose-soft" : "border border-rose/20 bg-white/60 text-plum hover:border-rose"
      }`}
    >
      <Icon size={14} />
      {children}
    </button>
  );
}

function FacilityList({ routes, activeId, onPick }: { routes: FacilityRoute[]; activeId?: string; onPick: (r: FacilityRoute) => void }) {
  return (
    <ul className="space-y-1.5">
      {routes.map((r) => {
        const meta = FACILITY_META[r.facility.type];
        const Icon = meta.icon;
        const active = r.facility.id === activeId;
        return (
          <li key={r.facility.id}>
            <button
              type="button"
              onClick={() => onPick(r)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${active ? "bg-plum text-blush" : "bg-blush/70 hover:bg-white"}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white" style={{ background: meta.color }}>
                <Icon size={13} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-sans text-[12px] font-semibold ${active ? "text-blush" : "text-plum"}`}>{r.facility.label}</span>
                <span className={`block font-sans text-[10px] ${active ? "text-blush/70" : "text-plum/50"}`}>
                  {meta.label} · {Math.round(r.distance)} m · {Math.max(1, Math.round(r.walkMinutes))} min walk
                </span>
              </span>
              <ChevronRight size={14} className={active ? "text-blush/70" : "text-plum/30"} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function FacilityDirections({ route, onWalk, onClose }: { route: FacilityRoute; onWalk: () => void; onClose: () => void }) {
  const meta = FACILITY_META[route.facility.type];
  const Icon = meta.icon;
  return (
    <div className="space-y-3 rounded-2xl border border-rose/10 bg-white/70 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white" style={{ background: meta.color }}>
          <Icon size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-plum/50">From your seat to</p>
          <p className="text-lg leading-tight text-plum">{route.facility.label}</p>
          <p className="font-sans text-[11px] text-plum/60">
            {Math.round(route.distance)} m · about {Math.max(1, Math.round(route.walkMinutes))} min walk
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close directions" className="text-plum/40 hover:text-rose">
          <X size={16} />
        </button>
      </div>
      <ol className="space-y-2">
        {route.steps.map((step, i) => (
          <li key={i} className="flex gap-3 font-sans text-[12px] leading-snug text-plum/80">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: meta.color }}>
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <div className="flex gap-2">
        <ActionButton primary icon={Footprints} onClick={onWalk}>
          Walk there
        </ActionButton>
        <ActionButton icon={Ticket} onClick={onClose}>
          Back to seat
        </ActionButton>
      </div>
    </div>
  );
}

// ── Viewer ─────────────────────────────────────────────────────────────────

export default function Venue3DViewer({ spec, initialSeat, embed, autoplay, nextMatch }: Venue3DViewerProps) {
  const layout = useMemo(() => generateLayout(spec), [spec]);
  const facilities = useMemo(() => facilitiesFor(spec), [spec]);
  const rig = useRef<CameraRigHandle>(null);
  const walker = useRef<THREE.Mesh>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => (initialSeat ? locateSeat(layout, initialSeat)?.index ?? null : null));
  const selected = selectedIndex != null ? seatAt(layout, selectedIndex) : null;
  const [tab, setTab] = useState<Tab>("seat");
  const [mode, setMode] = useState<Mode>("overview");
  const [stepFree, setStepFree] = useState(false);
  const [minutes, setMinutes] = useState(30);
  const [showCrowd, setShowCrowd] = useState(false);
  const [visibleFacilities, setVisibleFacilities] = useState<Set<FacilityType>>(new Set());
  const [sheetOpen, setSheetOpen] = useState(!embed);
  const [qr, setQr] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(initialSeat != null && selectedIndex == null);
  const [facilityTarget, setFacilityTarget] = useState<FacilitySpec | null>(null);
  const [liveAction, setLiveAction] = useState(true);
  const [modal, setModal] = useState<"why" | "history" | "legends" | null>(null);
  const [rulebookOpen, setRulebookOpen] = useState(false);
  const [activeRule, setActiveRule] = useState<string | null>(null);
  const [ruleRun, setRuleRun] = useState(0);
  const [ruleTime, setRuleTime] = useState(0);
  const guide = SPORT_GUIDES[spec.sport];
  const story = SPORT_STORIES[spec.sport];
  const demos = useMemo(() => ruleDemos(spec), [spec]);
  const activeDemo = activeRule ? demos[activeRule] ?? null : null;
  const activeRuleText = guide?.rulebook.find((r) => r.title === activeRule)?.content;

  const crowd = useMemo(() => simulateGates(layout, minutes), [layout, minutes]);
  const plan = useMemo(
    () => (selected ? planRoute(layout, selected.ref, { stepFree, minutesToStart: minutes }) : null),
    // selected is derived from selectedIndex
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layout, selectedIndex, stepFree, minutes]
  );

  // Seat picker form, kept in sync with the selected seat
  const [pick, setPick] = useState<SeatRef>(() => selected?.ref ?? { stand: layout.stands[0].id, level: layout.tiers[0].level, block: "A", row: 1, seat: 1 });
  useEffect(() => {
    if (selected) setPick(selected.ref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex]);

  const pickStand = layout.stands.find((s) => s.id === pick.stand) ?? layout.stands[0];
  const pickLevels = layout.tiers.filter((t) => pickStand.levels.includes(t.level));
  const pickBlocks = layout.blocks.filter((b) => b.stand === pickStand.id && b.level === pick.level);
  const pickBlock = pickBlocks.find((b) => b.label === pick.block) ?? pickBlocks[0];
  const seatsInRow = pickBlock?.rows[pick.row - 1] ?? 0;

  const updatePick = (patch: Partial<SeatRef>) => {
    setPick((p) => {
      const next = { ...p, ...patch };
      if (patch.stand) {
        const stand = layout.stands.find((s) => s.id === patch.stand)!;
        next.level = stand.levels[0];
      }
      if (patch.stand || patch.level != null) next.block = "A";
      if (patch.stand || patch.level != null || patch.block) next.row = 1;
      if (patch.stand || patch.level != null || patch.block || patch.row) next.seat = 1;
      return next;
    });
  };

  // ── Camera actions ───────────────────────────────────────────────────────

  const goOverview = useCallback(() => {
    rig.current?.flyTo(...overviewPose(layout));
    if (walker.current) walker.current.visible = false;
    setMode("overview");
  }, [layout]);

  const goBlock = useCallback(
    (seat: LocatedSeat) => {
      rig.current?.flyTo(...blockPose(layout, seat), { duration: 1.8 });
      setMode("block");
    },
    [layout]
  );

  const goSeatView = useCallback((seat: LocatedSeat) => {
    if (walker.current) walker.current.visible = false;
    rig.current?.flyTo(...seatPose(seat), { duration: 2, lookAround: true });
    setMode("seat");
  }, []);

  const walkPath = useCallback((points: Vec3[], onDone: () => void) => {
    const w = walker.current;
    if (w) w.visible = true;
    setMode("walk");
    rig.current?.walk(points, {
      onProgress: (p) => w?.position.set(p[0], p[1] + 1.2, p[2]),
      onDone,
    });
  }, []);

  const walkRoute = useCallback((seat: LocatedSeat, points: Vec3[]) => walkPath(points, () => goSeatView(seat)), [walkPath, goSeatView]);

  /** Camera above the concourse looking at a facility */
  const facilityPose = useCallback(
    (f: FacilitySpec): [Vec3, Vec3] => {
      const [x, , z] = facilityPosition(layout, f);
      const len = Math.hypot(x, z) || 1;
      // From above and outside the stand, so the concourse route is visible over the roofline
      const back = Math.max(25, layout.radius * 0.35);
      const up = layout.height + Math.max(20, layout.radius * 0.25);
      return [[x + (x / len) * back, up, z + (z / len) * back], [x * 0.92, 1, z * 0.92]];
    },
    [layout]
  );

  const showFacilityRoute = useCallback(
    (f: FacilitySpec) => {
      setFacilityTarget(f);
      setVisibleFacilities((prev) => new Set(prev).add(f.type));
      setSheetOpen(true);
      rig.current?.flyTo(...facilityPose(f), { duration: 1.6 });
      if (walker.current) walker.current.visible = false;
      setMode("block");
    },
    [facilityPose]
  );

  const selectIndex = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      setNotFound(false);
      setFacilityTarget(null);
      setTab("seat");
      setSheetOpen(true);
      goBlock(seatAt(layout, index));
    },
    [goBlock, layout]
  );

  const findPicked = () => {
    const seat = locateSeat(layout, pick);
    if (!seat) {
      setNotFound(true);
      return;
    }
    selectIndex(seat.index);
  };

  const randomSeat = () => selectIndex(Math.floor(Math.random() * layout.totalSeats));

  // First camera move once the scene is mounted
  const started = useRef(false);
  const onReady = useCallback(() => {
    if (started.current) return;
    started.current = true;
    requestAnimationFrame(() => {
      if (!selected) {
        rig.current?.flyTo(...overviewPose(layout), { duration: 2.2 });
        return;
      }
      if (autoplay === "walk" && plan) setTimeout(() => walkRoute(selected, plan.route.points), 400);
      else if (autoplay === "seat") goSeatView(selected);
      else goBlock(selected);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFacility = (type: FacilityType) =>
    setVisibleFacilities((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });

  const openQr = async () => {
    if (!selected) return;
    const QRCode = (await import("qrcode")).default;
    const link = buildTicketLink({ stadiumId: spec.id, ...selected.ref, matchTitle: nextMatch?.teams, matchDate: nextMatch?.date });
    setQr(await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#1B1717", light: "#EEEBDD" } }));
  };

  // Nearest facility of each type to the selected seat, by walking distance
  const nearby = useMemo(
    () => (selected ? nearestFacilities(layout, selected.ref, facilities, { stepFree }).sort((a, b) => a.distance - b.distance) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIndex, facilities, layout, stepFree]
  );
  const facilityRoute = useMemo(
    () => (selected && facilityTarget ? computeFacilityRoute(layout, selected.ref, facilityTarget, { stepFree }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIndex, facilityTarget, layout, stepFree]
  );
  const backToSeat = () => {
    setFacilityTarget(null);
    if (selected) goBlock(selected);
  };
  const walkToFacility = () => {
    if (!facilityRoute) return;
    const f = facilityRoute.facility;
    walkPath(facilityRoute.points, () => {
      if (walker.current) walker.current.visible = false;
      rig.current?.flyTo(...facilityPose(f), { duration: 1.4 });
      setMode("block");
    });
  };

  const playRule = (title: string) => {
    const demo = demos[title];
    setActiveRule(title);
    setRuleRun((r) => r + 1);
    setRuleTime(0);
    setRulebookOpen(false);
    if (walker.current) walker.current.visible = false;
    if (demo) rig.current?.flyTo(demo.camera.position, demo.camera.target, { duration: 1.6 });
    setMode("overview");
  };
  const closeRule = () => {
    setActiveRule(null);
    goOverview();
  };
  const onRuleTick = useCallback((t: number) => setRuleTime(t), []);

  const standName = (id: string) => layout.stands.find((s) => s.id === id)?.name ?? id;
  const standColor = (id: string) => STAND_COLORS[layout.stands.findIndex((s) => s.id === id) % STAND_COLORS.length];
  const sortedCrowd = [...crowd].sort((a, b) => a.waitMinutes - b.waitMinutes);

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-plum">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, layout.radius * 2.2, layout.radius * 2.6], fov: 45, near: 0.5, far: layout.radius * 14 }}
        gl={{ antialias: true }}
      >
        <PanelOffset rightPanel={!!activeDemo} />
        <Scene
          ref={rig}
          layout={layout}
          selected={selected}
          routePoints={
            facilityRoute && mode !== "seat" ? facilityRoute.points : plan && (mode === "walk" || mode === "block") ? plan.route.points : null
          }
          routeColor={facilityRoute ? FACILITY_META[facilityRoute.facility.type].color : undefined}
          activeGateId={facilityRoute ? undefined : plan?.route.gate.id}
          activeFacilityId={facilityTarget?.id}
          crowd={crowd}
          showCrowd={showCrowd}
          facilities={facilities}
          visibleFacilities={visibleFacilities}
          showLabels={mode === "overview" || mode === "block"}
          highlightBlock={mode !== "seat"}
          liveAction={liveAction}
          ruleDemo={activeDemo ? { demo: activeDemo, key: `${activeRule}-${ruleRun}` } : null}
          onRuleTick={onRuleTick}
          compact={embed}
          walkerRef={walker}
          onSeatClick={selectIndex}
          onReady={onReady}
        />
      </Canvas>

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-3 rounded-2xl bg-blush/90 px-4 py-2.5 shadow-xl backdrop-blur">
          {!embed && (
            <Link href={`/stadium/${spec.id}`} aria-label="Back to stadium" className="text-plum/60 hover:text-rose">
              <ArrowLeft size={18} />
            </Link>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg leading-tight text-plum">{spec.name}</p>
            <p className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-rose">
              {SPORT_LABEL[spec.sport]} · {spec.city} · 3D venue guide
            </p>
          </div>
        </div>
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {story && (
              <>
                <button
                  type="button"
                  onClick={() => setModal("why")}
                  title={`Why ${SPORT_LABEL[spec.sport]}?`}
                  className="flex items-center gap-1.5 rounded-full bg-blush/90 px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-plum shadow-lg hover:bg-white"
                >
                  <Sparkles size={12} className="text-rose" /> <span className="hidden sm:inline">Why {SPORT_LABEL[spec.sport]}?</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModal("history")}
                  title="History"
                  className="flex items-center gap-1.5 rounded-full bg-blush/90 px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-plum shadow-lg hover:bg-white"
                >
                  <History size={12} className="text-rose" /> <span className="hidden sm:inline">History</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModal("legends")}
                  title="Legends"
                  className="flex items-center gap-1.5 rounded-full bg-blush/90 px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-plum shadow-lg hover:bg-white"
                >
                  <Crown size={12} className="text-rose" /> <span className="hidden sm:inline">Legends</span>
                </button>
              </>
            )}
            <span className="group relative hidden items-center gap-1.5 rounded-full bg-blush/90 px-3 py-1.5 font-sans text-[10px] font-semibold text-plum shadow-lg lg:inline-flex">
              <Info size={12} className="text-rose" /> Estimated layout
              <span className="pointer-events-none absolute right-0 top-full mt-2 w-72 rounded-xl bg-plum p-3 text-[11px] font-normal leading-relaxed text-blush opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                {spec.source === "curated" ? "Stand names come from public sources. " : "This layout is generated from the stadium's sport and capacity. "}
                Rows, blocks, seat numbers and gate positions are modelled to match the capacity ({spec.capacity.toLocaleString("en-IN")}) — they are not official seating data.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setLiveAction((on) => !on)}
              title="Simulated players for a livelier view (not a real match)"
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider shadow-lg ${
                liveAction ? "bg-rose text-blush hover:bg-rose-soft" : "bg-blush/90 text-plum hover:bg-white"
              }`}
            >
              {liveAction ? <Pause size={12} /> : <Play size={12} />} <span className="hidden sm:inline">Match sim</span>
            </button>
            <button
              type="button"
              onClick={() => {
                rig.current?.stop();
                setActiveRule(null);
                goOverview();
              }}
              title="Overview"
              className="flex items-center gap-1.5 rounded-full bg-plum px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-blush shadow-lg hover:bg-rose"
            >
              <RotateCcw size={12} /> <span className="hidden sm:inline">Overview</span>
            </button>
          </div>

          {guide && guide.rulebook.length > 0 && (
            <div className="w-64">
              <button
                type="button"
                onClick={() => setRulebookOpen((o) => !o)}
                aria-expanded={rulebookOpen}
                className={`flex w-full items-center justify-between gap-2 rounded-full px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg transition-colors ${
                  rulebookOpen || activeRule ? "bg-plum text-blush" : "bg-blush/90 text-plum hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={13} className={rulebookOpen || activeRule ? "text-peach" : "text-rose"} /> Rulebook
                </span>
                <ChevronDown size={14} className={`transition-transform duration-300 ${rulebookOpen ? "rotate-180" : ""}`} />
              </button>
              <div className={`grid transition-all duration-500 ease-out ${rulebookOpen ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <ul className="space-y-1 rounded-2xl bg-blush/95 p-2 shadow-2xl backdrop-blur">
                    {guide.rulebook.map((rule, i) => (
                      <li key={rule.title}>
                        <button
                          type="button"
                          onClick={() => playRule(rule.title)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            activeRule === rule.title ? "bg-plum text-blush" : "text-plum hover:bg-white"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-sans text-[10px] font-bold ${
                              activeRule === rule.title ? "bg-rose text-blush" : "bg-rose/10 text-rose"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-sans text-xs font-semibold">{rule.title}</span>
                          <Play size={12} className="shrink-0 opacity-50" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Panel: side card on desktop, bottom sheet on mobile */}
      <aside
        className={`absolute inset-x-0 bottom-0 z-30 flex max-h-[58%] flex-col rounded-t-3xl bg-blush/95 shadow-2xl backdrop-blur transition-transform duration-500 md:inset-x-auto md:bottom-4 md:left-4 md:top-24 md:max-h-none md:w-[380px] md:translate-y-0 md:rounded-3xl ${
          sheetOpen ? "translate-y-0" : "translate-y-[calc(100%-3.5rem)]"
        }`}
      >
        <button type="button" onClick={() => setSheetOpen((o) => !o)} className="flex h-14 shrink-0 items-center justify-between px-5 md:hidden">
          <span className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-plum/60">
            {selected ? `${standName(selected.ref.stand)} · Row ${selected.ref.row} · Seat ${selected.ref.seat}` : "Find your seat"}
          </span>
          <ChevronDown size={18} className={`text-plum/50 transition-transform ${sheetOpen ? "" : "rotate-180"}`} />
        </button>

        <nav className="flex shrink-0 gap-1 px-4 pb-2 md:pt-4">
          {(
            [
              ["seat", "My seat", Ticket],
              ["gates", "Gates", DoorOpen],
              ["facilities", "Facilities", Layers],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                if (id === "gates") setShowCrowd(true);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 font-sans text-[10px] font-bold uppercase tracking-[0.15em] transition-colors ${
                tab === id ? "bg-plum text-blush" : "text-plum/60 hover:bg-plum/5"
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          {tab === "seat" && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  findPicked();
                }}
                className="space-y-3 pt-2"
              >
                <Select label="Stand" value={pick.stand} onChange={(v) => updatePick({ stand: v })}>
                  {layout.stands.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
                <div className="flex gap-2">
                  <Select label="Level" value={pick.level} onChange={(v) => updatePick({ level: Number(v) })}>
                    {pickLevels.map((t) => (
                      <option key={t.level} value={t.level}>
                        {t.level}
                      </option>
                    ))}
                  </Select>
                  <Select label="Block" value={pickBlock?.label ?? ""} onChange={(v) => updatePick({ block: v })}>
                    {pickBlocks.map((b) => (
                      <option key={b.label} value={b.label}>
                        {b.label}
                      </option>
                    ))}
                  </Select>
                  <Select label="Row" value={pick.row} onChange={(v) => updatePick({ row: Number(v) })}>
                    {pickBlock?.rows.map((_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </Select>
                  <Select label="Seat" value={pick.seat} onChange={(v) => updatePick({ seat: Number(v) })}>
                    {Array.from({ length: seatsInRow }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-plum py-3 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-blush hover:bg-rose"
                  >
                    <MapPin size={14} /> Find my seat
                  </button>
                  <button
                    type="button"
                    onClick={randomSeat}
                    title="Pick a random seat"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose/20 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-plum hover:border-rose"
                  >
                    <Shuffle size={14} /> Random
                  </button>
                </div>
                {notFound && <p className="font-sans text-xs text-rose">That seat doesn&apos;t exist in this venue. Check the block, row and seat number.</p>}
                <p className="font-sans text-[11px] text-plum/50">Tip: zoom in and click any seat in the stadium.</p>
              </form>

              {facilityRoute && <FacilityDirections route={facilityRoute} onWalk={walkToFacility} onClose={backToSeat} />}

              {selected && plan && !facilityRoute && (
                <div className="space-y-4 rounded-2xl border border-rose/10 bg-white/60 p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: standColor(selected.ref.stand) }} />
                    <div>
                      <p className="text-xl leading-tight text-plum">{standName(selected.ref.stand)}</p>
                      <p className="font-sans text-xs text-plum/60">
                        Level {selected.ref.level} · Block {selected.ref.block} · Row {selected.ref.row} · Seat {selected.ref.seat}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center font-sans">
                    <div className="rounded-xl bg-blush p-2">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-plum/50">Gate</p>
                      <p className="text-sm font-semibold text-plum">{plan.route.gate.name.replace("Gate ", "G")}</p>
                    </div>
                    <div className="rounded-xl bg-blush p-2">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-plum/50">Walk</p>
                      <p className="text-sm font-semibold text-plum">
                        {Math.round(plan.route.distance)} m · {Math.max(1, Math.round(plan.route.walkMinutes))}′
                      </p>
                    </div>
                    <div className="rounded-xl bg-blush p-2">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-plum/50">Queue*</p>
                      <p className="text-sm font-semibold text-plum">{Math.round(plan.gateWait)} min</p>
                    </div>
                  </div>

                  {plan.nearestGate && (
                    <p className="rounded-xl bg-[#f5c542]/20 p-2.5 font-sans text-[11px] leading-relaxed text-plum">
                      {plan.nearestGate.name} is closer but its queue is ~{Math.round(plan.nearestGate.wait)} min, so {plan.route.gate.name} gets you
                      seated about {Math.round(plan.nearestGate.totalMinutes - plan.totalMinutes)} min sooner.
                    </p>
                  )}

                  <ol className="space-y-2">
                    {plan.route.steps.map((step, i) => (
                      <li key={i} className="flex gap-3 font-sans text-[12px] leading-snug text-plum/80">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose text-[10px] font-bold text-blush">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>

                  <label className="flex cursor-pointer items-center gap-2 font-sans text-xs text-plum/70">
                    <input type="checkbox" checked={stepFree} onChange={(e) => setStepFree(e.target.checked)} className="accent-rose" />
                    <Accessibility size={14} /> Step-free route (accessible gates and lifts)
                  </label>

                  <div className="flex gap-2">
                    <ActionButton primary icon={Footprints} onClick={() => walkRoute(selected, plan.route.points)}>
                      Walk me there
                    </ActionButton>
                    <ActionButton icon={Eye} onClick={() => goSeatView(selected)}>
                      View from seat
                    </ActionButton>
                  </div>
                  {mode === "seat" && <p className="font-sans text-[11px] text-plum/50">Drag to look around from your seat.</p>}

                  {nearby.length > 0 && (
                    <div className="border-t border-rose/10 pt-3">
                      <p className="mb-2 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-plum/50">Nearest to your seat · tap for directions</p>
                      <FacilityList
                        routes={nearby.filter((r) => ["restroom", "food", "firstaid", "water"].includes(r.facility.type))}
                        activeId={facilityTarget?.id}
                        onPick={(r) => showFacilityRoute(r.facility)}
                      />
                    </div>
                  )}

                  {!embed && (
                    <button
                      type="button"
                      onClick={openQr}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-rose/30 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-rose hover:bg-rose/5"
                    >
                      <QrCode size={14} /> Send to InStadium app
                    </button>
                  )}
                  <p className="font-sans text-[10px] text-plum/40">*Queue times come from a crowd simulation, not live data.</p>
                </div>
              )}
            </div>
          )}

          {tab === "gates" && (
            <div className="space-y-4 pt-2">
              <div>
                <div className="mb-1 flex items-center justify-between font-sans text-xs text-plum/70">
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} /> Arriving {minutes === 0 ? "at the start" : `${minutes} min before the start`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={5}
                  value={120 - minutes}
                  onChange={(e) => setMinutes(120 - Number(e.target.value))}
                  className="w-full accent-rose"
                  aria-label="Minutes before the start"
                />
                <div className="flex justify-between font-sans text-[9px] uppercase tracking-wider text-plum/40">
                  <span>2 h before</span>
                  <span>Start</span>
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 font-sans text-xs text-plum/70">
                <input type="checkbox" checked={showCrowd} onChange={(e) => setShowCrowd(e.target.checked)} className="accent-rose" />
                <Users size={14} /> Colour gates by queue on the map
              </label>
              <ul className="space-y-2">
                {sortedCrowd.map((g, i) => {
                  const gate = spec.gates.find((x) => x.id === g.gateId)!;
                  return (
                    <li key={g.gateId}>
                      <button
                        type="button"
                        onClick={() => {
                          const [x, , z] = gatePosition(layout, gate);
                          const len = Math.hypot(x, z) || 1;
                          const back = Math.max(25, layout.radius * 0.35);
                          rig.current?.flyTo([x + (x / len) * back, back * 0.7, z + (z / len) * back], [x, 0, z]);
                          setMode("overview");
                        }}
                        className="flex w-full items-center justify-between rounded-xl bg-white/60 px-3 py-2.5 text-left hover:bg-white"
                      >
                        <span className="font-sans text-sm text-plum">
                          {g.name}
                          {g.accessible && <Accessibility size={12} className="ml-1 inline text-plum/50" />}
                          {i === 0 && <span className="ml-2 font-sans text-[9px] font-bold uppercase tracking-wider text-[#2f9e5b]">Quickest</span>}
                        </span>
                        <span className="flex items-center gap-2 font-sans text-[11px] text-plum/60">
                          {g.queue.toLocaleString("en-IN")} in queue
                          <Pill color={CROWD_COLORS[g.level]}>{Math.round(g.waitMinutes)} min</Pill>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="font-sans text-[10px] leading-relaxed text-plum/40">
                Simulated: fans head to the gate nearest their block, arrivals peak ~35 min before the start, and each turnstile lane clears ~12 people a minute. Not live data.
              </p>
            </div>
          )}

          {tab === "facilities" && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap gap-2">
                {(Object.keys(FACILITY_META) as FacilityType[]).map((type) => {
                  const meta = FACILITY_META[type];
                  const Icon = meta.icon;
                  const on = visibleFacilities.has(type);
                  const count = facilities.filter((f) => f.type === type).length;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleFacility(type)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-sans text-[11px] font-semibold transition-colors ${
                        on ? "border-transparent text-white" : "border-rose/20 bg-white/60 text-plum/70"
                      }`}
                      style={on ? { background: meta.color } : undefined}
                    >
                      <Icon size={13} /> {meta.label} ({count})
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <ActionButton icon={Layers} onClick={() => setVisibleFacilities(new Set(Object.keys(FACILITY_META) as FacilityType[]))}>
                  Show all
                </ActionButton>
                <ActionButton icon={X} onClick={() => setVisibleFacilities(new Set())}>
                  Hide all
                </ActionButton>
              </div>
              {facilityRoute && <FacilityDirections route={facilityRoute} onWalk={walkToFacility} onClose={backToSeat} />}
              {selected ? (
                <div>
                  <p className="mb-2 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-plum/50">
                    From your seat · {standName(selected.ref.stand)}, Row {selected.ref.row}
                  </p>
                  <FacilityList routes={nearby} activeId={facilityTarget?.id} onPick={(r) => showFacilityRoute(r.facility)} />
                </div>
              ) : (
                <p className="rounded-xl bg-white/60 p-3 font-sans text-[11px] leading-relaxed text-plum/60">
                  Pick your seat in the <b>My seat</b> tab to get walking directions from your seat to the nearest food court, restroom, first aid and more.
                </p>
              )}
              <p className="font-sans text-[10px] leading-relaxed text-plum/40">Facility locations are indicative and spaced around the concourse.</p>
            </div>
          )}
        </div>

        <footer className="shrink-0 border-t border-rose/10 px-5 py-3 font-sans text-[10px] text-plum/50">
          Model: {layout.totalSeats.toLocaleString("en-IN")} seats · {layout.blocks.length} blocks · {layout.tiers.length} level
          {layout.tiers.length > 1 ? "s" : ""} · capacity {spec.capacity.toLocaleString("en-IN")}
        </footer>
      </aside>

      {activeRule && activeDemo && (
        <div className="absolute inset-x-4 top-28 z-30 max-h-[45%] overflow-y-auto rounded-3xl bg-blush/95 p-5 shadow-2xl backdrop-blur animate-[fadeUp_0.4s_ease-out] md:inset-x-auto md:bottom-4 md:right-4 md:top-auto md:max-h-[60%] md:w-[420px]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-sans text-[9px] font-bold uppercase tracking-[0.3em] text-rose">Rulebook · {SPORT_LABEL[spec.sport]}</p>
              <p className="mt-1 text-2xl leading-tight text-plum">{activeRule}</p>
            </div>
            <button type="button" onClick={closeRule} aria-label="Close rule" className="rounded-full p-1 text-plum/40 hover:text-rose">
              <X size={18} />
            </button>
          </div>
          {activeRuleText && <p className="mt-2 font-sans text-xs leading-relaxed text-plum/70">{activeRuleText}</p>}
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-plum/10">
            <div className="h-full rounded-full bg-rose transition-[width] duration-100" style={{ width: `${Math.min(100, (ruleTime / activeDemo.duration) * 100)}%` }} />
          </div>
          <ol className="mt-4 space-y-2">
            {activeDemo.captions.map((c, i) => {
              const next = activeDemo.captions[i + 1]?.at ?? Infinity;
              const current = ruleTime >= c.at && ruleTime < next;
              const done = ruleTime >= next;
              return (
                <li key={i} className={`flex gap-3 rounded-xl p-2 transition-all duration-300 ${current ? "bg-white shadow" : ""}`}>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-sans text-[10px] font-bold ${
                      current || done ? "bg-rose text-blush" : "bg-plum/10 text-plum/50"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`font-sans text-[12px] leading-snug ${current ? "text-plum" : done ? "text-plum/60" : "text-plum/40"}`}>{c.text}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex gap-2">
            <ActionButton primary icon={RotateCcw} onClick={() => playRule(activeRule)}>
              Replay
            </ActionButton>
            <ActionButton icon={BookOpen} onClick={() => setRulebookOpen(true)}>
              Other rules
            </ActionButton>
          </div>
          <p className="mt-3 font-sans text-[10px] text-plum/40">Animated demonstration on this venue&apos;s field.</p>
        </div>
      )}

      {modal === "why" && story && guide && (
        <WhyModal
          sportId={spec.sport}
          sportName={SPORT_LABEL[spec.sport]}
          why={story.why}
          tags={guide.tags}
          videoUrl={guide.fullVideoGuide?.url}
          onClose={() => setModal(null)}
        />
      )}
      {(modal === "history" || modal === "legends") && story && (
        <StoryModal mode={modal} sportName={SPORT_LABEL[spec.sport]} history={story.history} legends={story.legends} onClose={() => setModal(null)} />
      )}

      {qr && selected && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-plum/60 p-6 backdrop-blur-sm" onClick={() => setQr(null)}>
          <div className="w-full max-w-sm rounded-3xl bg-blush p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-rose">Demo ticket</p>
            <p className="mt-1 text-2xl text-plum">Scan to add to your wallet</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="Ticket QR code" className="mx-auto my-4 w-60 rounded-xl" />
            <p className="font-sans text-xs text-plum/70">
              {standName(selected.ref.stand)} · Level {selected.ref.level} · Block {selected.ref.block} · Row {selected.ref.row} · Seat {selected.ref.seat}
            </p>
            {nextMatch && <p className="mt-1 font-sans text-xs text-plum/50">{nextMatch.teams}</p>}
            <p className="mt-3 font-sans text-[10px] text-plum/40">
              Scan with your phone camera or the InStadium app&apos;s scanner. It opens the app with this seat filled in. Not a real match ticket.
            </p>
            <button type="button" onClick={() => setQr(null)} className="mt-4 rounded-xl bg-plum px-6 py-2.5 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-blush">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
