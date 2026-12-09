"use client";

import Link from "next/link";
import { STUDIO_CONFIG } from "@/config/studio";
import { Container, EditorialGrid, Hairline } from "./Primitives";

const FOOTER_NAV = [
  { label: "Home", href: "/" },
  { label: "Studio", href: "/#studio" },
  { label: "Capabilities", href: "/#capabilities" },
  { label: "Approach", href: "/#approach" },
  { label: "Contact", href: "/#contact" },
] as const;

/**
 * Section 06 — Footer: Minimal studio wordmark, navigation,
 * configurable social links, copyright notice, and back-to-top action.
 */
export function Footer() {
  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="border-t border-border-subtle bg-background/90 pt-16 pb-10 backdrop-blur-sm sm:pt-20 sm:pb-12">
      <Container>
        <EditorialGrid className="items-start gap-y-12">
          {/* Wordmark & Short Studio Description */}
          <div className="col-span-4 flex flex-col gap-5 md:col-span-4 lg:col-span-5">
            <Link
              href="/"
              aria-label="DAZAI Studios home"
              className="inline-flex w-fit items-baseline gap-2.5 focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
            >
              <span className="font-display text-lg font-bold tracking-[0.14em] text-foreground sm:text-xl">
                DAZAI
              </span>
              <span className="type-meta text-[10px] tracking-[0.22em] text-muted">
                STUDIOS
              </span>
            </Link>

            <p className="type-body max-w-sm text-foreground/85">
              Independent creative digital studio exploring design, technology
              and creativity.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="col-span-2 md:col-span-2 lg:col-span-3 lg:col-start-7">
            <p className="type-meta mb-5 text-muted">Navigation</p>
            <nav aria-label="Footer navigation">
              <ul className="flex flex-col gap-3">
                {FOOTER_NAV.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group relative inline-block font-mono text-xs uppercase tracking-[0.16em] text-foreground/80 transition-colors duration-300 hover:text-foreground"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-foreground/80 transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Configurable Social Links */}
          <div className="col-span-2 md:col-span-2 lg:col-span-3">
            <p className="type-meta mb-5 text-muted">Social</p>
            <ul className="flex flex-col gap-3">
              {STUDIO_CONFIG.socials.map((social) => (
                <li key={social.label}>
                  {social.href ? (
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-secondary transition-colors duration-300 hover:text-foreground"
                    >
                      <span>{social.label}</span>
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </a>
                  ) : (
                    <span
                      title="Social link not configured yet"
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted"
                    >
                      <span>{social.label}</span>
                      <span className="text-[10px] text-muted/60">—</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </EditorialGrid>

        <Hairline className="mt-14 mb-8 sm:mt-16" />

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="type-meta text-[11px] text-muted">
            © 2026 DAZAI Studios. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="group inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-secondary transition-colors duration-300 hover:text-foreground focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
          >
            <span>Back to top</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
            >
              ↑
            </span>
          </button>
        </div>
      </Container>
    </footer>
  );
}
