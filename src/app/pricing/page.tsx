import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Reveal } from "@/components/motion/reveal";
import { PackageGrid } from "@/components/pricing/package-grid";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { extras, pricing } from "@/lib/pricing";
import { faq } from "@/lib/services";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Starting prices for landing pages, AI chatbots and business websites, with a fixed quote before any work starts.",
  path: "/pricing",
});

// The pricing page answers the money questions first.
const pricingIds = ["cost", "time", "revisions", "ownership", "international"];
const pricingQuestions = pricingIds.flatMap((id) => faq.filter((item) => item.id === id));

export default function PricingPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Pricing"
        title="Simple pricing, agreed up front."
        intro={pricing.promise}
      >
        <ButtonLink href="/contact" arrow>
          Ask for a quote
        </ButtonLink>
      </PageHeader>

      <Section tone="paper" aria-labelledby="packages-title" className="section-y">
        <div className="wrap">
          <h2 id="packages-title" className="sr-only">
            Packages
          </h2>
          <PackageGrid />
        </div>
      </Section>

      <Section tone="sand" aria-labelledby="extras-title" className="section-y">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Extras</p>
            <h2 id="extras-title" className="title-lg mt-4">
              Need a little more?
            </h2>
            <p className="prose-copy mt-4">
              Add any of these to a package. They are priced in your quote, so you only pay for
              what you use.
            </p>
          </Reveal>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {extras.map((extra, i) => (
              <Reveal as="li" key={extra.title} delay={(i % 2) * 0.06} className="border-t-2 border-ink pt-5">
                <h3 className="text-lg font-semibold tracking-tight">{extra.title}</h3>
                <p className="muted mt-2 text-[0.975rem] leading-relaxed">{extra.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </Section>

      <Faq tone="paper" items={pricingQuestions} title="Pricing questions" />
      <ContactCta
        title="Not sure which package fits?"
        text="Describe your project and I’ll suggest the right starting point, with a fixed quote. No obligation."
        secondary={{ href: "/services", label: "See services" }}
      />
    </main>
  );
}
