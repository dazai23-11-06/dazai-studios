import {
  Container,
  EditorialGrid,
  Eyebrow,
  Hairline,
  Section,
} from "../layout/Primitives";
import { Reveal } from "../ui/Reveal";

interface ProcessStage {
  number: string;
  phase: string;
  title: string;
  description: string;
}

const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    number: "01",
    phase: "PHASE // 01",
    title: "DISCOVER",
    description:
      "We understand the idea, objectives, audience and challenges before deciding on the right direction.",
  },
  {
    number: "02",
    phase: "PHASE // 02",
    title: "DESIGN",
    description:
      "We explore concepts, visual directions and user experiences to create a clear design vision.",
  },
  {
    number: "03",
    phase: "PHASE // 03",
    title: "DEVELOP",
    description:
      "We transform approved concepts into functional digital experiences through design, code and technology.",
  },
  {
    number: "04",
    phase: "PHASE // 04",
    title: "DELIVER",
    description:
      "We test, refine and optimize the final experience before preparing it for launch.",
  },
];

/**
 * Section 04 — Our Approach: Editorial four-stage progression timeline
 * with expressive step numbers, connecting hairlines, and metallic nodes.
 */
export function ApproachSection() {
  return (
    <Section id="approach" bordered spacing="default" className="scroll-mt-20">
      <Container>
        <Reveal>
          <Eyebrow index="03">Our Approach</Eyebrow>
        </Reveal>

        <EditorialGrid className="mt-8 items-end gap-y-8 sm:mt-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <Reveal delay={80}>
              <h2 className="type-display uppercase">
                <span className="block text-foreground">
                  GOOD WORK DOESN&apos;T
                </span>
                <span className="text-chrome block">HAPPEN BY ACCIDENT.</span>
              </h2>
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9">
            <Reveal delay={140}>
              <p className="type-body-lg max-w-md text-secondary">
                Every meaningful digital experience begins with an idea. We turn
                that idea into reality through a thoughtful process combining
                creativity, strategy and technology.
              </p>
            </Reveal>
          </div>
        </EditorialGrid>

        <Hairline className="mt-[var(--space-block)]" />

        {/* Editorial Process Timeline */}
        <div className="relative">
          {/* Continuous vertical progression hairline on desktop/tablet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-3 hidden w-px bg-gradient-to-b from-border-strong via-border-subtle to-transparent sm:left-4 md:block"
          />

          <ol>
            {PROCESS_STAGES.map((stage, idx) => (
              <li key={stage.number}>
                <Reveal delay={idx * 85}>
                  <article className="group relative border-b border-border-subtle py-10 transition-colors duration-500 hover:bg-elevated/45 sm:py-12 lg:py-14">
                    {/* Expanding top chrome hairline on hover */}
                    <div
                      aria-hidden="true"
                      className="motion-reduce:transition-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-foreground/80 via-chrome/40 to-transparent transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-x-100"
                    />

                    <EditorialGrid className="items-start gap-y-6 px-1 sm:px-3">
                      {/* Timeline Node + Expressive Step Number */}
                      <div className="col-span-4 flex items-center gap-4 md:col-span-3 md:items-start lg:col-span-3">
                        {/* Metallic node aligned to vertical progression spine */}
                        <span
                          aria-hidden="true"
                          className="relative z-10 mt-1 hidden h-2.5 w-2.5 shrink-0 rounded-full border border-border-strong transition-all duration-500 group-hover:scale-125 group-hover:border-foreground md:inline-block"
                          style={{
                            background:
                              "radial-gradient(circle at 32% 32%, #ffffff 0%, #a1a1aa 48%, #27272a 100%)",
                          }}
                        />

                        <div className="flex w-full items-baseline justify-between md:flex-col md:gap-3">
                          <span className="font-display text-5xl leading-none font-bold tracking-tighter text-muted transition-colors duration-500 group-hover:text-foreground sm:text-6xl lg:text-7xl">
                            {stage.number}
                          </span>
                          <span className="type-meta text-[10px] text-muted transition-colors duration-300 group-hover:text-secondary">
                            {stage.phase}
                          </span>
                        </div>
                      </div>

                      {/* Stage Title */}
                      <div className="col-span-4 md:col-span-5 lg:col-span-4 lg:pt-1">
                        <h3 className="font-display text-2xl leading-[1.08] font-semibold tracking-[-0.02em] uppercase text-foreground transition-transform duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none group-hover:translate-x-1.5 sm:text-3xl lg:text-[2.25rem]">
                          {stage.title}
                        </h3>
                      </div>

                      {/* Stage Description */}
                      <div className="col-span-4 md:col-span-5 md:col-start-4 lg:col-span-4 lg:col-start-9 lg:pt-1">
                        <p className="type-body-lg max-w-md text-foreground/85 transition-colors duration-300 group-hover:text-foreground">
                          {stage.description}
                        </p>
                      </div>
                    </EditorialGrid>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
