"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { useTheme } from "next-themes";

/** The websites' ids in Seabird. Public by design: they stand in every tag. */
const SITES = {
  portfolio: "14fa01a30e3d7f0b",
  remjobs: "794a3baa5bfd67d6",
} as const;

/** Another address only for a local preview. */
const SCRIPT =
  process.env.NEXT_PUBLIC_SEABIRD_LIVE ?? "https://tryseabird.com/js/live.js";

// Seabird's own visitor widget, as any website can paste it. The script draws
// it around the link once it is nearly on screen. Switched off in Seabird
// (Settings, Visitor widget) or out of reach, the plain link stays. The link is
// in the server's HTML and followed: never add nofollow.
function LiveWidget({
  site,
  look,
  views = false,
  theme,
  className,
}: {
  site: keyof typeof SITES;
  look: "graph" | "small";
  /** The graph counts page views instead of visitors. */
  views?: boolean;
  /** Fixed colours, for a band that is always dark. Otherwise the page's. */
  theme?: "light" | "dark";
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const shown = theme ?? (mounted && resolvedTheme === "dark" ? "dark" : "light");

  return (
    <div className={className}>
      {/* A new box for a new theme: the script reads the attributes once. */}
      <div
        key={shown}
        data-seabird={look}
        data-site={SITES[site]}
        data-count={views ? "views" : undefined}
        data-theme={shown}
        className={look === "graph" ? "max-w-none" : undefined}
      >
        <a href="https://tryseabird.com" target="_blank" rel="noopener">
          Seabird
        </a>
      </div>
      <Script src={SCRIPT} strategy="lazyOnload" />
    </div>
  );
}

export default LiveWidget;
