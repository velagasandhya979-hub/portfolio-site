import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";

type PagePlaceholderProps = {
  index: string;
  title: string;
  description: string;
};

/**
 * Minimal shell for routes that are navigable in Phase 1 but whose content
 * arrives in the next implementation phase. Keeps the menu honest — every
 * link resolves to a real page.
 */
export function PagePlaceholder({ index, title, description }: PagePlaceholderProps) {
  return (
    <main id="main" className="flex flex-1 items-center">
      <div className="mx-auto w-full max-w-[1600px] px-5 py-32 sm:px-8">
        <div className="max-w-2xl">
          <Reveal className="mb-8 flex items-center gap-4">
            <span className="font-mono text-xs text-ice">{index}</span>
            <span className="h-px w-14 bg-silver/25" aria-hidden="true" />
            <span className="eyebrow">In progress</span>
          </Reveal>

          <Reveal
            as="h1"
            variant="clip"
            delay={80}
            className="font-display text-[clamp(2.5rem,7vw,5rem)] leading-[1] tracking-[-0.02em] text-pearl"
          >
            {title}
          </Reveal>

          <Reveal as="p" delay={160} className="mt-6 max-w-xl text-base leading-relaxed text-smoke sm:text-lg">
            {description}
          </Reveal>

          <Reveal as="p" delay={220} className="mt-4 text-sm text-smoke/70">
            This page is scheduled for the next implementation phase.
          </Reveal>

          <Reveal delay={300} className="mt-10">
            <ActionLink href="/" variant="ghost">
              Back to home
            </ActionLink>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
