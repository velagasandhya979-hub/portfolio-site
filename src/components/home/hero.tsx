import type { CSSProperties } from "react";
import { PixelField } from "@/components/home/pixel-field";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { headlineParts, site } from "@/lib/site";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen: one message, one action, and a live pixel field.
 *
 * No prices, screenshots or lists here on purpose: those come further down
 * the page. The headline's words rise out of their own masks (CSS only, so it
 * never waits for JavaScript); the last two words are in ember.
 */
export function Hero() {
  const [lead, highlight] = headlineParts(site.headline);
  const words = [
    ...lead.split(" ").map((word) => ({ word, accent: false })),
    ...highlight.split(" ").map((word) => ({ word, accent: true })),
  ];

  return (
    <Section tone="ink" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <PixelField />

      <div className="wrap flex min-h-[calc(100svh-4.5rem)] flex-col lg:min-h-[min(calc(100svh-4.5rem),60rem)]">
        <div className="grid flex-1 items-center gap-10 pb-12 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div data-pixel-quiet className="lg:col-span-7">
            <h1 id="hero-title" className="title-display">
              {words.map(({ word, accent }, i) => (
                <span key={`${word}-${i}`}>
                  <span className="word-mask">
                    <span className={`word ${accent ? "text-ember" : ""}`} style={delay(120 + i * 70)}>
                      {word}
                    </span>
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </h1>

            <p className="lead rise mt-8 max-w-[34rem]" style={delay(520)}>
              {site.intro}
            </p>

            <div className="rise mt-10 flex flex-wrap gap-3" style={delay(640)}>
              <ButtonLink href="/contact" arrow>
                Start a project
              </ButtonLink>
              <ButtonLink href="#work" variant="secondary">
                See my work
              </ButtonLink>
            </div>
          </div>

          {/* Where the pixel field draws the mark (see PixelField). */}
          <div data-pixel-stage aria-hidden="true" className="h-44 sm:h-56 lg:col-span-5 lg:h-[22rem]" />
        </div>

        {/* Three columns so the scroll cue sits in the centre: the floating
            "Questions?" button covers the bottom-right corner of the screen. */}
        <div
          data-pixel-quiet
          className="rise flex items-center gap-6 border-t rule sm:grid sm:grid-cols-[1fr_auto_1fr] py-5 font-mono text-xs uppercase tracking-[0.14em]"
          style={delay(800)}
        >
          {site.available ? (
            <p className="flex items-center gap-3">
              <span aria-hidden="true" className="pulse-pixel size-2 bg-ember" />
              Taking new projects
            </p>
          ) : (
            <p className="muted">{site.tagline}</p>
          )}
          <a href="#how-we-work" className="hidden items-center gap-3 rounded-sm sm:flex">
            Scroll
            <span aria-hidden="true" className="scroll-cue relative block h-5 w-2 overflow-hidden">
              <span className="absolute left-0 top-0 block size-2 bg-[var(--pixel)]" />
            </span>
          </a>
        </div>
      </div>
    </Section>
  );
}
