import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { capabilities } from "@/lib/services";

export function Capabilities() {
  return (
    <Section tone="mist" aria-labelledby="capabilities-title" className="section-y">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Capabilities</p>
          <h2 id="capabilities-title" className="title-lg mt-4 max-w-xl">
            Tools I work with
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {capabilities.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.08} className="border-t-2 border-navy pt-6">
              <h3 className="title-md">{group.title}</h3>
              <ul className="mt-5 flex flex-col gap-2.5">
                {group.items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[0.975rem] font-medium">
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-violet" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
