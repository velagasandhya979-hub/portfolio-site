import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { contactChannels } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch about a website, landing page or AI chatbot project.",
  alternates: { canonical: "/contact" },
};

const brief = [
  { text: "What the business or project is, in a sentence or two", tone: "bg-yellow" },
  { text: "What you need: a website, a landing page, a chatbot — or not sure yet", tone: "bg-cyan" },
  { text: "Who the visitors are and what you want them to do", tone: "bg-pink" },
  { text: "Any deadline, and a link to any site you like the look of", tone: "bg-green" },
];

export default function ContactPage() {
  const channels = contactChannels();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Contact"
        tone="green"
        title={
          <>
            Let&rsquo;s talk <Hl c="ink">about it.</Hl>
          </>
        }
        intro="A short message is enough to start. Tell me what you’re building and who it’s for."
      />

      <Band tone="paper" aria-labelledby="reach-title">
        <div className="wrap grid gap-20 py-24 sm:py-32 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="01">Reach me</SectionLabel>
            <h2 id="reach-title" className="sr-only">
              Ways to reach me
            </h2>

            {channels.length > 0 ? (
              <ul className="mt-10 border-t rule">
                {channels.map((channel, i) => (
                  <Reveal as="li" key={channel.id} delay={i * 0.06} className="border-b rule">
                    <a
                      href={channel.href}
                      target={channel.href.startsWith("https://") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      data-cursor="Open"
                      className="group -mx-4 flex items-baseline justify-between gap-6 px-4 py-7 transition-colors duration-300 hover:bg-yellow focus-visible:bg-yellow sm:py-9"
                    >
                      <span className="eyebrow">{channel.label}</span>
                      <span className="font-display text-3xl font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere] sm:text-5xl">
                        {channel.display}
                      </span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <Reveal as="p" className="prose-copy mt-10">
                Contact details are being set up and will appear here shortly.
              </Reveal>
            )}
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <SectionLabel index="02">What to include</SectionLabel>
            <ul className="mt-10 flex flex-col gap-3">
              {brief.map((item, i) => (
                <Reveal
                  as="li"
                  key={item.text}
                  delay={i * 0.06}
                  className={`${item.tone} rounded-2xl px-5 py-4 text-base font-medium leading-snug`}
                >
                  {item.text}
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Band>
    </main>
  );
}
