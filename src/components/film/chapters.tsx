import Image from "next/image";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { withBasePath } from "@/lib/base-path";

type Still = { src: string; width: number; height: number };

const shop: Still = { src: "/work/sandya-silks/home.webp", width: 2000, height: 1250 };
const collections: Still = { src: "/work/sandya-silks/collections.webp", width: 2000, height: 1250 };
const shopPhone: Still = { src: "/work/sandya-silks/mobile-home.webp", width: 780, height: 1460 };
const chat: Still = { src: "/work/chandra-estates/assistant.webp", width: 2000, height: 1250 };

/**
 * One chapter: its words beside the 3D object (above them on phones). The
 * section is taller than the screen and the words stick while the film plays.
 */
function Chapter({ word, title, text, still, children }: { word: string; title: string; text: string; still?: Still; children?: ReactNode }) {
  return (
    <Section tone="base" data-chapter className="film-chapter">
      <div className="film-words wrap">
        <div className="film-copy">
          <p className="eyebrow">{word}</p>
          <h2 className="film-title mt-5">{title}</h2>
          <p className="lead mt-5">{text}</p>
          {children}
        </div>
        {still ? (
          <div data-film-still aria-hidden="true" className="film-still">
            <Image src={withBasePath(still.src)} alt="" width={still.width} height={still.height} sizes="(min-width: 1024px) 50vw, 80vw" className={`rounded-xl border border-line ${still.height > still.width ? "film-still-tall mx-auto w-auto" : "h-auto w-full"}`} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/** The film's chapters, in the order of the timeline in scene.ts. */
export function Chapters() {
  return (
    <>
      <Chapter word="Build" title="A website that opens doors." text="Designed and built around your business. On this screen: Sandya Silks, a real client’s store." still={shop} />
      <Chapter word="Build" title="Every part has a job." text="The header, the story, the products, the button that starts a conversation. Each piece is planned, so visitors know where to go next." still={collections} />
      <Chapter word="Build" title="At home on every phone." text="Your site is shaped for small screens too, so it reads well and loads quickly wherever customers find you." still={shopPhone} />
      <Chapter word="Automate" title="Answers while you’re busy." text="An AI chatbot replies from your own business information, and passes people to you when it can’t help. This is a real exchange from a live demo." still={chat} />
      <Chapter word="Automate" title="Enquiries that file themselves." text="Collect the details, save them in one place and let you know. Fewer things to copy, chase or forget." />
      <Chapter word="Grow" title="One studio. All of it." text="Website, chatbot and automation, planned together and built by one person who knows your business.">
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact" arrow>
            Start a project
          </ButtonLink>
          <ButtonLink href="/pricing" variant="secondary">
            See pricing
          </ButtonLink>
        </div>
      </Chapter>
    </>
  );
}
