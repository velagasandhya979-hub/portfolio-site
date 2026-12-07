import { ScrollWords } from "@/components/motion/scroll-words";
import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";
import { site } from "@/lib/site";

/** A big statement whose words light up as you scroll (the Framer "Text Reveal" pattern). */
export function Intro() {
  return (
    <Band tone="yellow" className="overflow-hidden" aria-labelledby="intro-title">
      <div className="wrap relative py-24 sm:py-36">
        <h2 id="intro-title" className="sr-only">
          About {site.name}
        </h2>
        <SectionLabel>Hello</SectionLabel>
        <ScrollWords
          text={site.intro}
          className="mt-10 max-w-[22ch] font-display text-[clamp(2rem,5.4vw,5rem)] font-bold leading-[1.04] tracking-[-0.035em] sm:max-w-[26ch]"
        />
        <div className="mt-12">
          <ActionLink href="/about" variant="solid">
            About me
          </ActionLink>
        </div>
        <Sticker
          shape="asterisk"
          className="spin-slow pointer-events-none absolute -right-6 bottom-10 size-32 text-ink md:right-[6%] md:size-44"
        />
      </div>
    </Band>
  );
}
