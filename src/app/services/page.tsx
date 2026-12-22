import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Process } from "@/components/home/process";
import { Reveal } from "@/components/motion/reveal";
import { ComboOffer } from "@/components/pricing/combo-offer";
import { PriceTag } from "@/components/pricing/price-tag";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import type { ShapeName } from "@/components/scene/shapes";
import type { ServiceSlug } from "@/lib/pricing";
import { services } from "@/lib/services";

// The 3D object the pixel scene builds beside each service.
const serviceIcon: Record<ServiceSlug, ShapeName> = {
  website: "browser",
  "basic-chatbot": "chat",
  "advanced-chatbot": "network",
  "lead-setup": "funnel",
  automation: "gear",
};

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "AI website development, basic and advanced AI chatbots, and automation for small businesses, each scoped around what your business needs.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Services"
        title="What I can build for you."
        intro="AI website development, AI chatbots and automation. Each one is planned around what your business actually needs, with a written quote before anything starts."
      >
        <ButtonLink href="/contact" arrow>
          Start a project
        </ButtonLink>
        <ButtonLink href="/pricing" variant="secondary">
          See pricing
        </ButtonLink>
      </PageHeader>

      {services.map((service, i) => (
        <Section
          key={service.slug}
          tone={i % 2 === 0 ? "base" : "alt"}
          id={service.slug}
          aria-labelledby={`${service.slug}-title`}
          className="section-y"
          journey={serviceIcon[service.slug]}
        >
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow">
                {service.index} &middot; Service
              </p>
              <h2 id={`${service.slug}-title`} className="title-lg mt-4">
                {service.title}
              </h2>
              <p className="prose-copy mt-5">{service.description}</p>
              <p className="mt-6 border-l-2 border-ember pl-4 text-[0.975rem] leading-relaxed">
                <span className="font-semibold">Best for: </span>
                <span className="muted">{service.bestFor}</span>
              </p>
              {service.example ? (
                <Link
                  href={`/work/${service.example.slug}`}
                  className="mt-6 inline-block text-[0.95rem] font-semibold accent underline-offset-4 hover:underline"
                >
                  {service.example.label} &rarr;
                </Link>
              ) : null}
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
              <div className="flex flex-col gap-8">
                {service.lists.map((list) => (
                  <div key={list.title}>
                    <h3 className="eyebrow">{list.title}</h3>
                    <CheckList
                      items={list.items}
                      className="mt-5 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-3.5"
                      itemClassName="text-[0.975rem] font-medium"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                <PriceTag price={service.price} />
                <ButtonLink href={`/contact?package=${service.slug}#brief`} className="h-11 px-5">
                  {service.price.type === "range" ? "Get started" : "Ask for a quote"}
                  <span className="sr-only">: {service.title}</span>
                </ButtonLink>
              </div>
              <ul className="muted mt-6 flex flex-col gap-2 text-sm leading-relaxed">
                {service.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Section>
      ))}

      <ComboOffer />
      <Process note="No promises of guaranteed sales or rankings: a website can’t honestly offer that. What you get is careful design, clean code and a clear description of what has been built." />
      <Faq tone="alt" />
      <ContactCta />
    </main>
  );
}
