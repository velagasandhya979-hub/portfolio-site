import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Arrow } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { allPackages, type PackageSlug } from "@/lib/pricing";

/** Packages that bundle two services into one project. */
const combos = new Set<PackageSlug>(["landing-chatbot"]);

/**
 * "I can help you with": every service, combos included, with what each one
 * includes. Deliberately no prices on the home page; those live on /pricing.
 * Each row starts the brief with that service already selected.
 */
export function Offerings() {
  return (
    <Section tone="paper" id="services" aria-labelledby="offer-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <h2 id="offer-title" className="title-xl max-w-3xl">
            I can help you with
          </h2>
          <Link
            href="/services"
            className="shrink-0 text-[0.95rem] font-semibold underline decoration-2 decoration-[var(--pixel)] underline-offset-[0.35em] hover:decoration-[var(--fg)]"
          >
            All services &rarr;
          </Link>
        </Reveal>

        <ul className="mt-14 border-t-2 border-[var(--fg)] lg:mt-20">
          {allPackages.map((item, i) => (
            <Reveal
              as="li"
              key={item.slug}
              delay={(i % 2) * 0.05}
              className="group grid gap-6 border-b py-10 rule lg:grid-cols-12 lg:gap-8 lg:py-12"
            >
              <div className="flex items-center gap-3 lg:col-span-1 lg:items-start lg:pt-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 bg-[var(--rule)] transition-colors duration-300 group-hover:bg-[var(--pixel)]"
                />
                <p aria-hidden="true" className="muted font-mono text-xs tracking-[0.14em]">
                  {String(i + 1).padStart(2, "0")}
                </p>
              </div>

              <div className="lg:col-span-4">
                <h3 className="text-[clamp(1.625rem,1.3rem+1.2vw,2.375rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                  {item.name}
                </h3>
                {combos.has(item.slug) ? (
                  <p className="mt-4 inline-flex bg-ember px-2.5 py-1.5 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.14em] text-ink">
                    Combo
                  </p>
                ) : null}
                <p className="prose-copy mt-4">{item.summary}</p>
              </div>

              <div className="lg:col-span-5">
                <p className="muted font-mono text-xs uppercase tracking-[0.14em]">What&rsquo;s included</p>
                <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {item.includes.map((line) => (
                    <li key={line} className="flex gap-3 text-[0.975rem] leading-snug">
                      <span aria-hidden="true" className="mt-[0.45em] size-1.5 shrink-0 bg-[var(--fg)]" />
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="muted mt-6 text-[0.975rem] leading-relaxed">
                  <span className="font-semibold text-[var(--fg)]">Best for: </span>
                  {item.bestFor}
                </p>
              </div>

              <div className="lg:col-span-2 lg:flex lg:justify-end lg:pt-2">
                <Link
                  href={`/contact?package=${item.slug}#brief`}
                  className="inline-flex items-center gap-2 text-[0.975rem] font-semibold underline decoration-2 decoration-[var(--pixel)] underline-offset-[0.35em] hover:decoration-[var(--fg)]"
                >
                  Get started<span className="sr-only">: {item.name}</span>
                  <Arrow />
                </Link>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
