"use client";

import { useEffect, useState } from "react";
import FluxLines from "../FluxLines";

const DAZAI_FLUX_COLORS = ["#3f3f46", "#a1a1aa", "#f4f4f5"];

/**
 * Site-wide fixed FluxLines background covering the entire scrollable
 * DAZAI Studios experience with mobile and reduced-motion fallbacks.
 */
export function SiteFluxBackground() {
  const [useCanvas, setUseCanvas] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      if (mobileQuery.matches || motionQuery.matches) {
        setUseCanvas(false);
        return;
      }

      try {
        const probe = document.createElement("canvas");
        setUseCanvas(Boolean(probe.getContext("webgl2")));
      } catch {
        setUseCanvas(false);
      }
    };

    const frame = requestAnimationFrame(evaluate);
    mobileQuery.addEventListener("change", evaluate);
    motionQuery.addEventListener("change", evaluate);

    return () => {
      cancelAnimationFrame(frame);
      mobileQuery.removeEventListener("change", evaluate);
      motionQuery.removeEventListener("change", evaluate);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
    >
      {useCanvas ? (
        <FluxLines
          colors={DAZAI_FLUX_COLORS}
          transparent={false}
          backgroundColor="#050506"
          speed={0.22}
          scale={0.42}
          turbulence={0.55}
          fluidity={0.22}
          rimWidth={0.21}
          sharpness={2.8}
          shimmer={0.65}
          glow={1.3}
          lineWidth={0.55}
          opacity={0.32}
          flowDirection="right"
          mouseInteraction
          mouseStrength={0.75}
          mouseRadius={0.32}
          mouseDampening={0.18}
          clickSwirl={false}
          dpr={1.5}
          className="h-full w-full"
        />
      ) : (
        /* Lightweight mobile / reduced-motion fallback */
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 62% 38%, rgba(228,228,231,0.08) 0%, rgba(113,113,122,0.03) 45%, transparent 75%)",
          }}
        />
      )}
    </div>
  );
}
