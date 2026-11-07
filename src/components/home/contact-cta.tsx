import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";

export function ContactCta() {
  return (
    <section
      id="contact-cta"
      aria-labelledby="contact-cta-title"
      className="relative overflow-hidden border-t border-silver/10"
    >
      <div
        aria-hidden="true"
        className="motion-drift pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(140,171,192,0.18),transparent)] blur-2xl"
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 py-28 sm:px-8 sm:py-36">
        <Reveal className="mb-8">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-ice/50" aria-hidden="true" />
            04 — Contact
          </p>
        </Reveal>

        <Reveal
          as="h2"
          variant="clip"
          id="contact-cta-title"
          className="max-w-4xl font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.02] tracking-[-0.02em] text-pearl"
        >
          Have something in mind?
          <br />
          <span className="italic text-silver">Let&apos;s make it real.</span>
        </Reveal>

        <Reveal delay={150} className="mt-12 flex flex-wrap items-center gap-4">
          <ActionLink href="/contact">Start a conversation</ActionLink>
          <ActionLink href="/work" variant="ghost">
            See the work first
          </ActionLink>
        </Reveal>
      </div>
    </section>
  );
}
