import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { services } from "@/lib/services";

export function ServicesPreview() {
  return (
    <section className="border-t hairline">
      <div className="wrap grid gap-16 py-28 sm:py-40 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <SectionLabel index="03">What I do</SectionLabel>
            </Reveal>
            <Reveal as="h2" delay={0.08} className="display-lg mt-10 text-pearl">
              Three ways to <em className="italic text-ice-bright">work together.</em>
            </Reveal>
          </div>
        </div>

        <ul className="lg:col-span-8">
          {services.map((service, i) => (
            <Reveal as="li" key={service.slug} delay={i * 0.08} className="border-t hairline last:border-b">
              <Link
                href={`/services#${service.slug}`}
                className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-6 gap-y-3 py-9 sm:gap-x-10 sm:py-12"
              >
                <span className="pt-2 font-mono text-xs text-ice">{service.index}</span>
                <div>
                  <h3 className="font-display text-3xl leading-tight tracking-[-0.02em] text-pearl transition-transform duration-500 ease-out-soft group-hover:translate-x-2 sm:text-4xl">
                    {service.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">
                    {service.summary}
                  </p>
                </div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="mt-3 size-5 text-smoke transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-ice-bright"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
                </svg>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
