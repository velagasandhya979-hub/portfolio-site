import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { processSteps } from "@/lib/services";

export function Process({ note }: { note?: string }) {
  return (
    <Section tone="navy" aria-labelledby="process-title" className="section-y">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Process</p>
          <h2 id="process-title" className="title-lg mt-4 max-w-xl">
            A simple process, from first message to launch
          </h2>
        </Reveal>

        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, i) => (
            <Reveal as="li" key={step.index} delay={i * 0.07} className="border-t-2 rule pt-6">
              <p className="font-mono text-sm font-medium accent">{step.index}</p>
              <h3 className="title-md mt-4">{step.title}</h3>
              <p className="muted mt-3 text-[0.975rem] leading-relaxed">{step.text}</p>
            </Reveal>
          ))}
        </ol>

        {note ? <p className="muted mt-12 max-w-2xl text-[0.975rem] leading-relaxed">{note}</p> : null}
      </div>
    </Section>
  );
}
