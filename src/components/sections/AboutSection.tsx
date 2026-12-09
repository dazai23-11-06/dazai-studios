"use client";

import dynamic from "next/dynamic";
import {
  Container,
  EditorialGrid,
  Eyebrow,
  Hairline,
  Section,
} from "../layout/Primitives";
import { Reveal } from "../ui/Reveal";

const AboutChromeVisual = dynamic(
  () =>
    import("../three/AboutChromeVisual").then((mod) => mod.AboutChromeVisual),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-full w-full"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(228,228,231,0.06) 0%, rgba(12,12,14,0) 68%)",
        }}
      />
    ),
  }
);

const STUDIO_NOTES = [
  { label: "01.01 // Focus", value: "Design, Technology & Creativity" },
  { label: "01.02 // Practice", value: "Independent Creative Digital Studio" },
] as const;

/**
 * Section 02 — About DAZAI: Asymmetric editorial statement paired with
 * an isolated kinetic metallic 3D installation.
 */
export function AboutSection() {
  return (
    <Section id="studio" bordered spacing="spacious" className="scroll-mt-20">
      <Container>
        <Reveal>
          <Eyebrow index="01">About DAZAI</Eyebrow>
        </Reveal>

        <EditorialGrid className="mt-8 sm:mt-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-11">
            <Reveal delay={80}>
              <h2 className="type-display uppercase">
                <span className="block text-foreground">WE TURN IDEAS INTO</span>
                <span className="text-chrome block">DIGITAL REALITIES.</span>
              </h2>
            </Reveal>
          </div>
        </EditorialGrid>

        <Hairline className="my-[var(--space-block)]" />

        <EditorialGrid className="items-center gap-y-12 lg:gap-y-0">
          {/* Abstract Metallic 3D Installation Stage */}
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <Reveal delay={140}>
              <figure
                aria-label="Abstract kinetic chrome 3D installation"
                className="relative aspect-[4/3] w-full overflow-hidden border border-border-subtle bg-elevated/40"
              >
                {/* Subtle studio ambient radial light */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 48%, rgba(228,228,231,0.07) 0%, rgba(12,12,14,0) 68%)",
                  }}
                />

                {/* Isolated 3D Visual */}
                <div className="absolute inset-0">
                  <AboutChromeVisual />
                </div>

                {/* Minimal architectural corner markers */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 h-2 w-2 border-t border-l border-border-strong"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 h-2 w-2 border-t border-r border-border-strong"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 h-2 w-2 border-b border-l border-border-strong"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 bottom-3 h-2 w-2 border-r border-b border-border-strong"
                />

                <figcaption className="pointer-events-none relative flex h-full flex-col justify-between p-4 sm:p-5">
                  <span className="type-meta text-[10px] text-muted">
                    FIG. 01 — CHROME STUDY
                  </span>
                  <span className="type-meta text-[10px] text-muted/80">
                    KINETIC FORM // 01
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>

          {/* Asymmetric editorial copy & technical-style studio notes */}
          <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <Reveal delay={200}>
              <p className="type-body-lg max-w-xl text-secondary">
                DAZAI Studios is an independent creative digital studio
                exploring the intersection of design, technology and creativity.
                We approach every idea with curiosity, intention and a focus on
                meaningful digital experiences.
              </p>
            </Reveal>

            <Reveal delay={260}>
              <dl className="grid grid-cols-1 gap-6 border-t border-border-subtle pt-6 sm:grid-cols-2">
                {STUDIO_NOTES.map((note) => (
                  <div key={note.label} className="flex flex-col gap-1.5">
                    <dt className="type-meta text-muted">{note.label}</dt>
                    <dd className="type-body text-secondary">{note.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </EditorialGrid>
      </Container>
    </Section>
  );
}
