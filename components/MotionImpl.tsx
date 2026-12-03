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
          const fold = window.innerHeight * 0.85;
          const waiting = [...heads, ...blocks].filter((el) => el.getBoundingClientRect().top >= fold);
          io = new IntersectionObserver(
            (entries) => {
              entries.forEach((e) => {
                if (!e.isIntersecting) return;
                const el = e.target as HTMLElement;
                io?.unobserve(el);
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
                  gsap.fromTo(
                    kidsOf(el),
                    { opacity: 0, y: 44 },
                    { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: "power3.out" },
                  );
                }
              });
            },
            { rootMargin: "0px 0px -16% 0px" },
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
