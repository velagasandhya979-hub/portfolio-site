import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Process } from "@/components/home/process";
import { Reveal } from "@/components/motion/reveal";
import { PriceTag } from "@/components/pricing/price-tag";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { getPackage } from "@/lib/pricing";
import { services } from "@/lib/services";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Landing pages, multi-page business websites and AI chatbots, designed and built from scratch, with clear starting prices.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Services"
        title="What I can build for you."
        intro="Landing pages, business websites and AI chatbots. Each one designed and built around what your business actually needs, with a clear price before anything starts."
      >
        <ButtonLink href="/contact" arrow>
          Start a project
        </ButtonLink>
        <ButtonLink href="/pricing" variant="secondary">
          See pricing
        </ButtonLink>
      </PageHeader>

      {services.map((service, i) => {
        const item = getPackage(service.pricedBy);
        return (
          <Section
            key={service.slug}
            tone={i % 2 === 0 ? "white" : "mist"}
            id={service.slug}
            aria-labelledby={`${service.slug}-title`}
            className="section-y"
          >
            <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="lg:col-span-6">
                <p className="eyebrow">
                  {service.index} &middot; {service.short}
                </p>
                <h2 id={`${service.slug}-title`} className="title-lg mt-4">
                  {service.title}
                </h2>
                <p className="prose-copy mt-5">{service.description}</p>
                <p className="mt-6 border-l-2 border-violet pl-4 text-[0.975rem] leading-relaxed">
                  <span className="font-bold">Best for: </span>
                  <span className="muted">{service.fit}</span>
                </p>
                {service.example ? (
                  <Link
                    href={`/work/${service.example.slug}`}
                    className="mt-6 inline-block text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
                  >
                    {service.example.label} &rarr;
                  </Link>
                ) : null}
              </Reveal>

              <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
                <h3 className="eyebrow">What&rsquo;s included</h3>
                <CheckList
                  items={service.includes}
                  className="mt-5 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-4"
                  itemClassName="text-[0.975rem] font-medium"
                />
                <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                  {item ? <PriceTag item={item} /> : null}
                  <ButtonLink href={`/contact?package=${service.pricedBy}#brief`} className="h-11 px-5">
                    {item?.from === null ? "Get a quote" : "Get started"}
                    <span className="sr-only">: {service.title}</span>
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
          </Section>
        );
      })}

      <Process tone="navy" note="No promises of guaranteed sales or rankings: a website can’t honestly offer that. What you get is careful design, clean code and a clear description of what has been built." />
      <Faq tone="white" />
      <ContactCta />
    </main>
  );
}
