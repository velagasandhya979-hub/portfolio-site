import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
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
  "What the business or project is, in a sentence or two",
  "What you need: a website, a landing page, a chatbot — or not sure yet",
  "Who the visitors are and what you want them to do",
  "Any deadline, and a link to any site you like the look of",
];

export default function ContactPage() {
  const channels = contactChannels();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        index="06"
        label="Contact"
        title={["Let’s talk", <em key="w" className="italic text-ice-bright">about your project.</em>]}
        intro="A short message is enough to start. Tell me what you’re building and who it’s for."
      />

      <section className="border-t hairline">
        <div className="wrap grid gap-20 py-24 sm:py-32 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel index="01">Reach me</SectionLabel>
            </Reveal>

            {channels.length > 0 ? (
              <ul className="mt-12">
                {channels.map((channel, i) => (
                  <Reveal as="li" key={channel.id} delay={i * 0.06} className="border-t hairline last:border-b">
                    <a
                      href={channel.href}
                      target={channel.href.startsWith("https://") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="group flex items-baseline justify-between gap-6 py-7 sm:py-9"
                    >
                      <span className="eyebrow">{channel.label}</span>
                      <span className="font-display text-3xl text-pearl transition-colors duration-300 [overflow-wrap:anywhere] group-hover:text-ice-bright sm:text-5xl">
                        {channel.display}
                      </span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <Reveal as="p" className="prose-copy mt-12">
                Contact details are being set up and will appear here shortly.
              </Reveal>
            )}
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal>
              <SectionLabel index="02">What to include</SectionLabel>
            </Reveal>
            <ul className="mt-12 flex flex-col">
              {brief.map((item, i) => (
                <Reveal as="li" key={item} delay={i * 0.06} className="flex gap-4 border-t hairline py-5 text-base leading-relaxed text-mist last:border-b">
                  <span className="mt-2.5 size-1 shrink-0 rounded-full bg-ice" aria-hidden="true" />
                  {item}
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
