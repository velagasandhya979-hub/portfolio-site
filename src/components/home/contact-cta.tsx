import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";

export function ContactCta({
  title = "Have a project in mind?",
  text = "Tell me about it in two minutes. You’ll get a reply with questions or a written quote, and nothing is agreed until you say yes.",
  href = "/contact",
  secondary = { href: "/pricing", label: "See pricing" },
}: {
  title?: string;
  text?: string;
  href?: string;
  /** The second button. Point it somewhere else on the page it would link to. */
  secondary?: { href: string; label: string };
}) {
  return (
    <Section tone="ember" aria-labelledby="cta-title" className="section-y" journey="growth" journeyClassName="mt-1 size-[4.5rem] lg:mt-6 lg:size-44">
      <div className="wrap">
        <Reveal className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <h2 id="cta-title" className="title-lg max-w-2xl">
              {title}
            </h2>
            <p className="lead mt-4">{text}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <ButtonLink href={href} arrow>
              Start a project
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="secondary">
              {secondary.label}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
