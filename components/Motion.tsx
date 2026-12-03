"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const MotionImpl = dynamic(() => import("./MotionImpl"), { ssr: false });

/**
 * Loads the animation layer (GSAP, Lenis, cursor, scroll reveals) once the
 * browser is idle, so none of it is in the bundle that hydrates the page.
 */
export function Motion() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const start = () => setOn(true);
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(start, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 400);
    return () => clearTimeout(id);
  }, []);

  return on ? <MotionImpl /> : null;
}
