import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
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
        label="Contact"
        title="Let’s talk about your project."
        intro="A short message is enough to start. Tell me what you’re building and who it’s for."
      />

      <Section tone="white" aria-labelledby="reach-title" className="section-y">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">Reach me</p>
            <h2 id="reach-title" className="title-lg mt-4">
              Ways to get in touch
            </h2>

            {channels.length > 0 ? (
              <ul className="mt-8 border-t rule">
                {channels.map((channel, i) => (
                  <Reveal as="li" key={channel.id} delay={i * 0.05} className="border-b rule">
                    <a
                      href={channel.href}
                      target={channel.href.startsWith("https://") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="group -mx-4 flex flex-col gap-1 px-4 py-5 transition-colors duration-200 hover:bg-mist focus-visible:bg-mist sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-slate">
                        {channel.label}
                      </span>
                      <span className="text-xl font-bold tracking-tight [overflow-wrap:anywhere] group-hover:text-blue sm:text-2xl">
                        {channel.display}
                      </span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <Reveal as="p" className="prose-copy mt-8 border-l-2 border-blue pl-4">
                Contact details are being set up and will appear here shortly.
              </Reveal>
            )}
          </div>

          <div className="lg:col-span-5">
            <p className="eyebrow">What to include</p>
            <h2 className="title-md mt-4">A good first message covers</h2>
            <ul className="mt-6 border-t rule">
              {brief.map((item, i) => (
                <Reveal
                  as="li"
                  key={item}
                  delay={i * 0.05}
                  className="flex items-start gap-3 border-b rule py-4 text-[0.975rem] font-medium leading-snug"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="mt-0.5 size-4 shrink-0 text-blue"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 8.5l3.2 3.2L13 4.8" />
                  </svg>
                  {item}
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </main>
  );
}
