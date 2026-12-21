import { AssistantTrigger } from "@/components/assistant/assistant-trigger";
import { Reveal } from "@/components/motion/reveal";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { faq } from "@/lib/services";

type Item = { q: string; a: string };

export function Faq({
  tone = "alt",
  items = faq,
  title = "Questions clients ask",
}: {
  tone?: "base" | "alt";
  items?: readonly Item[];
  title?: string;
}) {
  return (
    <Section tone={tone} aria-labelledby="faq-title" className="section-y" data-journey="question">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title" className="title-lg mt-4">
                {title}
              </h2>
              <p className="prose-copy mt-4">
                What people usually ask before they start a project.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div data-band="base" className="band mt-8 rounded-xl border border-line p-6">
                <p className="font-semibold">Still have a question?</p>
                <p className="muted mt-2 text-[0.95rem] leading-relaxed">
                  Get an instant answer from the site assistant, or send me a message and I&rsquo;ll
                  reply myself.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <AssistantTrigger variant="secondary" className="h-11 px-5">
                    Ask a question
                  </AssistantTrigger>
                  <ButtonLink href="/contact" className="h-11 px-5">
                    Contact
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.08} className="lg:col-span-8">
          <Accordion items={[...items]} />
        </Reveal>
      </div>
    </Section>
  );
}
