import { Reveal } from "@/components/motion/reveal";
import { PriceTag } from "@/components/pricing/price-tag";
import { ButtonLink } from "@/components/ui/button-link";
import { Check, CheckList } from "@/components/ui/check-list";
import { customProject, everyProject, packages, pricing, type Package } from "@/lib/pricing";

function PackageCard({ item }: { item: Package }) {
  const featured = Boolean(item.recommended);

  return (
    <article
      data-band={featured ? "ink" : "paper"}
      aria-label={featured ? `${item.name} (recommended)` : item.name}
      className={`band flex h-full flex-col rounded-xl border p-6 sm:p-7 xl:row-span-6 xl:grid xl:grid-rows-subgrid ${featured ? "border-ink" : "border-ash"}`}
    >
      <div className="flex min-h-7 flex-wrap content-start items-center justify-between gap-2">
        <h3 className="text-lg font-semibold tracking-tight">{item.name}</h3>
        {featured ? (
          <span className="rounded bg-ember px-2 py-1 font-mono text-[0.65rem] font-medium uppercase leading-none tracking-[0.1em] text-ink">
            Recommended
          </span>
        ) : null}
      </div>
      <p className="muted mt-3 text-[0.95rem] leading-relaxed">{item.summary}</p>

      <div className="mt-6">
        <PriceTag item={item} size="lg" />
      </div>

      <ButtonLink
        href={`/contact?package=${item.slug}#brief`}
        variant={featured ? "primary" : "secondary"}
        className="mt-6 w-full"
      >
        Get started<span className="sr-only"> with {item.name}</span>
      </ButtonLink>

      <CheckList items={item.includes} className="mt-7 flex flex-col gap-3 border-t pt-6 rule" itemClassName="text-[0.925rem]" />

      <p className="muted mt-auto pt-7 text-sm leading-relaxed">
        <span className="font-semibold">Best for:</span> {item.bestFor}
      </p>
    </article>
  );
}

/** The four packages, the custom-quote row and the "every project" list. */
export function PackageGrid({ showEveryProject = true }: { showEveryProject?: boolean }) {
  return (
    <>
      {/* On wide screens each card is a subgrid, so prices, buttons and lists line up across cards. */}
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4 xl:gap-y-0">
        {packages.map((item, i) => (
          <Reveal as="li" key={item.slug} delay={i * 0.06} className="xl:row-span-6 xl:grid xl:grid-rows-subgrid">
            <PackageCard item={item} />
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-5">
        <article
          data-band="paper"
          aria-label={customProject.name}
          className="band grid gap-6 rounded-xl border border-ash p-6 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-10"
        >
          <div className="lg:col-span-4">
            <h3 className="text-lg font-semibold tracking-tight">{customProject.name}</h3>
            <p className="muted mt-2 text-[0.95rem] leading-relaxed">{customProject.summary}</p>
          </div>
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:col-span-5">
            {customProject.includes.map((line) => (
              <li key={line} className="flex gap-2.5 text-[0.925rem] leading-snug">
                <Check className="mt-[0.2rem]" />
                {line}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4 lg:col-span-3 lg:flex-col lg:items-end">
            <PriceTag item={customProject} />
            <ButtonLink href={`/contact?package=${customProject.slug}#brief`} variant="secondary" className="h-11">
              Get a quote<span className="sr-only"> for a {customProject.name.toLowerCase()}</span>
            </ButtonLink>
          </div>
        </article>
      </Reveal>

      {showEveryProject ? (
        <Reveal className="mt-14 grid gap-8 border-t pt-10 rule lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="text-lg font-semibold tracking-tight">Every project includes</h3>
            <p className="muted mt-2 max-w-sm text-[0.95rem] leading-relaxed">{pricing.promise}</p>
          </div>
          <CheckList
            items={everyProject}
            className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3"
            itemClassName="text-[0.95rem] font-semibold"
          />
        </Reveal>
      ) : null}
    </>
  );
}
