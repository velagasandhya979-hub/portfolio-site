import { Reveal } from "@/components/motion/reveal";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";
import { capabilities } from "@/lib/services";

export function Capabilities() {
  return (
    <Band tone="green" className="overflow-hidden" aria-labelledby="toolkit-title">
      <div className="wrap relative py-24 sm:py-32">
        <SectionLabel index="03">Toolkit</SectionLabel>
        <Reveal as="h2" id="toolkit-title" className="display-lg mt-8 max-w-[12ch]">
          What I <Hl c="ink">work with.</Hl>
        </Reveal>

        <div className="mt-14 grid gap-12 sm:mt-20 md:grid-cols-3">
          {capabilities.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.08} className="border-t-2 pt-6 [border-color:var(--fg)]">
              <h3 className="font-display text-2xl font-bold tracking-tight">{group.title}</h3>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border-2 border-[var(--fg)] px-4 py-2 text-sm font-semibold transition-colors duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Sticker
          shape="flower"
          className="float pointer-events-none absolute -top-4 right-[6%] hidden size-28 text-yellow md:block"
        />
      </div>
    </Band>
  );
}
