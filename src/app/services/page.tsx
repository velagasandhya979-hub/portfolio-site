import type { Metadata } from "next";
import { Faq } from "@/components/home/faq";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { ProcessCarousel } from "@/components/services/process-carousel";
import { ServiceTabs } from "@/components/services/service-tabs";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { processSteps, services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Premium website design and development, business landing pages, and AI chatbot development.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Services"
        tone="yellow"
        title={
          <>
            Three ways <Hl c="blue">to work</Hl> together.
          </>
        }
        intro="Websites, landing pages and chatbots — each designed and built around what you actually need, and described only as what it really is."
      />

      <Band tone="paper" aria-label="Services">
        <div className="wrap py-20 sm:py-28">
          <ServiceTabs services={services} />
        </div>
      </Band>

      <Band tone="pink" aria-labelledby="process-title">
        <div className="wrap py-24 sm:py-32">
          <SectionLabel index="01">Process</SectionLabel>
          <Reveal as="h2" id="process-title" className="display-lg mt-8 max-w-[14ch]">
            From first message <Hl c="ink">to launch.</Hl>
          </Reveal>
          <div className="mt-14 sm:mt-20">
            <ProcessCarousel steps={processSteps} />
          </div>
          <p className="muted mt-14 max-w-xl border-l-4 pl-6 text-base leading-relaxed [border-color:var(--fg)]">
            No promises of guaranteed sales or growth — a website can&rsquo;t
            honestly offer that. What you get is careful design, clean
            engineering and a clear description of what has been built.
          </p>
        </div>
      </Band>

      <Faq />
      <ContactCta />
    </main>
  );
}
