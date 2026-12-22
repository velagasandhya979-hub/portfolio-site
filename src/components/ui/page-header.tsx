import type { CSSProperties, ReactNode } from "react";
import { Section } from "@/components/ui/section";

type PageHeaderProps = {
  label: string;
  title: ReactNode;
  intro: string;
  /** Optional buttons shown under the intro. */
  children?: ReactNode;
};

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Top of every inner page: label, big title, one-sentence intro. */
export function PageHeader({ label, title, intro, children }: PageHeaderProps) {
  return (
    <Section tone="alt" className="border-b rule" journey="spark" journeyClassName="mt-1 size-20 sm:size-24 lg:mt-14 lg:size-36 xl:mt-12 xl:size-56">
      <div className="wrap pb-14 pt-14 sm:pb-20 sm:pt-20">
        <p className="eyebrow rise">{label}</p>
        <h1 className="title-xl rise mt-5 max-w-3xl" style={delay(80)}>
          {title}
        </h1>
        <p className="lead rise mt-6" style={delay(160)}>
          {intro}
        </p>
        {children ? (
          <div className="rise mt-8 flex flex-wrap gap-3" style={delay(240)}>
            {children}
          </div>
        ) : null}
      </div>
    </Section>
  );
}
