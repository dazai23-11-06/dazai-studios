"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { Footer } from "../layout/Footer";
import { Header } from "../layout/Header";
import {
  Container,
  EditorialGrid,
  Eyebrow,
  Section,
} from "../layout/Primitives";
import { ApproachSection } from "../sections/ApproachSection";
import { CapabilitiesSection } from "../sections/CapabilitiesSection";
import { ContactSection } from "../sections/ContactSection";
import TechText from "../TechText";
import { createInitialRigState } from "../three/studioSceneRig";

const StudioCanvas = dynamic(
  () => import("../three/StudioCanvas").then((mod) => mod.StudioCanvas),
  { ssr: false }
);

const SiteFluxBackground = dynamic(
  () =>
    import("../backgrounds/SiteFluxBackground").then(
      (mod) => mod.SiteFluxBackground
    ),
  { ssr: false }
);

/**
 * Orchestrates the persistent 3D WebGL environment, site-wide FluxLines,
 * and GSAP ScrollTrigger choreography for Chapter 01 (Hero) -> Chapter 02 (About).
 */
export function ImmersiveHomepage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef(createInitialRigState());

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "mouse") return;
      rigRef.current.pointerX = event.clientX / window.innerWidth - 0.5;
      rigRef.current.pointerY = event.clientY / window.innerHeight - 0.5;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    rigRef.current.pointerX = 0;
    rigRef.current.pointerY = 0;
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        // Chapter 01: Brisk, coordinated entrance after atmosphere establishes
        const introTl = gsap.timeline({
          delay: 0.14,
          defaults: { ease: "power3.out" },
        });

        introTl
          .fromTo(
            ".studio-wordmark",
            { y: -8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55 }
          )
          .fromTo(
            ".hero-eyebrow",
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5 },
            "-=0.35"
          )
          .fromTo(
            ".hero-meta",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.08 },
            "-=0.15"
          );

        // Chapter 02: Reveal About headline after Hero sculpture has exited cleanly
        const aboutTl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: "#studio",
            start: "top 62%",
            once: true,
          },
        });

        aboutTl
          .fromTo(
            ".about-eyebrow",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6 }
          )
          .fromTo(
            ".about-word",
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.12,
            },
            "-=0.3"
          )
          .fromTo(
            ".about-stagger",
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, stagger: 0.1 },
            "-=0.45"
          );
      }

      // Subtle scroll-linked camera dolly-in within the Hero section
      ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        end: "bottom 40%",
        scrub: prefersReducedMotion ? false : 0.9,
        onUpdate: (self) => {
          rigRef.current.heroDolly = self.progress;
        },
      });

      // Complete Hero -> About 3D handoff before About headline reaches upper viewport
      ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        endTrigger: "#studio",
        end: "top 35%",
        scrub: prefersReducedMotion ? false : 0.75,
        onUpdate: (self) => {
          rigRef.current.heroToAbout = self.progress;
        },
      });

      // Chapter 02 -> Chapter 03 (Capability 01) transition
      ScrollTrigger.create({
        trigger: "#studio",
        start: "center center",
        end: "bottom 25%",
        scrub: prefersReducedMotion ? false : 0.8,
        onUpdate: (self) => {
          rigRef.current.aboutExit = self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: "#capabilities",
        start: "top 85%",
        endTrigger: "#capability-01",
        end: "top 35%",
        scrub: prefersReducedMotion ? false : 0.75,
        onUpdate: (self) => {
          rigRef.current.capabilitiesProgress = self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: "#capability-01",
        start: "center center",
        endTrigger: "#capability-02",
        end: "top 35%",
        scrub: prefersReducedMotion ? false : 0.75,
        onUpdate: (self) => {
          rigRef.current.capabilitiesProgress = 1 + self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: "#capability-02",
        start: "center center",
        endTrigger: "#capability-03",
        end: "top 35%",
        scrub: prefersReducedMotion ? false : 0.75,
        onUpdate: (self) => {
          rigRef.current.capabilitiesProgress = 2 + self.progress;
        },
      });

      // Fade 3D layer cleanly after Capability 03 before entering Approach
      if (canvasLayerRef.current) {
        gsap.to(canvasLayerRef.current, {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#capability-03",
            start: "bottom 75%",
            end: "bottom 25%",
            scrub: true,
          },
        });
      }

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={pageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-full flex-1 flex-col bg-background text-foreground"
    >
      {/* Site-wide continuous FluxLines background (z-0, behind Three.js canvas & all sections) */}
      <SiteFluxBackground />

      {/* Persistent 3D Environment Layer (z-10, above FluxLines, below foreground text) */}
      <div
        ref={canvasLayerRef}
        className="pointer-events-none fixed inset-0 z-10"
      >
        <StudioCanvas rigRef={rigRef} />
      </div>

      <Header />

      <main className="relative z-20 flex-1">
        {/* CHAPTER 01 — INTRODUCTION (HERO) */}
        <section
          id="hero"
          aria-label="DAZAI Studios Hero"
          className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12"
        >
          {/* Left-side readability gradient behind hero typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-background/85 via-background/45 to-transparent lg:w-[55%]"
          />

          <Container className="relative z-20">
            <div className="hero-eyebrow">
              <Eyebrow index="00">DAZAI STUDIOS — CREATIVE DIRECTION</Eyebrow>
            </div>
          </Container>

          <Container className="relative z-20 my-auto py-8 sm:py-10 lg:py-12">
            <EditorialGrid className="items-center gap-y-8 lg:gap-y-0">
              <div className="col-span-4 md:col-span-8 lg:col-span-7">
                <h1 className="w-full" aria-label="IDEAS INTO EXPERIENCES.">
                  <span className="sr-only">IDEAS INTO EXPERIENCES.</span>
                  <div
                    aria-hidden="true"
                    className="-ml-[4%] flex w-[104%] flex-col gap-0.5 sm:gap-1"
                  >
                    {(
                      [
                        {
                          text: "Ideas",
                          fontClass: "font-sans",
                          weight: 600,
                          tracking: -0.035,
                          color: "#f4f4f5",
                          duration: 1.35,
                        },
                        {
                          text: "into",
                          fontClass: "font-display",
                          weight: 400,
                          tracking: -0.02,
                          color: "#9a9aa3",
                          duration: 1.5,
                        },
                        {
                          text: "Experiences.",
                          fontClass: "font-display",
                          weight: 400,
                          tracking: -0.025,
                          color: "#e4e4e7",
                          duration: 1.75,
                        },
                      ] as const
                    ).map((line) => (
                      <div
                        key={line.text}
                        className={`${line.fontClass} h-[3.4rem] w-full sm:h-[4.6rem] lg:h-[5.8rem]`}
                      >
                        <TechText
                          text={line.text}
                          fontWeight={line.weight}
                          fontSize={108}
                          letterSpacing={line.tracking}
                          color={line.color}
                          accentColor="#ffffff"
                          align="left"
                          intro="assemble"
                          introDuration={line.duration}
                          speed={1}
                          specks={0}
                          reveal="off"
                          reach={0}
                          lineStyle="solid"
                          strokeWidth={1.1}
                          labels={false}
                          guides={false}
                          selection={false}
                          draggable={false}
                          sweep={false}
                          clickKick={false}
                        />
                      </div>
                    ))}
                  </div>
                </h1>
              </div>

              {/* Open spatial stage framing the persistent 3D chrome sculpture */}
              <div
                aria-hidden="true"
                className="col-span-4 min-h-[15rem] sm:min-h-[18rem] md:col-span-8 lg:col-span-5 lg:min-h-[26rem]"
              />
            </EditorialGrid>
          </Container>

          <Container className="relative z-20">
            <div className="border-t border-border-subtle pt-6 sm:pt-8">
              <EditorialGrid className="items-end gap-y-6">
                <div className="hero-meta col-span-4 flex flex-col items-start gap-6 md:col-span-6 lg:col-span-7">
                  <p className="type-body-lg max-w-[30rem] text-foreground/80">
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

                <div className="hero-meta col-span-4 flex items-end justify-end md:col-span-2 lg:col-span-5">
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

        {/* CHAPTER 02 — ABOUT DAZAI */}
        <Section
          id="studio"
          bordered
          spacing="spacious"
          className="min-h-[92svh] scroll-mt-20"
        >
          {/* Right-side readability gradient scrim for About copy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full bg-gradient-to-l from-background/75 via-background/35 to-transparent lg:w-[58%]"
          />

          <Container className="relative z-10">
            <div className="about-eyebrow">
              <Eyebrow index="01">About</Eyebrow>
            </div>

            <EditorialGrid className="mt-8 sm:mt-12">
              <div className="col-span-4 md:col-span-8 lg:col-span-10">
                <h2 className="type-display">
                  <span className="about-word block font-sans font-medium tracking-[-0.03em] text-foreground">
                    We turn ideas into
                  </span>
                  <span className="about-word font-display italic text-chrome block text-[1.12em] font-normal">
                    digital realities.
                  </span>
                </h2>
              </div>
            </EditorialGrid>

            <EditorialGrid className="mt-16 items-end gap-y-12 sm:mt-20 lg:mt-24 lg:min-h-[20rem]">
              {/* Open spatial stage for the Chapter 02 3D sculpture */}
              <div
                aria-hidden="true"
                className="col-span-4 min-h-[12rem] md:col-span-8 lg:col-span-5 lg:min-h-[18rem]"
              />

              {/* Asymmetric editorial studio introduction */}
              <div className="col-span-4 flex flex-col gap-6 md:col-span-7 lg:col-span-5 lg:col-start-8">
                <p className="about-stagger font-display italic text-2xl leading-snug text-foreground/90 sm:text-[1.75rem]">
                  Independent creative digital studio.
                </p>
                <p className="about-stagger max-w-[32rem] font-sans text-[1.0625rem] leading-[1.8] text-foreground/80 sm:text-[1.125rem]">
                  DAZAI Studios is an independent creative digital studio
                  exploring the intersection of design, technology and
                  creativity. We approach every idea with curiosity, intention
                  and a focus on meaningful digital experiences.
                </p>
              </div>
            </EditorialGrid>
          </Container>
        </Section>

        {/* Capabilities (01 has transparent 3D stage; 02-03 & lower sections keep readable backing) */}
        <div className="relative">
          <CapabilitiesSection rigRef={rigRef} />
        </div>
        <div className="relative bg-background/50">
          <ApproachSection />
        </div>
        <div className="relative bg-background/65">
          <ContactSection />
        </div>
      </main>

      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}
