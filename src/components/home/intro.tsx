import { Reveal } from "@/components/motion/reveal";
import { ScrollWords } from "@/components/motion/scroll-words";
import { SectionLabel } from "@/components/ui/section-label";

const statement =
  "V.ABHIRAM is a creative technologist who designs and builds premium websites, focused landing pages and AI chatbots — where considered design meets precise engineering.";

export function Intro() {
  return (
    <section className="border-t hairline">
      <div className="wrap py-28 sm:py-40">
        <Reveal>
          <SectionLabel index="01">Introduction</SectionLabel>
        </Reveal>

        <ScrollWords
          text={statement}
          className="display-md mt-14 max-w-[28ch] text-pearl sm:max-w-[34ch] lg:text-[clamp(2.25rem,4.4vw,4rem)]"
        />

        <div className="mt-20 grid gap-10 sm:grid-cols-2 lg:ml-[33.333%] lg:max-w-3xl">
          <Reveal as="p" className="text-base leading-relaxed text-mist">
            The work sits at the intersection of visual craft and interface
            engineering: layouts that hold up under real content, typography
            that carries the tone, and motion that explains rather than
            decorates.
          </Reveal>
          <Reveal as="p" delay={0.1} className="text-base leading-relaxed text-mist">
            Each project starts with clarity — who it is for, what it needs to
            communicate, and what the visitor should do next. Everything after
            that is detail, handled deliberately.
          </Reveal>
        </div>
      </div>
    </section>
  );
}
