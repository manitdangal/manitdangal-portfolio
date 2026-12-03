/**
 * Shared, non-React state for the 3D scene. The DOM side (scroll, pointer)
 * writes here and the render loop reads it, so scrolling never re-renders React.
 */
export const sceneState = {
  /** Fractional index into STATIONS: 2.4 = 40% of the way from station 2 to 3. */
  station: 0,
  pointerX: 0,
  pointerY: 0,
  /** 0 while parked at a station, up to 1 mid-flight between worlds. */
  flight: 0,
  /** Set by pages that pin one station and need the subject on a given side. */
  sideOverride: null as number | null,
};

export type WorldName = "prism" | "circuit" | "farm" | "road" | "phones";

/** Worlds sit on a ring so the journey ends back at the prism. */
export const WORLDS: WorldName[] = ["prism", "circuit", "farm", "road", "phones"];
export const RING_RADIUS = 46;

export type Station = {
  name: string;
  world: WorldName;
  /** Camera position and look-at target in the world's local space. */
  pos: [number, number, number];
  look: [number, number, number];
  /** Where the subject sits on wide screens: 1 right, -1 left, 0 centre. */
  side: -1 | 0 | 1;
};

/**
 * Camera stops, in scroll order. A section in the DOM opts in with
 * `data-station="<name>"`; other pages pin one with `data-fixed-station`.
 */
export const STATIONS: Station[] = [
  { name: "hero", world: "prism", pos: [0, 0.2, 10.5], look: [0, 0, 0], side: 1 },
  { name: "about", world: "prism", pos: [-5.5, 1.8, 7], look: [0, 0, 0], side: -1 },
  { name: "skills", world: "circuit", pos: [7, 8.5, 12.5], look: [0.5, 0, 0], side: 1 },
  { name: "led", world: "circuit", pos: [-2.6, 2.3, 4.6], look: [-4.4, 1.5, -2.4], side: -1 },
  { name: "pump", world: "farm", pos: [1, 3.6, 15.5], look: [0.5, 1.2, 0], side: 1 },
  { name: "bus", world: "road", pos: [5.5, 5.2, 18], look: [1.2, 3.4, 2], side: -1 },
  { name: "clipproject", world: "phones", pos: [4.5, 0.8, 13.5], look: [0, 0, 0], side: 1 },
  { name: "clipping", world: "phones", pos: [-4, -0.3, 11], look: [0, 0, 0], side: -1 },
  { name: "contact", world: "prism", pos: [0, 0.4, 12.5], look: [0, 2.3, 0], side: 0 },
];

export const stationIndex = (name: string) => {
  const i = STATIONS.findIndex((s) => s.name === name);
  return i < 0 ? 0 : i;
};

export type Tier = "high" | "low";

/** Decide whether to run WebGL at all, and at what quality. */
export function detectTier(): Tier | "off" {
  if (typeof window === "undefined") return "off";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  try {
    const c = document.createElement("canvas");
    if (!c.getContext("webgl2")) return "off";
  } catch {
    return "off";
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "off";
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
  return small || coarse || weak ? "low" : "high";
}

/** Small deterministic PRNG so procedural layouts are identical every load. */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
