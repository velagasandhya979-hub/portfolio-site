import type { CSSProperties } from "react";
import Link from "next/link";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { Section } from "@/components/ui/section";
import { ShotImage } from "@/components/work/shot-image";
import { formatPrice, getPackage, pricing } from "@/lib/pricing";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function startingAt(slug: "landing-page" | "ai-chatbot", label: string) {
  const item = getPackage(slug);
  return pricing.showPrices && item ? `${label} from ${formatPrice(item)}` : null;
}

export function Hero() {
  const [first, second] = projects;

  const points = [
    startingAt("landing-page", "Landing pages"),
    startingAt("ai-chatbot", "AI chatbots"),
    "A fixed quote before any work starts",
  ].filter((point): point is string => point !== null);

  return (
    <Section tone="white" aria-labelledby="hero-title" className="overflow-hidden">
      <div className="wrap grid items-center gap-14 pb-20 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-6">
          {site.available ? (
            <p className="rise inline-flex items-center gap-2.5 rounded-full border border-line py-1.5 pl-3 pr-4 text-sm font-semibold">
              <span aria-hidden="true" className="size-2 rounded-full bg-violet" />
              Taking new projects
            </p>
          ) : null}

          <h1 id="hero-title" className="title-xl rise mt-6" style={delay(80)}>
            Turning ideas into <span className="block text-violet">digital reality.</span>
          </h1>

          <p className="lead rise mt-6" style={delay(160)}>
            {site.intro}
          </p>

          <div className="rise mt-9 flex flex-wrap gap-3" style={delay(240)}>
            <ButtonLink href="/contact" arrow>
              Start a project
            </ButtonLink>
            <ButtonLink href="/pricing" variant="secondary">
              See pricing
            </ButtonLink>
          </div>

          <ul className="rise mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6" style={delay(320)}>
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2 text-[0.925rem] font-semibold">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-4 shrink-0 text-violet"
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
          <div className="relative sm:pb-14 sm:pr-14">
            <BrowserFrame label={first.domain}>
              <ShotImage shot={first.cover} sizes="(min-width: 1024px) 45vw, 100vw" preload />
            </BrowserFrame>
            <div className="absolute bottom-0 right-0 hidden w-[25%] sm:block">
              <PhoneFrame>
                <ShotImage shot={second.phone} sizes="170px" />
              </PhoneFrame>
            </div>
          </div>
          <p className="mt-5 text-sm text-slate">
            Recent work:{" "}
            <Link href={`/work/${first.slug}`} className="font-semibold text-navy underline underline-offset-4 hover:text-violet">
              {first.name}
            </Link>{" "}
            ({first.kind.toLowerCase()}) and{" "}
            <Link href={`/work/${second.slug}`} className="font-semibold text-navy underline underline-offset-4 hover:text-violet">
              {second.name}
            </Link>{" "}
            ({second.kind.toLowerCase()}).
          </p>
        </div>
      </div>
    </Section>
  );
}
