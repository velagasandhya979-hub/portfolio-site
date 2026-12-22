import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Arrow } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { comboOffer } from "@/lib/pricing";
import { services } from "@/lib/services";

type Row = {
  slug: string;
  name: string;
  tag?: string;
  summary: string;
  listTitle?: string;
  items: readonly string[];
  bestFor: string;
};

const rows: Row[] = [
  ...services.map((service) => ({
    slug: service.slug,
    name: service.title,
    summary: service.summary,
    // The first list only: the services page has the rest.
    listTitle: service.lists[0]?.title,
    items: service.lists[0]?.items ?? [],
    bestFor: service.bestFor,
  })),
  {
    slug: comboOffer.slug,
    name: comboOffer.title,
    tag: comboOffer.label,
    summary: comboOffer.summary,
    listTitle: "Includes",
    items: comboOffer.includes,
    bestFor: "A complete online presence: a website with an AI chatbot built in.",
  },
];

/**
 * "I can help you with": every service, the combo included, with what each
 * one covers. Deliberately no prices on the home page; those live on
 * /pricing. Each row starts the brief with that service already selected.
 */
export function Offerings() {
  return (
    <Section tone="base" id="services" aria-labelledby="offer-title" className="section-y" journey="blocks" journeyClassName="mt-1 size-[4.5rem] lg:mt-4 lg:size-44">
      <div className="wrap">
        <Reveal className="flex flex-col items-start gap-6">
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
          {rows.map((row, i) => (
            <Reveal
              as="li"
              key={row.slug}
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
                  {row.name}
                </h3>
                {row.tag ? (
                  <p className="mt-4 inline-flex bg-ember px-2.5 py-1.5 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.14em] text-ink">
                    {row.tag}
                  </p>
                ) : null}
                <p className="prose-copy mt-4">{row.summary}</p>
              </div>

              <div className="lg:col-span-5">
                {row.items.length > 0 ? (
                  <>
                    <p className="muted font-mono text-xs uppercase tracking-[0.14em]">{row.listTitle}</p>
                    <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                      {row.items.map((line) => (
                        <li key={line} className="flex gap-3 text-[0.975rem] leading-snug">
                          <span aria-hidden="true" className="mt-[0.45em] size-1.5 shrink-0 bg-[var(--fg)]" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="muted font-mono text-xs uppercase tracking-[0.14em]">Scoped for each project</p>
                )}
                <p className="muted mt-6 text-[0.975rem] leading-relaxed">
                  <span className="font-semibold text-[var(--fg)]">Best for: </span>
                  {row.bestFor}
                </p>
              </div>

              <div className="lg:col-span-2 lg:flex lg:items-start lg:justify-end lg:pt-2">
                <Link
                  href={`/contact?package=${row.slug}#brief`}
                  className="inline-flex items-center gap-2 text-[0.975rem] font-semibold underline decoration-2 decoration-[var(--pixel)] underline-offset-[0.35em] hover:decoration-[var(--fg)]"
                >
                  Get started<span className="sr-only">: {row.name}</span>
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
