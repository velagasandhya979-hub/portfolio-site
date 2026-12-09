import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { PriceTag } from "@/components/pricing/price-tag";
import { CheckList } from "@/components/ui/check-list";
import { Section } from "@/components/ui/section";
import { getPackage } from "@/lib/pricing";
import { services } from "@/lib/services";

export function ServicesPreview() {
  return (
    <Section tone="white" aria-labelledby="services-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="services-title" className="title-lg mt-4 max-w-xl">
              Three ways I can help your business online
            </h2>
          </div>
          <Link
            href="/services"
            className="shrink-0 text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
          >
            All services &rarr;
          </Link>
        </Reveal>

        <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
          {services.map((service, i) => {
            const item = getPackage(service.pricedBy);
            return (
              <Reveal
                as="li"
                key={service.slug}
                delay={i * 0.08}
                className="flex flex-col border-t-2 border-navy pt-6"
              >
                <p className="font-mono text-xs font-medium accent">{service.index}</p>
                <h3 className="title-md mt-4">{service.title}</h3>
                <p className="prose-copy mt-3">{service.summary}</p>
                <CheckList
                  items={service.includes.slice(0, 3)}
                  className="mt-6 flex flex-col gap-2.5"
                  itemClassName="text-[0.95rem] font-medium"
                />
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  {item ? <PriceTag item={item} /> : <span />}
                  <Link
                    href={`/services#${service.slug}`}
                    className="pb-1 text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
                  >
                    Details<span className="sr-only">: {service.title}</span> &rarr;
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
