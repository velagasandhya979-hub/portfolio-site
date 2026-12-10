import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Section, type Tone } from "@/components/ui/section";
import { processSteps } from "@/lib/services";

/**
 * Workflow: five steps on one track. When the list scrolls into view the
 * ember line draws across it and each step's pixel fills in as the line
 * reaches it (styles under "Workflow track" in globals.css). Without
 * JavaScript, or with reduced motion, the finished track simply shows.
 */
export function Process({ note, tone = "paper" }: { note?: string; tone?: Tone }) {
  return (
    <Section tone={tone} id="workflow" aria-labelledby="process-title" className="section-y">
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow">Workflow</p>
            <h2 id="process-title" className="title-lg mt-5">
              From first message to launch, in five clear steps
            </h2>
          </div>
          <p className="prose-copy lg:col-span-5">
            You always know what happens next, and nothing starts until you have agreed the quote.
          </p>
        </Reveal>

        <Reveal className="relative mt-16 lg:mt-20">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[0.4375rem] top-2 w-0.5 bg-[var(--rule)] lg:inset-x-0 lg:bottom-auto lg:top-[0.4375rem] lg:h-0.5 lg:w-auto"
          >
            <span className="workflow-fill absolute inset-0 bg-[var(--pixel)]" />
          </div>

          <ol className="grid gap-12 lg:grid-cols-5 lg:gap-8">
            {processSteps.map((step, i) => (
              <li
                key={step.index}
                className="relative pl-12 lg:pl-0 lg:pt-14"
                style={{ "--i": i } as CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className="workflow-marker absolute left-0 top-0.5 size-3.5 border-2 border-[var(--fg)] bg-[var(--pixel)] lg:top-0"
                />
                <p className="muted font-mono text-xs tracking-[0.14em]">{step.index}</p>
                <h3 className="title-md mt-3">{step.title}</h3>
                <p className="muted mt-3 max-w-[22rem] text-[0.975rem] leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        {note ? <p className="muted mt-14 max-w-2xl text-[0.975rem] leading-relaxed">{note}</p> : null}
      </div>
    </Section>
  );
}
