import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { services } from "@/lib/services";

/**
 * Expanding service panels (the Framer "Expand Cards" pattern).
 * Wide screens: the hovered or focused panel grows and reveals what's
 * included. Smaller screens: a plain stack with everything visible.
 * It is pure CSS, and each panel is a real link, so keyboard focus
 * expands it too.
 */
export function ServicesPreview() {
  return (
    <Band tone="blue" id="services" aria-labelledby="services-title">
      <div className="wrap py-24 sm:py-32">
        <SectionLabel index="02">Services</SectionLabel>
        <Reveal as="h2" id="services-title" className="display-lg mt-8 max-w-[13ch]">
          Three ways to <Hl c="yellow">work together.</Hl>
        </Reveal>

        <ul className="mt-14 flex flex-col gap-4 sm:mt-20 lg:h-[30rem] lg:flex-row">
          {services.map((service) => (
            <li
              key={service.slug}
              className="group/panel flex-1 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:focus-within:grow-[2.2] lg:hover:grow-[2.2]"
            >
              <Link
                href={`/services#${service.slug}`}
                data-band={service.tone}
                data-cursor="Open"
                className="band group/link flex h-full min-h-72 flex-col justify-between gap-10 overflow-hidden rounded-[1.75rem] p-7 sm:p-9"
              >
                <div className="lg:min-w-[19rem]">
                  <p className="eyebrow">{service.index}</p>
                  <h3 className="display-md mt-6">{service.short}</h3>
                  <p className="muted mt-4 max-w-[26rem] text-base leading-relaxed">
                    {service.summary}
                  </p>
                </div>

                <div className="flex items-end justify-between gap-6 lg:min-w-[19rem]">
                  <ul className="flex flex-col gap-1.5 text-sm font-medium transition-opacity duration-500 lg:opacity-0 lg:group-focus-within/panel:opacity-100 lg:group-hover/panel:opacity-100">
                    {service.includes.slice(0, 3).map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-ink" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 group-hover/link:-rotate-45"
                  >
                    <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 8h10.5M9 4l4 4-4 4" />
                    </svg>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}
