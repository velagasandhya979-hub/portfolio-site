import type { Metadata } from "next";
import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { StackCard, StackList } from "@/components/work/stack";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a creative technologist who designs and builds websites, landing pages and AI chatbots.`,
  alternates: { canonical: "/about" },
};

const principles = [
  {
    index: "01",
    tone: "yellow",
    title: "Clarity before decoration",
    text: "Every page needs a reason: who it is for, what it says, and what the visitor should do next. Visual ambition supports that — it never obscures it.",
  },
  {
    index: "02",
    tone: "cyan",
    title: "Design and engineering together",
    text: "Layout, typography, motion and code are decided as one piece of work, so the finished site holds together under real content and real devices.",
  },
  {
    index: "03",
    tone: "pink",
    title: "Say only what is true",
    text: "Case studies describe what was actually built. No invented numbers, no inflated claims — just honest work, clearly shown.",
  },
] as const;

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="About"
        tone="blue"
        title={
          <>
            A creative <Hl c="yellow">technologist.</Hl>
          </>
        }
        intro={`${site.name} designs and builds premium websites, focused landing pages and AI chatbots — work where considered design meets precise engineering.`}
      />

      <Band tone="paper" aria-labelledby="approach-title">
        <div className="wrap py-24 sm:py-32">
          <SectionLabel index="01">Approach</SectionLabel>
          <Reveal as="h2" id="approach-title" className="display-lg mt-8 max-w-[14ch]">
            How I think about <Hl c="orange">the work.</Hl>
          </Reveal>

          <StackList total={principles.length} className="mt-14 sm:mt-20">
            {principles.map((item, i) => (
              <StackCard key={item.index} index={i}>
                <article
                  data-band={item.tone}
                  className="band grid gap-8 rounded-[2rem] p-7 sm:p-10 lg:min-h-[24rem] lg:grid-cols-12 lg:p-14"
                >
                  <p className="font-display text-7xl font-extrabold leading-none tracking-[-0.05em] lg:col-span-3 lg:text-9xl">
                    {item.index}
                  </p>
                  <div className="lg:col-span-8 lg:col-start-5">
                    <h3 className="display-md">{item.title}</h3>
                    <p className="lead muted mt-6">{item.text}</p>
                  </div>
                </article>
              </StackCard>
            ))}
          </StackList>
        </div>
      </Band>

      <Capabilities />
      <ContactCta />
    </main>
  );
}
