import type { Metadata } from "next";
import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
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
        index="04"
        label="Services"
        title={["Three ways", <em key="w" className="italic text-ice-bright">to work together.</em>]}
        intro="Websites, landing pages and chatbots — each designed and built around what you actually need, and described only as what it really is."
      />

      <section aria-label="Services">
        {services.map((service) => (
          <article
            key={service.slug}
            id={service.slug}
            className="border-t hairline"
          >
            <div className="wrap grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Reveal>
                  <SectionLabel index={service.index}>Service</SectionLabel>
                </Reveal>
                <Reveal as="h2" delay={0.08} className="display-md mt-10 text-pearl">
                  {service.title}
                </Reveal>
              </div>

              <div className="lg:col-span-6 lg:col-start-7">
                <Reveal as="p" className="prose-copy">
                  {service.description}
                </Reveal>

                <Reveal delay={0.08} className="mt-12">
                  <h3 className="eyebrow border-b hairline pb-4">What&rsquo;s included</h3>
                  <ul>
                    {service.includes.map((item) => (
                      <li
                        key={item}
                        className="flex gap-4 border-b hairline py-4 text-base text-pearl"
                      >
                        <span className="mt-2.5 size-1 shrink-0 rounded-full bg-ice" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal as="p" delay={0.12} className="mt-8 text-sm leading-relaxed text-smoke">
                  <span className="text-mist">A good fit for:</span> {service.fit}
                </Reveal>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="border-t hairline">
        <div className="wrap py-28 sm:py-40">
          <Reveal>
            <SectionLabel index="04">Process</SectionLabel>
          </Reveal>
          <Reveal as="h2" delay={0.08} className="display-lg mt-10 max-w-[16ch] text-pearl">
            From first message <em className="italic text-ice-bright">to launch.</em>
          </Reveal>

          <ol className="mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step, i) => (
              <Reveal as="li" key={step.index} delay={i * 0.08} className="border-t hairline pt-6">
                <span className="font-mono text-xs text-ice">{step.index}</span>
                <h3 className="mt-5 font-display text-3xl text-pearl">{step.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-mist">{step.text}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal as="p" delay={0.1} className="mt-20 max-w-xl border-l border-ice/40 pl-6 text-sm leading-relaxed text-mist">
            No promises of guaranteed sales or growth — a website can&rsquo;t
            honestly offer that. What you get is careful design, clean
            engineering and a clear description of what has been built.
          </Reveal>
        </div>
      </section>

      <Capabilities index="05" />
      <ContactCta index="06" />
    </main>
  );
}
