import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { services } from "@/lib/services";

export function ServicesPreview() {
  return (
    <Section tone="mist" aria-labelledby="services-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="services-title" className="title-lg mt-4 max-w-xl">
              What I can build for you
            </h2>
          </div>
          <Link
            href="/services"
            className="text-[0.95rem] font-bold text-blue underline-offset-4 hover:underline"
          >
            See all services &rarr;
          </Link>
        </Reveal>

        <ul className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-3">
          {services.map((service, i) => (
            <Reveal as="li" key={service.slug} delay={i * 0.08} className="border-t-2 border-navy pt-6">
              <p className="font-mono text-xs font-medium text-blue">{service.index}</p>
              <h3 className="title-md mt-4">{service.short}</h3>
              <p className="prose-copy mt-3">{service.summary}</p>
              <Link
                href={`/services#${service.slug}`}
                className="mt-6 inline-block text-[0.95rem] font-bold text-blue underline-offset-4 hover:underline"
              >
                Learn more<span className="sr-only">: {service.short}</span> &rarr;
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
