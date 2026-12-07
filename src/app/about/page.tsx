import type { Metadata } from "next";
import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a creative technologist who designs and builds websites, landing pages and AI chatbots.`,
  alternates: { canonical: "/about" },
};

const principles = [
  {
    index: "01",
    title: "Clarity before decoration",
    text: "Every page needs a reason: who it is for, what it says, and what the visitor should do next. Visual ambition supports that — it never obscures it.",
  },
  {
    index: "02",
    title: "Design and engineering together",
    text: "Layout, typography, motion and code are decided as one piece of work, so the finished site holds together under real content and real devices.",
  },
  {
    index: "03",
    title: "Say only what is true",
    text: "Case studies describe what was actually built. No invented numbers, no inflated claims — just honest work, clearly shown.",
  },
];

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        index="02"
        label="About"
        title={["A creative", <em key="w" className="italic text-ice-bright">technologist.</em>]}
        intro={`${site.name} designs and builds premium websites, focused landing pages and AI chatbots — work where considered design meets precise engineering.`}
      />

      <section className="border-t hairline">
        <div className="wrap grid gap-16 py-28 sm:py-40 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionLabel index="01">Approach</SectionLabel>
            </Reveal>
            <Reveal as="h2" delay={0.08} className="display-md mt-10 text-pearl">
              How I think about <em className="italic text-ice-bright">the work.</em>
            </Reveal>
          </div>

          <ol className="lg:col-span-8">
            {principles.map((item, i) => (
              <Reveal as="li" key={item.index} delay={i * 0.08} className="grid grid-cols-[auto_1fr] gap-x-8 border-t hairline py-10 last:border-b">
                <span className="pt-2 font-mono text-xs text-ice">{item.index}</span>
                <div>
                  <h3 className="font-display text-3xl text-pearl sm:text-4xl">{item.title}</h3>
                  <p className="prose-copy mt-4">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <Capabilities index="02" />
      <ContactCta index="03" />
    </main>
  );
}
