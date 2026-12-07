"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { contactChannels, site } from "@/lib/site";

const channels = contactChannels();

/**
 * Floating "MENU" control + full-screen menu (design spec §5).
 *
 * Accessibility:
 * - One toggle button whose label and aria-expanded state both change.
 * - While open, the page content is made `inert` so Tab can't escape into it
 *   and screen readers ignore it; the menu is announced as a modal dialog.
 * - Escape closes it and returns focus to the toggle.
 * - Page scroll is locked while it is open and restored on close.
 */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    // Everything outside the header is made inert: the page itself and the
    // skip link, so neither can take focus or be read while the menu is open.
    const outside = [
      document.getElementById("page-content"),
      document.getElementById("skip-link"),
    ];
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;

    for (const element of outside) element?.setAttribute("inert", "");
    root.style.overflow = "hidden";

    // Move focus into the dialog (first menu link).
    headerRef.current?.querySelector<HTMLElement>("#site-menu a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      // Keep Tab cycling inside the header (logo, toggle, menu links).
      if (event.key === "Tab" && headerRef.current) {
        const focusable = headerRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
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
      {/* Soft fade so the controls stay legible over page content. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void via-void/90 via-55% to-transparent"
      />

      <div className="wrap relative z-10 flex h-20 items-center justify-between sm:h-24">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label={`${site.name} — home`}
          className="flex items-center gap-3"
        >
          <Logo className="size-9" />
          <span className="font-mono text-xs tracking-[0.2em] text-pearl">
            {site.name}
          </span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
          className="glass inline-flex h-11 min-w-[7.75rem] cursor-pointer items-center justify-between gap-4 rounded-full px-5 font-mono text-xs uppercase tracking-[0.22em] text-pearl transition-colors hover:border-ice/60"
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span aria-hidden="true" className="relative block h-[7px] w-5">
            <m.span
              className="absolute left-0 top-0 block h-px w-full bg-current"
              animate={open ? { y: 3, rotate: 45 } : { y: 0, rotate: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
            <m.span
              className="absolute bottom-0 left-0 block h-px w-full bg-current"
              animate={open ? { y: -3, rotate: -45 } : { y: 0, rotate: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <m.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-0 overflow-y-auto bg-void/[0.985] backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="wrap grid min-h-full gap-16 pb-12 pt-32 lg:grid-cols-12 lg:pt-40">
              <nav aria-label="Primary" className="lg:col-span-8">
                <ul className="flex flex-col">
                  {site.nav.map((item, i) => {
                    const active = pathname === item.href;
                    return (
                      <m.li
                        key={item.href}
                        initial={{ opacity: 0, y: 36 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.6,
                          delay: 0.08 + i * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="border-b border-silver/10 first:border-t"
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className="group flex items-baseline gap-5 py-3 sm:gap-8 sm:py-4"
                        >
                          <span
                            className={`font-mono text-xs ${active ? "text-ice-bright" : "text-smoke"}`}
                          >
                            {item.index}
                          </span>
                          <span
                            className={`font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-none tracking-[-0.03em] transition-[transform,color] duration-500 group-hover:translate-x-3 group-hover:text-ice-bright ${active ? "text-ice-bright" : "text-pearl"}`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </m.li>
                    );
                  })}
                </ul>
              </nav>

              <m.aside
                className="flex flex-col justify-end gap-8 lg:col-span-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
              >
                <p className="eyebrow">{site.role}</p>
                <p className="max-w-xs text-sm leading-relaxed text-mist">
                  {site.headline}
                </p>
                {channels.length > 0 ? (
                  <ul className="flex flex-col gap-3 text-sm">
                    {channels.map((channel) => (
                      <li key={channel.id}>
                        <a
                          href={channel.href}
                          target={channel.href.startsWith("https://") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="link-line text-pearl"
                        >
                          {channel.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </m.aside>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
