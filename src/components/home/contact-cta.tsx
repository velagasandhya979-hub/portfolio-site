import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";

export function ContactCta() {
  return (
    <Section tone="blue" aria-labelledby="cta-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <h2 id="cta-title" className="title-lg max-w-xl">
              Have a project in mind?
            </h2>
            <p className="lead mt-4">
              A short message is enough to start: what you&rsquo;re building and who it&rsquo;s for.
            </p>
          </div>
          <ButtonLink href="/contact" arrow className="shrink-0">
            Start a project
          </ButtonLink>
        </Reveal>
      </div>
    </Section>
  );
}
