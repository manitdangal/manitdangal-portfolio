"use client";

import { useState } from "react";
import { site } from "@/data/site";

/**
 * The address is assembled in the browser on click, so it is never present
 * in the static HTML that scrapers harvest.
 */
export function EmailReveal() {
  const [shown, setShown] = useState(false);
  const { user, domain } = site.email;
  if (!user || !domain) return null;
  const address = `${user}@${domain}`;

  return shown ? (
    <a href={`mailto:${address}`} className="btn btn-primary">
      {address}
    </a>
  ) : (
    <button type="button" className="btn btn-primary" onClick={() => setShown(true)}>
      Show my email address
    </button>
  );
}
