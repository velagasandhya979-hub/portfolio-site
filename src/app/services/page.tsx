import type { Metadata } from "next";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Process } from "@/components/home/process";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { services } from "@/lib/services";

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
        title="Three ways to work together."
        intro="Websites, landing pages and chatbots — each designed and built around what you actually need, and described only as what it really is."
      >
        <ButtonLink href="/contact" arrow>
          Start a project
        </ButtonLink>
      </PageHeader>

      {services.map((service, i) => (
        <Section
          key={service.slug}
          tone={i % 2 === 0 ? "white" : "mist"}
          id={service.slug}
          aria-labelledby={`${service.slug}-title`}
          className="section-y"
        >
          <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow">
                {service.index} &middot; {service.short}
              </p>
              <h2 id={`${service.slug}-title`} className="title-lg mt-4">
                {service.title}
              </h2>
              <p className="prose-copy mt-5">{service.description}</p>
              <p className="mt-6 border-l-2 border-blue pl-4 text-[0.975rem] leading-relaxed">
                <span className="font-bold">Best for: </span>
                <span className="muted">{service.fit}</span>
              </p>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
              <h3 className="eyebrow">What&rsquo;s included</h3>
              <ul className="mt-5 border-t rule">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 border-b rule py-4 text-[0.975rem] font-medium">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="mt-1 size-4 shrink-0 text-blue"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Section>
      ))}

      <Process note="No promises of guaranteed sales or growth — a website can’t honestly offer that. What you get is careful design, clean engineering and a clear description of what has been built." />
      <Faq />
      <ContactCta />
    </main>
  );
}
