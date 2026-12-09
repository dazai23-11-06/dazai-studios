"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "./Primitives";

const NAV_LINKS = [
  { label: "Studio", href: "/#studio" },
  { label: "Contact", href: "/#contact" },
] as const;

/**
 * Minimal fixed studio navigation with DAZAI wordmark, scroll-aware backdrop,
 * and keyboard-accessible mobile drawer.
 */
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || menuOpen
          ? "border-border-subtle/80 bg-background/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-background/90 via-background/55 to-transparent transition-opacity duration-300 ${
          scrolled || menuOpen ? "opacity-0" : "opacity-100"
        }`}
      />

      <Container className="relative flex h-20 items-center justify-between">
        {/* Typography-based DAZAI Studios wordmark */}
        <Link
          href="/"
          aria-label="DAZAI Studios home"
          className="studio-wordmark group inline-flex items-baseline gap-2.5 focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
        >
          <span className="font-display text-lg font-bold tracking-[0.14em] text-foreground transition-opacity duration-300 group-hover:opacity-80 sm:text-xl">
            DAZAI
          </span>
          <span className="type-meta hidden text-[10px] tracking-[0.22em] text-muted transition-colors duration-300 group-hover:text-secondary sm:inline">
            STUDIOS
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative py-1 font-mono text-xs uppercase tracking-[0.16em] text-secondary transition-colors duration-300 hover:text-foreground focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-foreground/80 transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100"
              />
            </Link>
          ))}
        </nav>

        {/* Minimal mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="relative flex h-9 items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-secondary transition-colors hover:text-foreground focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4 md:hidden"
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className="flex w-4 flex-col gap-1">
            <span
              className={`h-px w-full bg-current transition-transform duration-300 ${
                menuOpen ? "translate-y-[2.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-full bg-current transition-transform duration-300 ${
                menuOpen ? "-translate-y-[2.5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </Container>

      {/* Mobile navigation drawer */}
      {menuOpen ? (
        <div
          id="mobile-navigation"
          className="surface-glass relative border-x-0 border-t border-border-subtle md:hidden"
        >
          <Container className="flex flex-col gap-5 py-8">
            {NAV_LINKS.map((item, idx) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline justify-between border-b border-border-subtle pb-4 font-display text-2xl font-semibold tracking-tight text-foreground transition-colors hover:text-secondary focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
              >
                <span>{item.label}</span>
                <span className="type-meta text-muted">0{idx + 1}</span>
              </Link>
            ))}
          </Container>
        </div>
      ) : null}
    </header>
  );
}
