"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  /* Lock scroll while the menu is open, and take the page out of the
     accessibility tree. */
  useEffect(() => {
    const pageContent = document.getElementById("page-content");
    if (!open) {
      pageContent?.removeAttribute("inert");
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pageContent?.setAttribute("inert", "");

    return () => {
      document.body.style.overflow = previous;
      pageContent?.removeAttribute("inert");
    };
  }, [open]);

  /* Move focus into the menu, and restore it on close. */
  useEffect(() => {
    if (!open) {
      lastFocused.current?.focus();
      return;
    }

    lastFocused.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  /* Escape to close, Tab cycles inside the menu. */
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;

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

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1600px] items-start justify-between px-5 py-5 sm:px-8 sm:py-7">
          <Link
            href="/"
            aria-label={`${site.name} — home`}
            className="pointer-events-auto inline-flex items-center gap-3 rounded-full py-1 pr-2 transition-opacity hover:opacity-80"
          >
            <Logo className="h-8 w-8" />
            <span className="hidden font-mono text-[0.7rem] uppercase tracking-[0.28em] text-silver/90 sm:inline">
              {site.name}
            </span>
          </Link>

          <button
            ref={triggerRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="glass pointer-events-auto group inline-flex items-center gap-3 rounded-full px-4 py-2.5 transition-colors hover:border-ice/40 sm:px-5 sm:py-3"
          >
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-pearl/90 group-hover:text-pearl">
              {open ? "Close" : "Menu"}
            </span>
            <span className="relative block h-3 w-5 text-pearl/90" aria-hidden="true">
              <span
                className={`absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300 ease-out-soft ${
                  open ? "translate-y-[5.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-300 ease-out-soft ${
                  open ? "-translate-y-[5.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      <div
        id="site-menu"
        ref={panelRef}
        inert={!open}
        aria-hidden={!open}
        data-open={open}
        className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-void/80 bg-[radial-gradient(90rem_50rem_at_20%_-10%,rgba(140,171,192,0.14),transparent_65%)] px-5 pb-8 pt-24 opacity-0 backdrop-blur-2xl transition-opacity duration-300 ease-out-soft data-[open=true]:opacity-100 sm:px-8 sm:pb-12 sm:pt-28"
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        <nav aria-label="Primary" className="mx-auto w-full max-w-[1600px]">
          <ul className="flex flex-col gap-1 sm:gap-2">
            {site.nav.map((item, index) => {
              const active = pathname === item.href;
              return (
                <li key={item.href} className="overflow-hidden">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    style={{
                      transitionDelay: open ? `${90 + index * 45}ms` : "0ms",
                    }}
                    className={`group flex items-start gap-4 py-1 font-display text-[clamp(1.75rem,7vmin,4.25rem)] leading-[1.02] text-pearl/85 transition-all duration-500 ease-out-soft hover:text-pearl sm:gap-6 ${
                      open
                        ? "translate-y-0 opacity-100"
                        : "translate-y-[0.6em] opacity-0"
                    } ${active ? "text-pearl" : ""}`}
                  >
                    <span className="pt-2 font-mono text-[0.65rem] tracking-[0.2em] text-smoke transition-colors group-hover:text-ice sm:pt-3">
                      {item.index}
                    </span>
                    <span className="relative">
                      {item.label}
                      <span
                        className={`absolute -bottom-1 left-0 h-px bg-ice/70 transition-all duration-500 ease-out-soft ${
                          active ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 border-t border-silver/10 pt-6 transition-all duration-500 ease-out-soft sm:flex-row sm:items-end sm:justify-between"
          style={{
            transitionDelay: open ? "380ms" : "0ms",
            opacity: open ? 1 : 0,
          }}
        >
          <p className="eyebrow">{site.role}</p>
          <p className="max-w-sm font-display text-lg italic leading-snug text-silver/80">
            {site.headline}
          </p>
        </div>
      </div>
    </>
  );
}
