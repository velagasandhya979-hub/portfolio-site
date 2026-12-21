import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Reveal } from "@/components/motion/reveal";
import { ComboOffer } from "@/components/pricing/combo-offer";
import { Plans } from "@/components/pricing/plans";
import { PriceTag } from "@/components/pricing/price-tag";
import { ServiceCards } from "@/components/pricing/service-cards";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { addOns, externalCosts, formatPrice, pricing, servicePrices } from "@/lib/pricing";
import { faqItems } from "@/lib/services";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  // Built from pricing.ts so the search-result text can't drift from the price cards.
  description: `Starting prices for AI website development (${formatPrice(servicePrices.website)}), basic AI chatbots (${formatPrice(servicePrices["basic-chatbot"])}), advanced chatbots and automation, plus maintenance plans and add-ons.`,
  path: "/pricing",
});

// The pricing page answers the money questions first.
const pricingQuestions = faqItems(["cost", "revisions", "external", "maintenance", "combo", "ownership", "time"]);

export default function PricingPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader label="Pricing" title="Simple pricing, agreed up front." intro={pricing.promise}>
        <ButtonLink href="/contact" arrow>
          Ask for a quote
        </ButtonLink>
      </PageHeader>

      <Section tone="base" aria-labelledby="services-title" className="section-y" data-journey="blocks">
        <div className="wrap">
          <h2 id="services-title" className="sr-only">
            Services
          </h2>
          <ServiceCards />
        </div>
      </Section>

      <ComboOffer />
      <Plans />

      <Section tone="base" aria-labelledby="extras-title" className="section-y">
        <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">Add-ons</p>
              <h2 id="extras-title" className="title-lg mt-5">
                Optional extras
              </h2>
              <p className="prose-copy mt-4">
                Added only when you ask for them, and never included in a service automatically.
              </p>
            </Reveal>
            <ul className="mt-10 border-t-2 border-fg">
              {addOns.map((addOn, i) => (
                <Reveal
                  as="li"
                  key={addOn.name}
                  delay={i * 0.05}
                  className="grid gap-3 border-b py-6 rule sm:grid-cols-[1fr_auto] sm:gap-x-10"
                >
                  <h3 className="text-lg font-semibold tracking-tight">{addOn.name}</h3>
                  <div className="sm:row-span-2">
                    <PriceTag price={addOn.price} alignRight />
                  </div>
                  <p className="muted max-w-xl text-[0.975rem] leading-relaxed">{addOn.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>

          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-xl border border-line bg-raised p-6 sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight">Paid separately</h2>
              <p className="muted mt-2 text-[0.95rem] leading-relaxed">
                Not part of any development fee, unless your quote expressly includes them. I tell
                you which ones apply before we start.
              </p>
              <ul className="mt-5 flex flex-col gap-2.5 border-t pt-5 rule">
                {externalCosts.map((cost) => (
                  <li key={cost} className="flex gap-2.5 text-[0.925rem] leading-snug">
                    <span aria-hidden="true" className="mt-[0.55em] h-0.5 w-3 shrink-0 bg-[var(--muted)]" />
                    {cost}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Section>

      <Faq tone="alt" items={pricingQuestions} title="Pricing questions" />
      <ContactCta
        title="Not sure what you need?"
        text="Describe your project and I’ll suggest the right starting point, with a written quote. No obligation."
        secondary={{ href: "/services", label: "See services" }}
      />
    </main>
  );
}
