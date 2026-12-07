import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { SectionLabel } from "@/components/ui/section-label";

export function ContactCta({ index = "05" }: { index?: string }) {
  return (
    <section className="relative isolate overflow-hidden border-t hairline">
      <div className="hero-glow absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
      <div className="wrap py-32 sm:py-48">
        <Reveal>
          <SectionLabel index={index}>Contact</SectionLabel>
        </Reveal>
        <Reveal as="h2" delay={0.08} className="display-xl mt-12 max-w-[14ch] text-pearl">
          Have a project <em className="italic text-ice-bright">in mind?</em>
        </Reveal>
        <Reveal as="p" delay={0.16} className="prose-copy mt-10">
          Tell me what you&rsquo;re building and who it&rsquo;s for. A short
          brief is enough to start the conversation.
        </Reveal>
        <Reveal delay={0.24} className="mt-12 flex flex-wrap items-center gap-4">
          <ActionLink href="/contact">Start a conversation</ActionLink>
          <ActionLink href="/work" variant="ghost">
            See the work first
          </ActionLink>
        </Reveal>
      </div>
    </section>
  );
}
