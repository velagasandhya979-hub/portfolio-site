"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { contactChannels, site } from "@/lib/site";

const channels = contactChannels();

// Desktop pill links: everything except Home (the logo) and Contact (the CTA).
const pillLinks = site.nav.filter((item) => item.href !== "/" && item.href !== "/contact");

// Each menu link gets its own hover colour: a little colour play. Only hues
// that keep >= 3:1 contrast on the blue menu are used (large text).
const hoverColours = [
  "group-hover:text-yellow",
  "group-hover:text-green",
  "group-hover:text-cyan",
  "group-hover:text-yellow",
  "group-hover:text-green",
  "group-hover:text-cyan",
];

/**
 * Floating pill navigation (the Framer "Floating Pill Nav" pattern).
 *
 * Wide screens: a dark pill with the links inline and a "Let's talk" button.
 * Small screens: the pill holds a Menu button that opens a full-screen,
 * colourful menu.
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
    const query = window.matchMedia("(min-width: 768px)");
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
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
      <div className="relative z-10 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
        <div
          data-band="ink"
          className="flex w-full max-w-md items-center justify-between rounded-full bg-ink py-2 pl-2.5 pr-2 text-paper shadow-[0_14px_34px_-14px_rgba(20,19,17,0.6)] md:w-auto md:max-w-none md:gap-2 md:pl-3"
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-label={`${site.name} — home`}
            className="flex items-center gap-3 rounded-full pr-2"
          >
            <Logo className="size-9" />
            <span className="font-display text-sm font-extrabold tracking-[0.02em]">
              {site.name}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {pillLinks.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                        active ? "bg-paper text-ink" : "hover:bg-paper/15"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className="hidden rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-yellow md:inline-flex"
          >
            Let&rsquo;s talk
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 cursor-pointer items-center gap-3 rounded-full bg-yellow px-5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-ink md:hidden"
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span aria-hidden="true" className="relative block h-[8px] w-4">
              <m.span
                className="absolute left-0 top-0 block h-0.5 w-full bg-current"
                animate={open ? { y: 3, rotate: 45 } : { y: 0, rotate: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
              <m.span
                className="absolute bottom-0 left-0 block h-0.5 w-full bg-current"
                animate={open ? { y: -3, rotate: -45 } : { y: 0, rotate: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <m.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-band="blue"
            className="band fixed inset-0 z-0 overflow-y-auto md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="wrap flex min-h-full flex-col gap-12 pb-10 pt-28">
              <nav aria-label="Menu">
                <ul className="flex flex-col">
                  {site.nav.map((item, i) => {
                    const active = pathname === item.href;
                    return (
                      <m.li
                        key={item.href}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.55,
                          delay: 0.06 + i * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="border-b rule first:border-t"
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className="group flex items-baseline gap-4 py-3.5"
                        >
                          <span className="font-mono text-xs muted">{item.index}</span>
                          <span
                            className={`font-display text-[clamp(2.5rem,13vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em] transition-colors duration-300 ${hoverColours[i]} ${
                              active ? "text-yellow" : ""
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </m.li>
                    );
                  })}
                </ul>
              </nav>

              <m.div
                className="mt-auto flex flex-col gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <p className="eyebrow">{site.role}</p>
                <p className="muted max-w-xs text-sm leading-relaxed">{site.headline}</p>
                {channels.length > 0 ? (
                  <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {channels.map((channel) => (
                      <li key={channel.id}>
                        <a
                          href={channel.href}
                          target={channel.href.startsWith("https://") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="link-line font-medium"
                        >
                          {channel.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </m.div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
