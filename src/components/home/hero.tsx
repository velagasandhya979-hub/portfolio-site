import type { CSSProperties } from "react";
import { ParticleName } from "@/components/home/particle-name";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { site } from "@/lib/site";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen: the studio's name, drawn by flowing pixels (see
 * ParticleName), the tagline, one plain line about what the studio does and
 * one action.
 *
 * The real <h1> keeps the name for screen readers and search engines; the big
 * letters are decorative copies the canvas draws over (and shows without
 * JavaScript). No prices, screenshots or lists here: those come further down.
 * The hero sits on the page's own band, so it matches the rest of the site in
 * both themes.
 */
export function Hero() {
  // "Build. Automate. Grow." with each full stop drawn as an ember pixel
  // (decoration; screen readers still get the real full stop).
  const words = site.tagline.split(" ").map((word) => word.replace(/\.$/, ""));

  return (
    <Section tone="base" aria-labelledby="hero-title" className="overflow-hidden" data-landscape>
      <ParticleName />

      <div className="wrap flex min-h-[calc(100svh-4.5rem)] flex-col lg:min-h-[min(calc(100svh-4.5rem),62rem)]">
        <div className="flex flex-1 flex-col pb-12 pt-12 sm:justify-center sm:pt-20 lg:py-16">
          <h1 id="hero-title">
            <span className="sr-only">{site.name}</span>
            <span aria-hidden="true" data-particle-text className="hero-name block">
              <span data-landscape-clear className="block w-fit">PIXEL</span>
              <span data-landscape-clear className="block w-fit">STUDIOS</span>
            </span>
          </h1>

          <div data-landscape-clear="text" className="mt-8 w-fit max-w-[36rem] sm:mt-10">
            <p className="title-md rise" style={delay(200)}>
              {words.map((word, i) => (
                <span key={word}>
                  {word}
                  <span className="sr-only">.</span>
                  <span aria-hidden="true" className="ml-[0.08em] inline-block size-[0.22em] bg-ember" />
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </p>
            <p className="lead rise mt-3" style={delay(280)}>
              {site.pitch}
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={delay(360)}>
              <ButtonLink href="/contact" arrow>
                Start a project
              </ButtonLink>
              <ButtonLink href="#work" variant="secondary">
                See my work
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Only as wide as its text: the 3D landscape fills the rest of the
            bottom edge, and the floating "Questions?" button the corner. */}
        <div
          data-landscape-clear
          className="rise flex w-fit items-center gap-10 py-6 font-mono text-xs uppercase tracking-[0.14em]"
          style={delay(480)}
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
