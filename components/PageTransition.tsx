"use client";

import { useLayoutEffect, useRef } from "react";

let hydrated = false;

/**
 * Animates a page in when you navigate to it inside the site. The first page
 * load is never animated, so it cannot delay the first paint.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (hydrated && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current?.classList.add("page-enter");
    }
    hydrated = true;
  }, []);
  return <div ref={ref}>{children}</div>;
}
