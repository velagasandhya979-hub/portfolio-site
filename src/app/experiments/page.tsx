import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import type { ReactNode } from "react";
import { Magnetic } from "@/components/experiments/magnetic-button";
import { ReorderList } from "@/components/experiments/reorder-list";
import { Spotlight } from "@/components/experiments/spotlight";
import { TiltPanel } from "@/components/experiments/tilt-panel";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section, type Tone } from "@/components/ui/section";
import { TextRoll } from "@/components/ui/text-roll";

export const metadata: Metadata = pageMetadata({
  title: "Experiments",
  description:
    "A small lab of interface experiments: magnetic buttons, rolling text, tilt cards, hover masks and drag-to-reorder lists.",
  path: "/experiments",
});

function Lab({
  tone,
  index,
  category,
  title,
  note,
  children,
}: {
  tone: Tone;
  index: string;
  category: string;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <Section tone={tone} aria-labelledby={`lab-${index}`} className="section-y">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">
            {index} &middot; {category}
          </p>
          <h2 id={`lab-${index}`} className="title-lg mt-4">
            {title}
          </h2>
          <p className="prose-copy mt-4">{note}</p>
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-8">
          {children}
        </Reveal>
      </div>
    </Section>
  );
}

export default function ExperimentsPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Experiments"
        title="Interface experiments."
        intro="Small interface ideas, built and kept honest: every one works with a keyboard, respects reduced motion, and never hides content behind an effect."
      />

      <Lab
        tone="white"
        index="01"
        category="Buttons"
        title="Magnetic button"
        note="The button drifts toward your mouse and springs back. Keyboard and touch use it as a normal link."
      >
        <div className="flex min-h-56 items-center justify-center rounded-xl border border-line bg-mist">
          <Magnetic>
            <ButtonLink href="/contact" arrow>
              Start a project
            </ButtonLink>
          </Magnetic>
        </div>
      </Lab>

      <Lab
        tone="mist"
        index="02"
        category="Text"
        title="Rolling labels"
        note="Hover or focus a link and its label rolls up while a copy slides in. Screen readers hear it once."
      >
        <ul className="flex flex-col border-t rule">
          {["Websites", "Landing pages", "AI chatbots", "Say hello"].map((label) => (
            <li key={label} className="border-b rule">
              <Link
                href="/contact"
                className="roll-host flex items-center justify-between py-5 text-[clamp(1.5rem,3.5vw,2.5rem)] font-extrabold leading-none tracking-tight transition-colors duration-200 hover:text-violet"
              >
                <TextRoll>{label}</TextRoll>
                <span aria-hidden="true" className="text-2xl">&rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
      </Lab>

      <Lab
        tone="white"
        index="03"
        category="Cards"
        title="Tilt card"
        note="A card that leans toward the pointer, with a marker that slides the other way."
      >
        <TiltPanel />
      </Lab>

      <Lab
        tone="mist"
        index="04"
        category="Effects"
        title="Hover mask reveal"
        note="A second layer shows through a circle that follows your mouse. Touch and keyboard users just read the text."
      >
        <Spotlight />
      </Lab>

      <Lab
        tone="white"
        index="05"
        category="Interactive"
        title="Drag to reorder"
        note="Drag a row, or use its arrow buttons. The starting order is my usual process."
      >
        <ReorderList initial={["Brief", "Design", "Build", "Launch"]} />
      </Lab>
    </main>
  );
}
