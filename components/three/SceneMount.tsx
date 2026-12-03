"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { detectTier, type Tier } from "@/lib/scene";

/**
 * Milestones the loader reports. There are no model or texture downloads, so
 * real progress is: code chunk fetched → WebGL context up → shaders compiled.
 */
let reportChunk: () => void = () => {};

const Experience = dynamic(
  () =>
    import("./Experience").then((m) => {
      reportChunk();
      return m;
    }),
  { ssr: false },
);

/**
 * Mounts the WebGL scene behind the page — after first interaction, only on devices
 * that can run it, and never for visitors who prefer reduced motion. Page text
 * is server-rendered and does not wait for any of this.
 */
export function SceneMount() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Cheap checks only at mount. Probing WebGL creates a GPU context, which
    // is slow enough to show up in hydration, so that waits until start().
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    reportChunk = () => setProgress((p) => Math.max(p, 0.6));
    let started = false;
    // Real input only: "scroll" is left out because scripts (smooth scrolling,
    // restoring position) fire it without the visitor doing anything.
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;
    const start = () => {
      if (started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, start));
      const t = detectTier();
      if (t === "off") return;
      setTier(t);
      setProgress(0.15);
    };
    // The scene is ~1 MB of code plus shader compilation, so it must never
    // compete with first paint or with the page becoming interactive. It
    // starts on the visitor's first sign of life (moving the mouse, touching,
    // scrolling), or by itself once the page has been quiet for a few seconds.
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }));
    const timer = window.setTimeout(start, 6500);
    return () => {
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
    };
  }, []);

  const onReady = useCallback(() => {
    setProgress(1);
    // One more frame so the first rendered image is on screen before the fade.
    requestAnimationFrame(() => {
      setReady(true);
      document.documentElement.dataset.scene = "on";
    });
  }, []);

  useEffect(() => () => void delete document.documentElement.dataset.scene, []);

  if (!tier) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh transition-opacity duration-[1400ms] ease-out"
        style={{ opacity: ready ? 1 : 0 }}
      >
        <Experience tier={tier} onReady={onReady} />
      </div>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 left-1/2 z-[60] w-56 -translate-x-1/2 transition-opacity duration-700"
        style={{ opacity: ready ? 0 : 1 }}
      >
        <p className="kicker flex justify-between">
          <span>Entering orbit</span>
          <span className="tabular-nums">{Math.round(progress * 100)}%</span>
        </p>
        <div className="mt-2 h-px w-full bg-white/15">
          <div
            className="h-px origin-left transition-transform duration-500 ease-out"
            style={{ background: "var(--moonlight)", transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
    </>
  );
}
