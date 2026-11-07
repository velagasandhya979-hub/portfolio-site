"use client";

import { useEffect, useRef } from "react";
import { CharacterIllustration } from "@/components/character-illustration";
import { Logo } from "@/components/logo";
import { ActionLink } from "@/components/ui/action-link";
import { site } from "@/lib/site";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  /**
   * Scroll-driven storytelling.
   *
   * Progress (0 → 1) for the pinned hero is written to a CSS variable on
   * the section, so the choreography runs on the compositor without
   * re-rendering React on every frame.
   *
   * Only enabled on large screens with motion allowed; everywhere else the
   * hero is a static, fully readable composition.
   */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      if (distance <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      section.style.setProperty("--p", progress.toFixed(4));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    const sync = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);

      if (wide.matches && !reduced.matches) {
        section.setAttribute("data-motion", "on");
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
      } else {
        section.removeAttribute("data-motion");
        section.style.removeProperty("--p");
      }
    };

    sync();
    wide.addEventListener("change", sync);
    reduced.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      wide.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero relative"
      aria-labelledby="hero-title"
    >
      <div className="hero__sticky">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="motion-drift absolute left-[62%] top-[16%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(140,171,192,0.16),transparent)] blur-3xl" />
        </div>

        <div className="mx-auto grid w-full max-w-[1600px] items-center gap-10 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:pb-0 lg:pt-0">
          {/* Copy */}
          <div className="relative z-10 flex flex-col lg:col-span-6 lg:pr-10">
            <div className="hero__part hero__mark mb-8 flex items-center gap-3">
              <Logo className="h-10 w-10" />
              <span className="h-px w-10 bg-silver/25" aria-hidden="true" />
              <span className="eyebrow">{site.name}</span>
            </div>

            <p className="hero__part hero__eyebrow eyebrow mb-6 flex items-center gap-3 text-ice">
              <span className="h-1 w-1 rounded-full bg-ice" aria-hidden="true" />
              {site.role}
            </p>

            <h1
              id="hero-title"
              className="hero__part hero__title font-display text-[clamp(2.75rem,6.4vw,5.75rem)] leading-[0.98] tracking-[-0.02em] text-balance text-pearl"
            >
              Turning Ideas Into <span className="italic text-silver">Digital Reality.</span>
            </h1>

            <p className="hero__part hero__copy mt-7 max-w-md text-base leading-relaxed text-smoke sm:text-lg">
              {site.intro}
            </p>

            <div className="hero__part hero__actions mt-10 flex flex-wrap items-center gap-3">
              <ActionLink href="/work">Explore selected work</ActionLink>
              <ActionLink href="/contact" variant="ghost">
                Get in touch
              </ActionLink>
            </div>
          </div>

          {/* Character */}
          <div className="hero__part hero__visual relative mx-auto w-full max-w-[380px] sm:max-w-[460px] lg:col-span-6 lg:max-w-none lg:pr-8">
            <CharacterIllustration className="h-auto w-full drop-shadow-[0_40px_80px_rgba(0,0,0,0.55)] lg:max-h-[74svh]" />
          </div>
        </div>

        {/* Scroll cue */}
        <div className="hero__part hero__cue pointer-events-none absolute inset-x-0 bottom-6 hidden justify-center px-8 sm:bottom-8 lg:flex">
          <div className="flex items-center gap-3">
            <span className="eyebrow text-[0.6rem]">Scroll</span>
            <span className="relative block h-10 w-px overflow-hidden bg-silver/15">
              <span className="absolute inset-x-0 top-0 block h-4 animate-[scrollCue_2.4s_ease-in-out_infinite] bg-ice/80" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
