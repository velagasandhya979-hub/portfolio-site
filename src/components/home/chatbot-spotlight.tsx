import Image from "next/image";
import { withBasePath } from "@/lib/base-path";
import { Depth } from "@/components/motion/depth";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { Section } from "@/components/ui/section";
import { getProject } from "@/lib/projects";

const points = [
  "Set up with your own FAQs, services and policies",
  "Connected to your website, and honest when it can’t help",
  "Lead collection, WhatsApp or Instagram when you need more",
];

/** The AI chatbot offer, proven with a real answer from a live site. */
export function ChatbotSpotlight() {
  const example = getProject("chandra-estates");

  return (
    <Section tone="alt" aria-labelledby="chatbot-title" className="section-y overflow-hidden" journey="chat">
      <div className="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow">AI chatbots</p>
          <h2 id="chatbot-title" className="title-lg mt-5 max-w-lg">
            Answer customer questions, even when you&rsquo;re busy.
          </h2>
          <p className="lead mt-5">
            A chatbot on your website that answers the questions you hear every day, using the
            information you give it, and passes the visitor to you when it can&rsquo;t help.
          </p>

          <CheckList
            items={points}
            className="mt-8 flex flex-col gap-3.5"
            itemClassName="text-base font-semibold"
          />

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/contact?package=basic-chatbot#brief" arrow>
              Get a chatbot
            </ButtonLink>
            {example ? (
              <ButtonLink href={example.liveUrl} variant="secondary" arrow>
                Try it on {example.name}
              </ButtonLink>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-6">
          <figure className="mx-auto w-full max-w-[26rem]">
            {/* Cropped to the conversation: the rest of the real panel is empty space. */}
            <Depth side="right">
            <div className="aspect-square overflow-hidden rounded-[1.1rem] border-4 border-paper bg-paper">
              <Image
                src={withBasePath("/work/chandra-estates/assistant-panel.webp")}
                alt="A chat window titled Chandra Estates. The visitor asks: What kinds of properties can I look at? The assistant replies: Hi, I’m Chandra Estates’ AI assistant. You can explore houses, apartments, land, plots, and farmhouses. Are you looking to buy or rent?"
                width={640}
                height={1137}
                sizes="416px"
                className="block size-full object-cover object-top"
              />
            </div>
            </Depth>
            <figcaption className="muted mt-4 text-center text-sm leading-relaxed">
              A real answer from the AI assistant on the {example?.name ?? "Chandra Estates"} demo site, built with Botpress.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </Section>
  );
}
