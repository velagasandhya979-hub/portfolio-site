import type { CSSProperties, ReactNode } from "react";
import { Band, type Tone } from "@/components/ui/band";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";

type PageHeaderProps = {
  label: string;
  title: ReactNode;
  intro: string;
  tone?: Tone;
};

/**
 * Top of every inner page. The heading uses CSS entrances so it paints
 * immediately. Two decorative stickers sit in the bottom-right corner, clear
 * of the heading, which can run wide on long titles.
 */
export function PageHeader({ label, title, intro, tone = "paper" }: PageHeaderProps) {
  return (
    <Band tone={tone} className="overflow-hidden">
      <div className="wrap relative pb-20 pt-36 sm:pb-28 sm:pt-44">
        <div className="rise">
          <SectionLabel>{label}</SectionLabel>
        </div>

        <h1 className="display-xl rise mt-8 max-w-[14ch]" style={{ "--d": "90ms" } as CSSProperties}>
          {title}
        </h1>

        <p className="lead muted rise mt-10" style={{ "--d": "220ms" } as CSSProperties}>
          {intro}
        </p>

        <Sticker
          shape="burst"
          className="spin-slow pop pointer-events-none absolute bottom-14 right-[5%] hidden size-28 text-[color:var(--ring)] md:block lg:size-36"
        />
        <Sticker
          shape="flower"
          className="float pointer-events-none absolute bottom-32 right-[19%] hidden size-14 text-ink/90 lg:block"
        />
      </div>
    </Band>
  );
}
