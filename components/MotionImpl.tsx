"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sceneState, stationIndex } from "@/lib/scene";

/**
 * Wraps each word of a headline in a mask so it can rise into place. Nested
 * elements (the rainbow words) are treated as one unit. Text content, and so
 * what crawlers and screen readers get, is unchanged.
 */
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = "1";
  const wrap = (inner: Node) => {
    const mask = document.createElement("span");
    mask.className = "w";
    mask.appendChild(inner);
    return mask;
  };
  Array.from(el.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      (node.textContent ?? "").split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(" "));
          return;
        }
        const word = document.createElement("span");
        word.className = "wi";
        word.textContent = part;
        frag.appendChild(wrap(word));
      });
      node.replaceWith(frag);
    } else if (node instanceof HTMLElement) {
      const placeholder = document.createTextNode("");
      node.replaceWith(placeholder);
      node.classList.add("wi");
      placeholder.replaceWith(wrap(node));
    }
  });
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+<>#";

/**
 * Decodes a monospace label: characters resolve left to right out of random
 * glyphs. Monospace means the width never changes, so nothing shifts.
 */
function scramble(el: HTMLElement, duration = 800) {
  if (el.children.length) return;
  const text = el.dataset.text ?? el.textContent ?? "";
  el.dataset.text = text;
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const shown = Math.floor(p * text.length);
    let out = text.slice(0, shown);
    for (let i = shown; i < text.length; i++) out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = text;
  };
  requestAnimationFrame(tick);
}

/**
 * All page-level motion in one place: smooth scrolling, scroll reveals,
 * magnetic buttons, the cursor, and the scroll → camera-station mapping.
 * Everything here is skipped for visitors who prefer reduced motion, and the
 * page is fully readable without it.
 */
export default function MotionImpl() {
  const pathname = usePathname();
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progress = useRef<HTMLDivElement>(null);

  // ----- once: smooth scroll, pointer, cursor, magnetic buttons -----
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ anchors: { offset: -64 }, lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    let cleanupPointer = () => {};
    if (fine && ring.current && dot.current) {
      const r = ring.current;
      const d = dot.current;
      const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
      const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });
      const dx = gsap.quickTo(d, "x", { duration: 0.08 });
      const dy = gsap.quickTo(d, "y", { duration: 0.08 });
      let magnet: HTMLElement | null = null;

      const move = (e: PointerEvent) => {
        sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        sceneState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
        rx(e.clientX);
        ry(e.clientY);
        dx(e.clientX);
        dy(e.clientY);
        gsap.to([r, d], { opacity: 1, duration: 0.3, overwrite: "auto" });

        const target = e.target as Element | null;
        const interactive = target?.closest?.("a, button");
        gsap.to(r, { scale: interactive ? 1.9 : 1, duration: 0.3, overwrite: "auto" });

        // Cards: a soft light follows the cursor across the surface.
        const card = target?.closest?.<HTMLElement>(".card");
        if (card) {
          const c = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - c.left}px`);
          card.style.setProperty("--my", `${e.clientY - c.top}px`);
        }

        const btn = target?.closest?.<HTMLElement>(".btn") ?? null;
        if (magnet && magnet !== btn) {
          gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" });
        }
        magnet = btn;
        if (btn) {
          const b = btn.getBoundingClientRect();
          gsap.to(btn, {
            x: (e.clientX - (b.left + b.width / 2)) * 0.28,
            y: (e.clientY - (b.top + b.height / 2)) * 0.36,
            duration: 0.35,
            ease: "power3.out",
          });
        }
      };
      const leave = () => gsap.to([r, d], { opacity: 0, duration: 0.3 });
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      cleanupPointer = () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
      };
    }

    return () => {
      cleanupPointer();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // ----- per page: camera stations and scroll reveals -----
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const stations = Array.from(document.querySelectorAll<HTMLElement>("[data-station]"));
    const fixedEl = document.querySelector<HTMLElement>("[data-fixed-station]");
    const fixed = fixedEl?.dataset.fixedStation;
    sceneState.sideOverride = fixedEl?.dataset.sceneSide ? Number(fixedEl.dataset.sceneSide) : null;

    const journey = Array.from(document.querySelectorAll<HTMLElement>("[data-journey]"));
    const bar = progress.current;

    const update = () => {
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      }
      if (!stations.length) {
        sceneState.station = stationIndex(fixed ?? "about");
        return;
      }
      const y = window.innerHeight / 2;
      const centers = stations.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let i = 0;
      while (i < centers.length - 2 && centers[i + 1] <= y) i++;
      const a = stationIndex(stations[i].dataset.station!);
      const b = stationIndex(stations[Math.min(i + 1, stations.length - 1)].dataset.station!);
      const span = centers[i + 1] - centers[i] || 1;
      const f = Math.min(1, Math.max(0, (y - centers[i]) / span));
      sceneState.station = a + (b - a) * f;

      const current = stations[f > 0.5 ? Math.min(i + 1, stations.length - 1) : i].dataset.station;
      journey.forEach((el) => el.classList.toggle("is-active", el.dataset.journey === current));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    let ctx: gsap.Context | undefined;
    let io: IntersectionObserver | undefined;
    let cancelled = false;
    const timers: number[] = [];
    let offHero: (() => void) | undefined;

    if (!reduced) {
      if (!window.location.hash) lenisRef.current?.scrollTo(0, { immediate: true });
      gsap.registerPlugin(ScrollTrigger);

      const heads = Array.from(document.querySelectorAll<HTMLElement>("[data-split]"));
      const blocks = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
      const kidsOf = (el: Element) => Array.from(el.children).filter((k) => !k.hasAttribute("data-split"));

      // Setup runs as three short tasks instead of one long one, and hides
      // waiting content with a class (one style pass) rather than per-element
      // inline styles, so it never blocks the main thread for long.
      const steps = [
        // 1. write: wrap headline words in masks
        () => heads.forEach(splitWords),
        // 2. read once, then write: park everything below the fold
        () => {
          // Only content fully below the screen. Hiding something the visitor
          // can already see, then fading it back, reads as a flicker.
          const fold = window.innerHeight + 8;
          const waiting = [...heads, ...blocks].filter((el) => el.getBoundingClientRect().top >= fold);
          // Document order, so "everything above" is a simple index check.
          waiting.sort((x, y) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
          io = new IntersectionObserver(
            (entries) => {
              entries.forEach((e) => {
                if (!e.isIntersecting) return;
                const el = e.target as HTMLElement;
                io?.unobserve(el);
                // Anything still parked above this block was skipped by a jump
                // (End key, fast fling): show it as-is, it is off screen anyway.
                for (const above of waiting) {
                  if (above === el) break;
                  if (above.classList.contains("is-waiting")) {
                    above.classList.remove("is-waiting");
                    io?.unobserve(above);
                  }
                }
                // Un-park first: otherwise GSAP reads the parked CSS transform
                // as a base offset and the content finishes out of place.
                el.classList.remove("is-waiting");
                if (el.hasAttribute("data-split")) {
                  gsap.fromTo(
                    el.querySelectorAll(".wi"),
                    { yPercent: 118, y: 0, rotate: 4 },
                    { yPercent: 0, y: 0, rotate: 0, duration: 1.1, stagger: 0.07, ease: "power4.out" },
                  );
                } else {
                  kidsOf(el).forEach((k) => k.classList.contains("kicker") && scramble(k as HTMLElement));
                  gsap.fromTo(
                    kidsOf(el),
                    { opacity: 0, y: 44 },
                    { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: "power3.out" },
                  );
                }
              });
            },
            // The large top margin is a safety net: a fast fling that jumps past
            // a block between two frames still counts as "seen" and reveals it.
            { rootMargin: "300% 0px -16% 0px" },
          );
          waiting.forEach((el) => {
            el.classList.add("is-waiting");
            io!.observe(el);
          });
        },
        // 3. kinetic type strips drift sideways with the scroll
        () => {
          ctx = gsap.context(() => {
            gsap.utils.toArray<HTMLElement>(".marquee-track").forEach((el, n) => {
              gsap.fromTo(
                el,
                { xPercent: n % 2 ? -30 : 0 },
                { xPercent: n % 2 ? 0 : -30, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
              );
            });
          });
        },
        // 4. hero: give the name block depth
        () => {
          const hero = document.querySelector<HTMLElement>('[data-station="hero"]');
          if (!hero) return;
          // (The hero label is not decoded: it is the page's main paint on
          // phones, and rewriting it would push that measurement back.)
          if (!window.matchMedia("(pointer: fine)").matches) return;
          const name = hero.querySelector<HTMLElement>("h1");
          const rest = hero.querySelector<HTMLElement>("h1 + div");
          if (!name) return;
          // Set up on the first mouse move, not at load: a 3D transform on the
          // big animated name is costly to paint and should not slow the start.
          let ry: gsap.QuickToFunc, rx: gsap.QuickToFunc, nx: gsap.QuickToFunc;
          let tx: gsap.QuickToFunc | null = null;
          let ty: gsap.QuickToFunc | null = null;
          let ready = false;
          const onMove = (e: PointerEvent) => {
            if (!ready) {
              ready = true;
              gsap.set(name, { transformPerspective: 900, transformOrigin: "30% 50%" });
              ry = gsap.quickTo(name, "rotateY", { duration: 0.9, ease: "power3" });
              rx = gsap.quickTo(name, "rotateX", { duration: 0.9, ease: "power3" });
              nx = gsap.quickTo(name, "x", { duration: 0.9, ease: "power3" });
              if (rest) {
                tx = gsap.quickTo(rest, "x", { duration: 1.1, ease: "power3" });
                ty = gsap.quickTo(rest, "y", { duration: 1.1, ease: "power3" });
              }
            }
            const px = (e.clientX / window.innerWidth) * 2 - 1;
            const py = (e.clientY / window.innerHeight) * 2 - 1;
            ry(px * 9);
            rx(-py * 6);
            nx(px * 14);
            tx?.(px * 6);
            ty?.(py * 4);
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          offHero = () => {
            window.removeEventListener("pointermove", onMove);
            gsap.set([name, rest].filter(Boolean), { clearProps: "transform" });
          };
        },
      ];
      const run = (n: number) => {
        if (cancelled || n >= steps.length) return;
        steps[n]();
        timers.push(window.setTimeout(() => run(n + 1), 60));
      };
      timers.push(window.setTimeout(() => run(0), 0));
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      offHero?.();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      io?.disconnect();
      document.querySelectorAll(".is-waiting").forEach((el) => el.classList.remove("is-waiting"));
      ctx?.revert();
    };
  }, [pathname]);

  return (
    <>
      <div ref={progress} aria-hidden="true" className="scroll-progress" />
      <div ref={ring} aria-hidden="true" className="cursor-ring" />
      <div ref={dot} aria-hidden="true" className="cursor-dot" />
    </>
  );
}
