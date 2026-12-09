import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantTrigger } from "@/components/assistant/assistant-trigger";
import { BriefForm } from "@/components/contact/brief-form";
import { BriefFormFromParams } from "@/components/contact/brief-form-from-params";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { contactChannels } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "Send a short project brief for a landing page, website or AI chatbot, and get a reply with questions or a fixed quote.",
  alternates: { canonical: "/contact" },
};

const nextSteps = [
  { title: "I read your brief", text: "And reply personally, usually with a few questions about your business." },
  { title: "You get a fixed quote", text: "Scope, price and timeline in writing, so you know exactly what you’re agreeing to." },
  { title: "Work starts when you say yes", text: "Not before. If the quote isn’t right for you, there’s no obligation." },
];

export default function ContactPage() {
  const channels = contactChannels();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Contact"
        title="Start a project."
        intro="Tell me what you need. It takes about two minutes, and your brief opens in your own email or WhatsApp, ready to send."
      />

      <Section tone="white" aria-labelledby="brief-title" className="section-y">
        <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-16">
          <div id="brief" className="lg:col-span-7">
            <h2 id="brief-title" className="title-md">
              Your project brief
            </h2>
            <p className="muted mt-2 text-[0.975rem]">
              Only the description is required. Everything else helps me reply with a useful answer.
            </p>
            <div className="mt-9">
              {/* The fallback is the same form, so the page is complete before JavaScript runs. */}
              <Suspense fallback={<BriefForm initialPackage={null} />}>
                <BriefFormFromParams />
              </Suspense>
            </div>
          </div>

          <aside aria-label="What happens next" className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow">What happens next</p>
              <ol className="mt-6 border-t rule">
                {nextSteps.map((step, i) => (
                  <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b py-5 rule">
                    <span className="font-mono text-sm font-medium accent">0{i + 1}</span>
                    <span>
                      <span className="block font-bold">{step.title}</span>
                      <span className="muted mt-1 block text-[0.95rem] leading-relaxed">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>

              {channels.length > 0 ? (
                <div className="mt-10">
                  <p className="eyebrow">Prefer to message directly?</p>
                  <ul className="mt-4 flex flex-col gap-2">
                    {channels.map((channel) => (
                      <li key={channel.id}>
                        <a
                          href={channel.href}
                          target={channel.href.startsWith("https://") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="group flex items-baseline justify-between gap-4 border-b py-3 rule"
                        >
                          <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] muted">
                            {channel.label}
                          </span>
                          <span className="font-bold [overflow-wrap:anywhere] group-hover:text-blue">
                            {channel.display}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-10 rounded-xl border border-line bg-mist p-6">
                <p className="font-bold">A quick question first?</p>
                <p className="muted mt-2 text-[0.95rem] leading-relaxed">
                  Prices, timelines and how projects work, answered instantly.
                </p>
                <AssistantTrigger variant="secondary" className="mt-5 h-11 px-5">
                  Ask the site assistant
                </AssistantTrigger>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </main>
  );
}
