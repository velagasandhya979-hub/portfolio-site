import type { Metadata } from "next";
import Link from "next/link";
import { Magnetic } from "@/components/experiments/magnetic-button";
import { ReorderList } from "@/components/experiments/reorder-list";
import { Spotlight } from "@/components/experiments/spotlight";
import { TiltPanel } from "@/components/experiments/tilt-panel";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { Band, type Tone } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { TextRoll } from "@/components/ui/text-roll";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Experiments",
  description:
    "A small lab of interface experiments: magnetic buttons, rolling text, tilt cards, hover masks and drag-to-reorder lists.",
  alternates: { canonical: "/experiments" },
};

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
    <Band tone={tone} aria-labelledby={`lab-${index}`}>
      <div className="wrap grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel index={index}>{category}</SectionLabel>
          <Reveal as="h2" id={`lab-${index}`} className="display-md mt-8">
            {title}
          </Reveal>
          <p className="prose-copy mt-5">{note}</p>
        </div>
        <div className="lg:col-span-8">{children}</div>
      </div>
    </Band>
  );
}

export default function ExperimentsPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Experiments"
        tone="lilac"
        title={
          <>
            The <Hl c="indigo">lab.</Hl>
          </>
        }
        intro="Small interface ideas, built and kept honest: every one works with a keyboard, respects reduced motion, and never hides content behind an effect."
      />

      <Lab
        tone="paper"
        index="01"
        category="Buttons"
        title="Magnetic button"
        note="The button drifts toward your mouse and springs back. Keyboard and touch use it as a normal link."
      >
        <div className="flex min-h-64 items-center justify-center rounded-[2rem] bg-paper-deep">
          <Magnetic>
            <ActionLink href="/contact" variant="accent">
              Let&rsquo;s talk
            </ActionLink>
          </Magnetic>
        </div>
      </Lab>

      <Lab
        tone="sun"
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
                className="roll-host flex items-center justify-between py-6 font-display text-[clamp(2rem,5vw,4rem)] font-extrabold leading-none tracking-[-0.04em]"
              >
                <TextRoll>{label}</TextRoll>
                <span aria-hidden="true" className="text-3xl">&rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
      </Lab>

      <Lab
        tone="peach"
        index="03"
        category="Cards"
        title="Tilt card"
        note="A card that leans toward the pointer, with a highlight that follows it."
      >
        <TiltPanel />
      </Lab>

      <Lab
        tone="indigo"
        index="04"
        category="Effects"
        title="Hover mask reveal"
        note="A second layer shows through a circle that follows your mouse. Touch and keyboard users just read the text."
      >
        <Spotlight />
      </Lab>

      <Lab
        tone="lilac"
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
