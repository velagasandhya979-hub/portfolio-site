import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { capabilities } from "@/lib/services";

export function Capabilities({ index = "04" }: { index?: string }) {
  return (
    <section className="border-t hairline">
      <div className="wrap py-28 sm:py-40">
        <Reveal>
          <SectionLabel index={index}>Capabilities</SectionLabel>
        </Reveal>
        <Reveal as="h2" delay={0.08} className="display-lg mt-10 max-w-[18ch] text-pearl">
          The tools behind <em className="italic text-ice-bright">the work.</em>
        </Reveal>

        <div className="mt-20 grid gap-14 sm:grid-cols-3 sm:gap-10">
          {capabilities.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.08}>
              <h3 className="eyebrow border-b hairline pb-5">{group.title}</h3>
              <ul className="mt-6 flex flex-col gap-3">
                {group.items.map((item) => (
                  <li key={item} className="font-display text-2xl leading-tight text-pearl sm:text-[1.75rem]">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
