import { Reveal } from "@/components/motion/reveal";
import { PriceTag } from "@/components/pricing/price-tag";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { services, type Service } from "@/lib/services";

function ServiceCard({ service }: { service: Service }) {
  return (
    <article
      aria-labelledby={`price-${service.slug}`}
      className="flex h-full flex-col rounded-xl border border-line p-6 sm:p-7 xl:row-span-5 xl:grid xl:grid-rows-subgrid xl:gap-0"
    >
      <div>
        <p aria-hidden="true" className="muted font-mono text-xs tracking-[0.14em]">
          {service.index}
        </p>
        <h3 id={`price-${service.slug}`} className="mt-3 text-lg font-semibold tracking-tight">
          {service.name}
        </h3>
        <p className="muted mt-2 text-[0.95rem] leading-relaxed">{service.summary}</p>
      </div>

      <div className="mt-6 flex items-end">
        <PriceTag price={service.price} size="lg" />
      </div>

      <ButtonLink
        href={`/contact?package=${service.slug}#brief`}
        variant="secondary"
        className="mt-6 w-full"
      >
        {service.price.type === "range" ? "Get started" : "Ask for a quote"}
        <span className="sr-only">: {service.name}</span>
      </ButtonLink>

      <div className="mt-7 flex flex-col gap-6 border-t pt-6 rule">
        {service.lists.map((list) => (
          <div key={list.title}>
            <h4 className="text-sm font-semibold">{list.title}</h4>
            <CheckList items={list.items} className="mt-3 flex flex-col gap-2.5" itemClassName="text-[0.925rem]" />
          </div>
        ))}
        {service.lists.length === 0 ? (
          <p className="text-[0.925rem] leading-relaxed">{service.description}</p>
        ) : null}
      </div>

      <ul className="muted mt-7 flex flex-col gap-2 text-sm leading-relaxed">
        {service.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </article>
  );
}

/** The five services with their prices, three to a row on wide screens. Each card is a subgrid, so prices and buttons in a row line up. */
export function ServiceCards() {
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-y-0">
      {services.map((service, i) => (
        // Row gaps would also open up inside the subgrid cards, so the second row is spaced by a margin.
        <Reveal
          as="li"
          key={service.slug}
          delay={(i % 3) * 0.06}
          className={`xl:row-span-5 xl:grid xl:grid-rows-subgrid ${i >= 3 ? "xl:mt-5" : ""}`}
        >
          <ServiceCard service={service} />
        </Reveal>
      ))}
    </ul>
  );
}
