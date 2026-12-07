import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";
import { contactChannels } from "@/lib/site";

export function ContactCta() {
  const channels = contactChannels();

  return (
    <Band tone="violet" className="overflow-hidden" aria-labelledby="cta-title">
      <div className="wrap relative py-24 sm:py-36">
        <SectionLabel>Contact</SectionLabel>
        <Reveal as="h2" id="cta-title" className="display-xl mt-8">
          Got an idea?
          <br />
          Let&rsquo;s <Hl c="yellow">build it.</Hl>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
          <ActionLink href="/contact" variant="paper">
            Start a project
          </ActionLink>
          {channels.slice(0, 3).map((channel) => (
            <a
              key={channel.id}
              href={channel.href}
              target={channel.href.startsWith("https://") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="link-line text-lg font-semibold"
            >
              {channel.label}
            </a>
          ))}
        </Reveal>

        <Sticker
          shape="burst"
          className="spin-slow pointer-events-none absolute right-[5%] top-16 hidden size-40 text-yellow md:block xl:size-60"
        />
        <Sticker
          shape="ring"
          className="float pointer-events-none absolute bottom-16 right-[24%] hidden size-20 text-pink lg:block"
        />
      </div>
    </Band>
  );
}
