import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { SiteMockup } from "@/components/ui/site-mockup";
import { site } from "@/lib/site";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// Plain restatements of the services copy: no timelines, prices or results.
const points = [
  "Designed from scratch, not dropped into a template",
  "Responsive on phone, tablet and desktop",
  "Clear about what each service is, and isn’t",
];

export function Hero() {
  return (
    <Section tone="white" aria-labelledby="hero-title" className="overflow-hidden">
      <div className="wrap grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-6">
          <p className="eyebrow rise">
            {site.role} &middot; {site.name}
          </p>

          <h1 id="hero-title" className="title-xl rise mt-5" style={delay(80)}>
            Turning ideas into <span className="block text-blue">digital reality.</span>
          </h1>

          <p className="lead rise mt-6" style={delay(160)}>
            {site.intro}
          </p>

          <div className="rise mt-9 flex flex-wrap gap-3" style={delay(240)}>
            <ButtonLink href="/contact" arrow>
              Start a project
            </ButtonLink>
            <ButtonLink href="/work" variant="secondary">
              View selected work
            </ButtonLink>
          </div>

          <ul className="rise mt-10 flex flex-col gap-3" style={delay(320)}>
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[0.95rem] font-medium">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="mt-0.5 size-4 shrink-0 text-blue"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="rise lg:col-span-6" style={delay(200)}>
          <SiteMockup />
          <p className="mt-3 text-center text-xs text-slate">
            Illustrative layout, not a client project.
          </p>
        </div>
      </div>
    </Section>
  );
}
