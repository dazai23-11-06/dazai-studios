"use client";

import { useEffect, useState, type RefObject } from "react";
import {
  Container,
  EditorialGrid,
  Eyebrow,
  Hairline,
  Section,
} from "../layout/Primitives";
import type { ScrollRigState } from "../three/studioSceneRig";
import { Reveal } from "../ui/Reveal";

interface CapabilityItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  align: "left" | "right";
  services: readonly string[];
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    id: "capability-01",
    number: "01",
    tag: "DISCIPLINE // 01",
    title: "DIGITAL DEVELOPMENT",
    description:
      "Websites, e-commerce experiences, responsive interfaces and web applications.",
    align: "left",
    services: [
      "Website Design & Development",
      "E-commerce Experiences",
      "Responsive Web Applications",
      "Frontend Development",
    ],
  },
  {
    id: "capability-02",
    number: "02",
    tag: "DISCIPLINE // 02",
    title: "CREATIVE DESIGN",
    description:
      "UI/UX design, brand identity, visual systems and digital art direction.",
    align: "right",
    services: [
      "UI/UX Design",
      "Brand Identity",
      "Visual Systems",
      "Digital Art Direction",
    ],
  },
  {
    id: "capability-03",
    number: "03",
    tag: "DISCIPLINE // 03",
    title: "CREATIVE TECHNOLOGY",
    description:
      "3D experimentation, interactive experiences, Unreal Engine and creative coding.",
    align: "left",
    services: [
      "3D Visualisation",
      "Interactive Experiences",
      "Unreal Engine",
      "Creative Coding",
    ],
  },
];

/**
 * Section 03 — Capabilities: Interactive 3D spatial chapters with
 * scroll-synchronized active indicator and keyboard/mouse/touch selection.
 */
export function CapabilitiesSection({
  rigRef,
}: {
  rigRef?: RefObject<ScrollRigState>;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const elements = CAPABILITIES.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = CAPABILITIES.findIndex((c) => c.id === entry.target.id);
            if (idx !== -1) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0.05 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleHover = (index: number | null) => {
    if (rigRef) {
      rigRef.current.hoveredCapability = index;
    }
  };

  const handleSelect = (idx: number, id: string) => {
    setActiveIndex(idx);
    if (rigRef) {
      rigRef.current.activeCapability = idx;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <Section
      id="capabilities"
      bordered
      spacing="default"
      className="scroll-mt-20"
    >
      <Container>
        <Reveal>
          <Eyebrow index="02">Capabilities</Eyebrow>
        </Reveal>

        <EditorialGrid className="mt-8 items-end gap-y-8 sm:mt-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-6">
            <Reveal delay={80}>
              <h2 className="type-display uppercase">
                <span className="text-foreground">WHAT WE </span>
                <span className="text-chrome">DO.</span>
              </h2>
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8">
            <Reveal delay={140}>
              <p className="type-body-lg max-w-md text-secondary">
                From the first idea to the final experience, we bring design and
                technology together to create meaningful digital work.
              </p>
            </Reveal>
          </div>
        </EditorialGrid>

        {/* Subtle Interactive Capability Selector & Active Indicator */}
        <nav
          aria-label="Capabilities selector"
          className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-border-subtle pt-6"
        >
          {CAPABILITIES.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={item.number}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelect(idx, item.id)}
                onMouseEnter={() => handleHover(idx)}
                onMouseLeave={() => handleHover(null)}
                className={`group relative flex items-center gap-2.5 pb-1.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors duration-300 focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4 ${
                  isActive
                    ? "text-foreground"
                    : "text-muted hover:text-secondary"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? "scale-125 bg-foreground"
                      : "bg-muted group-hover:bg-secondary"
                  }`}
                />
                <span>
                  {item.number} — {item.title}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-px bg-foreground transition-transform duration-300 ease-out ${
                    isActive
                      ? "scale-x-100"
                      : "origin-left scale-x-0 group-hover:scale-x-50"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <Hairline className="mt-6" />

        {/* Three Spatial 3D Capability Chapters */}
        <div>
          {CAPABILITIES.map((item, idx) => {
            const isRight = item.align === "right";
            const isActive = activeIndex === idx;

            return (
              <article
                key={item.number}
                id={item.id}
                onPointerEnter={() => handleHover(idx)}
                onPointerLeave={() => handleHover(null)}
                onFocus={() => handleHover(idx)}
                onBlur={() => handleHover(null)}
                className="group relative border-b border-border-strong/35 py-12 sm:py-16 lg:min-h-[68svh] lg:py-20"
              >
                {/* Directional readability scrim behind text column only */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 w-full lg:w-[58%] ${
                    isRight
                      ? "right-0 bg-gradient-to-l from-background/90 via-background/60 to-transparent"
                      : "left-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent"
                  }`}
                />

                <EditorialGrid className="relative z-10 items-center gap-y-10">
                  {/* Text & Services Column */}
                  <div
                    className={`col-span-4 flex flex-col gap-7 md:col-span-8 lg:col-span-6 ${
                      isRight ? "lg:order-2 lg:col-start-7" : ""
                    }`}
                  >
                    <Reveal>
                      <div className="flex items-baseline justify-between gap-4 border-b border-border-subtle pb-5">
                        <span
                          className={`font-display text-6xl leading-none font-bold tracking-tighter transition-colors duration-500 sm:text-7xl lg:text-8xl ${
                            isActive
                              ? "text-foreground"
                              : "text-muted group-hover:text-foreground"
                          }`}
                        >
                          {item.number}
                        </span>

                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full transition-all duration-500 ${
                              isActive
                                ? "scale-125 opacity-100"
                                : "opacity-55 group-hover:scale-125 group-hover:opacity-100"
                            }`}
                            style={{
                              background:
                                "radial-gradient(circle at 32% 32%, #ffffff 0%, #a1a1aa 48%, #27272a 100%)",
                            }}
                          />
                          <span className="type-meta text-[10px] text-secondary transition-colors duration-300 group-hover:text-foreground">
                            {isActive ? `${item.tag} · ACTIVE` : item.tag}
                          </span>
                        </div>
                      </div>
                    </Reveal>

                    <Reveal delay={80}>
                      <div className="flex flex-col gap-3">
                        <h3 className="font-display text-3xl leading-[1.06] font-semibold tracking-[-0.02em] uppercase text-foreground transition-transform duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none group-hover:translate-x-1.5 sm:text-4xl lg:text-[2.75rem]">
                          {item.title}
                        </h3>
                        <p className="type-body-lg max-w-md text-secondary">
                          {item.description}
                        </p>
                      </div>
                    </Reveal>

                    <Reveal delay={140}>
                      <ul className="divide-y divide-border-subtle border-t border-b border-border-subtle">
                        {item.services.map((service, serviceIdx) => (
                          <li
                            key={service}
                            className="flex items-center justify-between gap-4 py-3.5 text-foreground/95 transition-colors duration-300 group-hover:text-foreground"
                          >
                            <span className="text-[15px] leading-snug sm:text-base">
                              {service}
                            </span>
                            <span className="type-meta text-[10px] text-secondary/80">
                              {item.number}.{serviceIdx + 1}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  </div>

                  {/* Open Spatial Stage for the Corresponding 3D Sculpture */}
                  <div
                    aria-hidden="true"
                    className={`col-span-4 min-h-[15rem] sm:min-h-[18rem] md:col-span-8 lg:col-span-6 lg:min-h-[24rem] ${
                      isRight ? "lg:order-1" : ""
                    }`}
                  />
                </EditorialGrid>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
