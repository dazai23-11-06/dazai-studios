"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef } from "react";
import { Container, EditorialGrid, Eyebrow } from "../layout/Primitives";

const HeroChromeSculpture = dynamic(
  () =>
    import("../three/HeroChromeSculpture").then(
      (mod) => mod.HeroChromeSculpture
    ),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-full w-full overflow-hidden rounded-full [mask-image:radial-gradient(closest-side,black_64%,transparent_100%)]">
        <Image
          src="/images/hero-chrome.jpg"
          alt="Abstract liquid-metal chrome 3D sculpture"
          fill
          priority
          sizes="(max-width: 640px) 296px, (max-width: 1024px) 384px, 34vw"
          className="object-cover object-center contrast-[1.06] brightness-[0.98]"
        />
      </div>
    ),
  }
);

/**
 * Full-viewport editorial hero featuring oversized typography,
 * a studio-lit abstract chrome 3D centerpiece, minimal CTA, and scroll indicator.
 */
export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse" || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      tiltRef.current.x = nx;
      tiltRef.current.y = ny;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${nx * -18}px, ${
          ny * -18
        }px, 0)`;
      }
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    tiltRef.current.x = 0;
    tiltRef.current.y = 0;

    if (glowRef.current) {
      glowRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  }, []);

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="DAZAI Studios Hero"
      className="lighting-ambient relative flex min-h-[100svh] flex-col justify-between overflow-x-clip pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12"
    >
      {/* Cinematic ambient studio key light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          ref={glowRef}
          className="motion-reduce:!transform-none absolute top-[10%] right-[-6%] h-[28rem] w-[28rem] rounded-full opacity-55 blur-[120px] transition-transform duration-700 ease-out sm:h-[40rem] sm:w-[40rem]"
          style={{
            background:
              "radial-gradient(circle, rgba(228,228,231,0.12) 0%, rgba(161,161,170,0.04) 45%, transparent 72%)",
          }}
        />
      </div>

      {/* Top Editorial Eyebrow */}
      <Container className="relative z-20">
        <div className="animate-hero-up" style={{ animationDelay: "80ms" }}>
          <Eyebrow index="00">DAZAI STUDIOS — CREATIVE DIRECTION</Eyebrow>
        </div>
      </Container>

      {/* Main Editorial Stage: Headline + Chrome 3D Sculpture */}
      <Container className="relative z-10 my-auto py-8 sm:py-10 lg:py-12">
        <EditorialGrid className="items-center gap-y-8 lg:gap-y-0">
          {/* Oversized Headline */}
          <div className="relative z-20 col-span-4 md:col-span-8 lg:col-span-7">
            <h1
              className="animate-hero-up type-hero uppercase tracking-[-0.045em]"
              style={{ animationDelay: "160ms" }}
            >
              <span className="block text-foreground">IDEAS</span>
              <span className="block text-foreground">INTO</span>
              <span className="text-chrome block">EXPERIENCES.</span>
            </h1>
          </div>

          {/* Abstract Chrome 3D Centerpiece — stacked on mobile/tablet, balanced right stage on desktop */}
          <div
            aria-hidden="true"
            className="animate-hero-visual pointer-events-none relative z-10 col-span-4 flex items-center justify-center md:col-span-8 lg:col-span-5 lg:justify-end"
            style={{ animationDelay: "220ms" }}
          >
            <div className="relative aspect-square w-full max-w-[18.5rem] sm:max-w-[24rem] lg:max-w-[30rem] xl:max-w-[34rem]">
              <HeroChromeSculpture tiltRef={tiltRef} />
            </div>
          </div>
        </EditorialGrid>
      </Container>

      {/* Bottom Supporting Statement, CTA & Scroll Indicator */}
      <Container className="relative z-20">
        <div className="border-t border-border-subtle pt-6 sm:pt-8">
          <EditorialGrid className="items-end gap-y-6">
            <div
              className="animate-hero-up col-span-4 flex flex-col items-start gap-5 md:col-span-6 lg:col-span-7"
              style={{ animationDelay: "300ms" }}
            >
              <p className="type-body-lg max-w-md text-secondary">
                An independent creative digital studio exploring the
                intersection of design, technology and creativity.
              </p>

              <Link
                href="/#capabilities"
                className="group relative inline-flex items-center gap-2.5 pb-1 font-mono text-xs uppercase tracking-[0.18em] text-foreground/90 transition-colors duration-300 hover:text-foreground focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
              >
                <span>Explore our capabilities</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-40 bg-border-strong transition-transform duration-300 ease-out group-hover:scale-x-100 group-hover:bg-foreground"
                />
              </Link>
            </div>

            <div
              className="animate-hero-up col-span-4 flex items-end justify-end md:col-span-2 lg:col-span-5"
              style={{ animationDelay: "380ms" }}
            >
              <Link
                href="/#studio"
                aria-label="Scroll to explore"
                className="group inline-flex items-center gap-3.5 text-muted transition-colors duration-300 hover:text-foreground focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
              >
                <span className="type-meta text-[11px] tracking-[0.2em]">
                  Scroll
                </span>
                <span
                  aria-hidden="true"
                  className="relative h-9 w-px overflow-hidden bg-border-subtle"
                >
                  <span className="animate-scroll-drop absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-foreground to-transparent" />
                </span>
              </Link>
            </div>
          </EditorialGrid>
        </div>
      </Container>
    </section>
  );
}
