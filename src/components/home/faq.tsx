import { AssistantTrigger } from "@/components/assistant/assistant-trigger";
import { Reveal } from "@/components/motion/reveal";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { faq } from "@/lib/services";

type Item = { q: string; a: string };

export function Faq({
  tone = "mist",
  items = faq,
  title = "Questions clients ask",
}: {
  tone?: "white" | "mist";
  items?: readonly Item[];
  title?: string;
}) {
  return (
    <Section tone={tone} aria-labelledby="faq-title" className="section-y">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title" className="title-lg mt-4">
                {title}
              </h2>
              <p className="prose-copy mt-4">
                Straight answers about price, time and what&rsquo;s included.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div data-band="white" className="band mt-8 rounded-xl border border-line p-6">
                <p className="font-bold">Still have a question?</p>
                <p className="muted mt-2 text-[0.95rem] leading-relaxed">
                  Get an instant answer from the site assistant, or send a message and get a
                  straight reply.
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
