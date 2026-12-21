import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `${site.name} is a one-person studio that designs and builds websites, AI chatbots and automations for small businesses.`,
  path: "/about",
});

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
    text: "Case studies describe what was actually built, with real screenshots. No invented numbers, no inflated claims, no fake reviews.",
  },
] as const;

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="About"
        title="A one-person studio."
        intro={`${site.name} designs and builds websites, AI chatbots and automations for small businesses. One person handles every project, from the first conversation to launch day and the support after it, so you always talk to the one who builds it.`}
      >
        <ButtonLink href="/contact" arrow>
          Start a project
        </ButtonLink>
        <ButtonLink href="/work" variant="secondary">
          See my work
        </ButtonLink>
      </PageHeader>

      <Section tone="base" aria-labelledby="approach-title" className="section-y" data-journey="gear">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Approach</p>
            <h2 id="approach-title" className="title-lg mt-4">
              How I think about the work
            </h2>
          </Reveal>

          <ol className="lg:col-span-8">
            {principles.map((item, i) => (
              <Reveal
                as="li"
                key={item.index}
                delay={i * 0.06}
                className="grid gap-4 border-t rule py-8 first:pt-0 first:border-t-0 sm:grid-cols-[4rem_1fr] sm:gap-6"
              >
                <p className="font-mono text-sm font-medium accent">{item.index}</p>
                <div>
                  <h3 className="title-md">{item.title}</h3>
                  <p className="prose-copy mt-3">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </Section>

      <Capabilities />
      <ContactCta />
    </main>
  );
}
