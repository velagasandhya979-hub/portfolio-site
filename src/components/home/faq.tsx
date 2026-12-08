import { Reveal } from "@/components/motion/reveal";
import { Accordion } from "@/components/ui/accordion";
import { Section } from "@/components/ui/section";
import { faq } from "@/lib/services";

export function Faq({ tone = "white" }: { tone?: "white" | "mist" }) {
  return (
    <Section tone={tone} aria-labelledby="faq-title" className="section-y">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-title" className="title-lg mt-4">
            Common questions
          </h2>
          <p className="prose-copy mt-4">
            Straight answers about what&rsquo;s included and what isn&rsquo;t.
          </p>
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-8">
          <Accordion items={[...faq]} />
        </Reveal>
      </div>
    </Section>
  );
}
