import type { CSSProperties } from "react";
import { CharacterIllustration } from "@/components/character-illustration";
import { ParallaxLayer } from "@/components/motion/parallax";
import { ActionLink } from "@/components/ui/action-link";
import { site } from "@/lib/site";

const lines: Array<{ text: string; italic?: boolean }[]> = [
  [{ text: "Turning Ideas" }],
  [{ text: "Into " }, { text: "Digital", italic: true }],
  [{ text: "Reality.", italic: true }],
];

const strip = [
  { index: "01", label: "Premium websites" },
  { index: "02", label: "Landing pages" },
  { index: "03", label: "AI chatbots" },
];

/**
 * Opening screen. The entrance is pure CSS (`.rise*`), so the headline — the
 * largest element on the page — paints immediately and never waits on
 * JavaScript. Motion only adds the gentle parallax on the illustration.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="hero-glow absolute inset-0 -z-10" aria-hidden="true" />

      <div className="wrap flex min-h-[100svh] flex-col pt-28 sm:pt-32">
        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <p className="rise eyebrow flex items-center gap-3" style={{ "--d": "100ms" } as CSSProperties}>
              <span className="size-1.5 rounded-full bg-ice" aria-hidden="true" />
              {site.name}
              <span className="text-silver/30">/</span>
              {site.role}
            </p>

            <h1 className="display-xl mt-8 text-pearl">
              {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.1em]">
                  <span
                    className="rise-line"
                    style={{ "--d": `${180 + i * 120}ms` } as CSSProperties}
                  >
                    {line.map((part, j) =>
                      part.italic ? (
                        <em key={j} className="italic text-ice-bright">
                          {part.text}
                        </em>
                      ) : (
                        <span key={j}>{part.text}</span>
                      ),
                    )}
                  </span>{" "}
                </span>
              ))}
            </h1>

            <p className="prose-copy rise mt-10" style={{ "--d": "620ms" } as CSSProperties}>
              {site.intro}
            </p>

            <div
              className="rise mt-10 flex flex-wrap items-center gap-4"
              style={{ "--d": "760ms" } as CSSProperties}
            >
              <ActionLink href="/work">View selected work</ActionLink>
              <ActionLink href="/contact" variant="ghost">
                Start a project
              </ActionLink>
            </div>
          </div>

          <div
            className="fade-in mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none"
            style={{ "--d": "500ms" } as CSSProperties}
          >
            <ParallaxLayer className="relative aspect-[4/5]" distance={6}>
              <CharacterIllustration className="h-full w-full" />
            </ParallaxLayer>
          </div>
        </div>

        <div className="rise border-t hairline" style={{ "--d": "900ms" } as CSSProperties}>
          <ul className="grid grid-cols-3 gap-4 py-6">
            {strip.map((item) => (
              <li key={item.index} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <span className="font-mono text-xs text-ice">{item.index}</span>
                <span className="text-xs text-mist sm:text-sm">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
