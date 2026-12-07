import type { Metadata } from "next";
import { MagneticButton } from "@/components/experiments/magnetic-button";
import { ReorderList } from "@/components/experiments/reorder-list";
import { TiltPanel } from "@/components/experiments/tilt-panel";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Experiments",
  description:
    "Small interactive interface studies built with Motion: spring physics, pointer-driven depth and drag-to-reorder.",
  alternates: { canonical: "/experiments" },
};

const experiments = [
  {
    index: "01",
    title: "Magnetic button",
    technique: "Spring physics",
    text: "A control that leans toward the cursor. The pull is capped and springy, and the button works the same with or without it.",
    demo: <MagneticButton />,
  },
  {
    index: "02",
    title: "Tilt panel",
    technique: "Pointer-driven depth",
    text: "A panel that rotates toward the pointer with a light that follows it. Driven by motion values, so it never re-renders React.",
    demo: <TiltPanel />,
  },
  {
    index: "03",
    title: "Drag to reorder",
    technique: "Gesture + keyboard",
    text: "Drag the rows into a new order — or use the arrow buttons. Every pointer interaction has a keyboard equivalent.",
    demo: <ReorderList />,
  },
];

export default function ExperimentsPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        index="05"
        label="Experiments"
        title={["Small studies,", <em key="w" className="italic text-ice-bright">in motion.</em>]}
        intro="Interface experiments built with Motion — the same library that powers the animation across this site. Try them."
      />

      <section aria-label="Experiments">
        {experiments.map((item) => (
          <article key={item.index} className="border-t hairline">
            <div className="wrap grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <Reveal>
                  <p className="eyebrow">
                    <span className="text-ice">{item.index}</span>
                    <span className="mx-3 text-silver/30">/</span>
                    {item.technique}
                  </p>
                  <h2 className="display-md mt-8 text-pearl">{item.title}</h2>
                  <p className="mt-6 max-w-sm text-base leading-relaxed text-mist">
                    {item.text}
                  </p>
                </Reveal>
              </div>

              <Reveal delay={0.1} className="lg:col-span-8">
                <div className="border hairline bg-abyss/60">{item.demo}</div>
              </Reveal>
            </div>
          </article>
        ))}
      </section>

      <ContactCta index="06" />
    </main>
  );
}
