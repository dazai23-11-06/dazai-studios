"use client";

import { useEffect, useState } from "react";
import FluxLines from "../FluxLines";

const DAZAI_FLUX_COLORS = ["#52525b", "#a1a1aa", "#f4f4f5"];

/**
 * Site-wide fixed FluxLines background rendering continuous, subtle
 * silver-white metallic threads across all sections and screen sizes.
 */
export function SiteFluxBackground() {
  const [useCanvas, setUseCanvas] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      setIsMobile(mobileQuery.matches);
      if (motionQuery.matches) {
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
          scale={isMobile ? 0.95 : 1.15}
          turbulence={0.65}
          fluidity={0.15}
          rimWidth={0.22}
          sharpness={2.6}
          shimmer={0.4}
          glow={0.9}
          lineWidth={0.7}
          opacity={0.34}
          flowDirection="right"
          mouseInteraction={!isMobile}
          mouseStrength={0.75}
          mouseRadius={0.32}
          mouseDampening={0.18}
          clickSwirl={false}
          dpr={isMobile ? 1 : 1.35}
          className="h-full w-full"
        />
      ) : (
        /* Graceful fallback for prefers-reduced-motion or non-WebGL2 devices */
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 62% 38%, rgba(228,228,231,0.07) 0%, rgba(113,113,122,0.025) 45%, transparent 75%)",
          }}
        />
      )}
    </div>
  );
}
