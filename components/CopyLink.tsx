"use client";

import { useState } from "react";

/**
 * For phone visitors (these are Windows apps): share or copy the page link so
 * they can open it on their PC. Uses the phone's share sheet when it has one.
 */
export function CopyLink({ url, className = "" }: { url: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function onClick() {
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2200);
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setState("failed");
    }
  }

  return (
    <button type="button" onClick={onClick} className={`btn ${className}`}>
      {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed: use the address bar" : "Send this link to your PC"}
    </button>
  );
}
