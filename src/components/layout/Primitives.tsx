import type { HTMLAttributes, ReactNode } from "react";

type ContainerSize = "default" | "prose" | "bleed";

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: ContainerSize;
}

const CONTAINER_SIZES: Record<ContainerSize, string> = {
  default: "max-w-[var(--container-max)]",
  prose: "max-w-[var(--container-prose)]",
  bleed: "max-w-none",
};

/**
 * Centers page content with the studio's fluid horizontal gutter.
 */
export function Container({
  children,
  size = "default",
  className = "",
  ...props
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-[var(--gutter)] ${CONTAINER_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

type SectionSpacing = "compact" | "default" | "spacious" | "none";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  spacing?: SectionSpacing;
  bordered?: boolean;
}

const SECTION_SPACING: Record<SectionSpacing, string> = {
  none: "",
  compact: "py-[calc(var(--space-section)*0.6)]",
  default: "py-[var(--space-section)]",
  spacious: "py-[calc(var(--space-section)*1.35)]",
};

/**
 * Editorial section wrapper enforcing consistent vertical rhythm and optional hairline divider.
 */
export function Section({
  children,
  spacing = "default",
  bordered = false,
  className = "",
  ...props
}: SectionProps) {
  return (
    <section
      className={`relative ${SECTION_SPACING[spacing]} ${
        bordered ? "border-t border-border-subtle" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

interface EditorialGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * Responsive 4 / 8 / 12-column editorial grid aligned to studio breakpoints.
 */
export function EditorialGrid({
  children,
  className = "",
  ...props
}: EditorialGridProps) {
  return (
    <div
      className={`grid grid-cols-4 gap-[var(--space-grid)] md:grid-cols-8 lg:grid-cols-12 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

interface EyebrowProps extends HTMLAttributes<HTMLParagraphElement> {
  index?: string;
  children: ReactNode;
}

/**
 * Monospace editorial label for section indices, coordinates, and metadata.
 */
export function Eyebrow({
  index,
  children,
  className = "",
  ...props
}: EyebrowProps) {
  return (
    <p
      className={`type-meta flex items-center gap-3 text-secondary ${className}`}
      {...props}
    >
      {index ? <span className="text-muted">{index}</span> : null}
      <span>{children}</span>
    </p>
  );
}

export function Hairline({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-px w-full bg-border-subtle ${className}`}
    />
  );
}
