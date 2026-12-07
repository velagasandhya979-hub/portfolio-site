import { Reveal } from "@/components/motion/reveal";
import { Accordion } from "@/components/ui/accordion";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { faq } from "@/lib/services";

export function Faq() {
  return (
    <Band tone="paper" aria-labelledby="faq-title">
      <div className="wrap grid gap-14 py-24 sm:py-32 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel>FAQ</SectionLabel>
          <Reveal as="h2" id="faq-title" className="display-lg mt-8">
            Good <Hl c="peach">questions.</Hl>
          </Reveal>
        </div>
        <div className="lg:col-span-8">
          <Accordion items={faq.map(({ q, a }) => ({ q, a }))} />
        </div>
      </div>
    </Band>
  );
}
