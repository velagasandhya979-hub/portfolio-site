"use client";

import { useEffect, useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Section, type Tone } from "@/components/ui/section";
import { processSteps } from "@/lib/services";

/**
 * How We Work: seven connected stages. A row of nodes on wide screens, a
 * vertical flow below that.
 *
 * As the diagram scrolls through the screen, the ember line fills in step
 * with the scroll and each node fills when the line reaches it (styles under
 * "How We Work track" in globals.css). Without JavaScript, or with reduced
 * motion, the finished diagram simply shows.
 */
export function Process({ note, tone = "base" }: { note?: string; tone?: Tone }) {
  const diagramRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const diagram = diagramRef.current;
    const track = trackRef.current;
    if (!diagram || !track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = [...diagram.querySelectorAll<HTMLElement>("[data-node]")];
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = track.getBoundingClientRect();
      const across = line.width > line.height;
      const view = window.innerHeight;
      // 0 when the line's start is 85% of the way down the screen, 1 when its end passes 55%.
      const start = view * 0.85;
      const travel = (across ? 0 : line.height) + view * 0.3;
      const progress = Math.min(1, Math.max(0, (start - line.top) / travel));

      diagram.style.setProperty("--p", progress.toFixed(4));
      for (const node of nodes) {
        const box = node.getBoundingClientRect();
        const at = across
          ? (box.left + box.width / 2 - line.left) / line.width
          : (box.top + box.height / 2 - line.top) / line.height;
        node.toggleAttribute("data-on", progress >= at - 0.001);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    diagram.setAttribute("data-live", "");
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      diagram.removeAttribute("data-live");
    };
  }, []);

  return (
    <Section tone={tone} id="how-we-work" aria-labelledby="process-title" className="section-y" journey="gear" journeyClassName="mt-2 size-24 lg:mt-7 lg:size-52">
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow">Process</p>
            <h2 id="process-title" className="title-lg mt-5">
              How We Work
            </h2>
          </div>
          <p className="prose-copy lg:col-span-5 lg:mt-28">
            Seven stages, from the first conversation to support after launch. You always know what
            happens next, and nothing is built until you have agreed the plan.
          </p>
        </Reveal>

        <div ref={diagramRef} className="how-diagram relative mt-16 lg:mt-20">
          {/* The line runs through the centre of every node. */}
          <div
            ref={trackRef}
            aria-hidden="true"
            className="absolute bottom-0 left-[1.1875rem] top-5 w-0.5 bg-[var(--rule)] xl:inset-x-0 xl:bottom-auto xl:top-[1.1875rem] xl:h-0.5 xl:w-auto"
          >
            <span className="how-fill absolute inset-0 bg-[var(--pixel)]" />
          </div>

          <ol className="relative grid gap-10 sm:gap-12 xl:grid-cols-7 xl:gap-5">
            {processSteps.map((step) => (
              <li
                key={step.index}
                className="grid grid-cols-[2.5rem_1fr] content-start gap-x-5 sm:grid-cols-[2.5rem_11rem_1fr] sm:gap-x-8 xl:grid-cols-1 xl:gap-x-0"
              >
                <span
                  data-node
                  aria-hidden="true"
                  className="how-node grid size-10 place-items-center border-2 border-[var(--fg)] font-mono text-[0.8125rem] font-medium"
                >
                  {step.index}
                </span>
                <h3 className="title-md self-center sm:self-start sm:pt-1.5 xl:mt-6 xl:pt-0">
                  <span className="sr-only">Step {Number(step.index)}: </span>
                  {step.title}
                </h3>
                <p className="muted col-start-2 mt-2 max-w-[32rem] text-[0.975rem] leading-relaxed sm:col-start-3 sm:mt-0 sm:pt-2 xl:col-start-1 xl:mt-3 xl:pt-0 xl:text-[0.9375rem]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {note ? <p className="muted mt-14 max-w-2xl text-[0.975rem] leading-relaxed">{note}</p> : null}
      </div>
    </Section>
  );
}
