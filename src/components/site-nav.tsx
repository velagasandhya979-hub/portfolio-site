"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ButtonLink } from "@/components/ui/button-link";
import { contactChannels, site } from "@/lib/site";

const channels = contactChannels();

// Desktop links: everything except Home (the logo) and Contact (the button).
const navLinks = site.nav.filter((item) => item.href !== "/" && item.href !== "/contact");

/**
 * Sticky top bar: logo on the left, links in the middle, one button on the
 * right. On small screens the links move into a full-screen menu.
 *
 * Accessibility of the menu:
 * - The toggle's label and aria-expanded both change; the menu is a modal dialog.
 * - While open, the page content and skip link are `inert`, so Tab can't
 *   escape into them and screen readers ignore them.
 * - Escape closes it and returns focus to the toggle; page scroll is locked
 *   while it is open and restored on close; it closes if the window grows
 *   to the desktop layout.
 */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return;

    const outside = [
      document.getElementById("page-content"),
      document.getElementById("skip-link"),
    ];
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;

    for (const element of outside) element?.setAttribute("inert", "");
    root.style.overflow = "hidden";

    headerRef.current?.querySelector<HTMLElement>("#site-menu a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      // Keep Tab cycling inside the header (logo, toggle, menu links).
      if (event.key === "Tab" && headerRef.current) {
        const focusable = Array.from(
          headerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
        ).filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      for (const element of outside) element?.removeAttribute("inert");
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} data-band="base" className="sticky top-0 z-50">
      <div className="band relative z-10 border-b rule">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-label={`${site.name} — home`}
            className="flex items-center rounded-lg"
          >
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {navLinks.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`border-b-2 py-1 text-[0.95rem] font-medium transition-colors duration-200 ${
                        active
                          ? "border-ember text-accent"
                          : "border-transparent hover:border-line hover:text-accent"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {/* Hidden by a wrapper: ButtonLink's own display class would beat `hidden`. */}
            <div className="hidden lg:block">
              <ButtonLink href="/contact" className="h-11">
                Start a project
              </ButtonLink>
            </div>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-[var(--fg)] px-4 text-sm font-semibold text-[var(--fg)] transition-colors duration-200 hover:bg-[var(--fg)] hover:text-[var(--bg)] lg:hidden"
            >
              {/* Icon only on the smallest phones, so the bar fits 320px; still read out. */}
              <span className="max-[379px]:sr-only">{open ? "Close" : "Menu"}</span>
              <span aria-hidden="true" className="relative block h-[8px] w-4">
                <m.span
                  className="absolute left-0 top-0 block h-0.5 w-full bg-current"
                  animate={open ? { y: 3, rotate: 45 } : { y: 0, rotate: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
                <m.span
                  className="absolute bottom-0 left-0 block h-0.5 w-full bg-current"
                  animate={open ? { y: -3, rotate: -45 } : { y: 0, rotate: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <m.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-band="base"
            className="band fixed inset-0 z-0 overflow-y-auto lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="wrap flex min-h-full flex-col gap-10 pb-10 pt-[6.5rem]">
              <nav aria-label="Menu">
                <ul className="flex flex-col">
                  {site.nav.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href} className="border-b rule first:border-t">
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={`flex items-baseline gap-4 py-4 text-3xl font-semibold tracking-[-0.03em] ${
                            active ? "text-accent" : ""
                          }`}
                        >
                          <span className="muted font-mono text-xs font-medium tracking-normal">
                            {item.index}
                          </span>
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="mt-auto flex flex-col gap-5">
                <ButtonLink href="/contact" arrow onClick={() => setOpen(false)}>
                  Start a project
                </ButtonLink>
                <p className="muted max-w-xs text-sm leading-relaxed">{site.tagline}</p>
                {channels.length > 0 ? (
                  <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {channels.map((channel) => (
                      <li key={channel.id}>
                        <a
                          href={channel.href}
                          target={channel.href.startsWith("https://") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="font-semibold underline underline-offset-4"
                        >
                          {channel.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
