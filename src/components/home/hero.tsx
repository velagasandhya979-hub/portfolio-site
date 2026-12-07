import type { CSSProperties, ReactNode } from "react";
import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { Sticker } from "@/components/ui/sticker";
import { site } from "@/lib/site";

const chips = [
  { label: "Websites", bg: "bg-lilac" },
  { label: "Landing pages", bg: "bg-peach" },
  { label: "AI chatbots", bg: "bg-sun" },
];

/** One headline line: masked, so it slides up from behind its own baseline. */
function Line({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <span className="-mx-[0.14em] -my-[0.14em] block overflow-hidden px-[0.14em] py-[0.14em]">
      <span className="rise-line" style={{ "--d": `${delay}ms` } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

export function Hero() {
  return (
    <Band tone="paper" className="overflow-hidden">
      <div className="wrap relative pb-16 pt-32 sm:pb-24 sm:pt-40">
        <p className="eyebrow rise flex items-center gap-3">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-coral" />
          {site.name} &mdash; {site.role}
        </p>

        <h1 className="display-xl mt-8" aria-label={site.headline}>
          <Line delay={80}>
            Turning <Hl c="indigo" tilt={-2}>Ideas</Hl>
          </Line>
          <Line delay={190}>
            Into <Hl c="sun">Digital</Hl>
          </Line>
          <Line delay={300}>
            <Hl c="coral" tilt={1.5}>Reality.</Hl>
          </Line>
        </h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="lead rise" style={{ "--d": "520ms" } as CSSProperties}>
              {site.intro}
            </p>
            <ul
              className="rise mt-7 flex flex-wrap gap-2.5"
              style={{ "--d": "620ms" } as CSSProperties}
              aria-label="Services"
            >
              {chips.map((chip) => (
                <li
                  key={chip.label}
                  className={`${chip.bg} rounded-full px-4 py-2 text-sm font-semibold`}
                >
                  {chip.label}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rise flex flex-wrap gap-3 lg:col-span-6 lg:justify-end"
            style={{ "--d": "720ms" } as CSSProperties}
          >
            <ActionLink href="/work" variant="solid">
              See my work
            </ActionLink>
            <ActionLink href="/contact" variant="ghost">
              Let&rsquo;s talk
            </ActionLink>
          </div>
        </div>

        {/* Decorative stickers (hidden from assistive tech, desktop only). */}
        <Sticker
          shape="burst"
          className="spin-slow pop pointer-events-none absolute right-[4%] top-24 hidden size-28 text-coral md:block xl:size-48"
        />
        <Sticker
          shape="flower"
          className="float pop pointer-events-none absolute right-[18%] top-[58%] hidden size-16 text-sun lg:block xl:size-24"
        />
        <Sticker
          shape="squiggle"
          className="float pointer-events-none absolute right-[7%] top-[40%] hidden w-36 text-indigo xl:block"
        />
        <Sticker
          shape="blob"
          className="float pop pointer-events-none absolute right-[30%] top-24 hidden size-12 text-indigo-light xl:block"
        />
      </div>
    </Band>
  );
}
