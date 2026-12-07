import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <Band tone="red" className="flex flex-1 items-center overflow-hidden">
        <div className="wrap relative py-40">
          <SectionLabel>404 &mdash; Page not found</SectionLabel>
          <h1 className="display-xl mt-8 max-w-[12ch]">
            This page <Hl c="ink">doesn&rsquo;t exist.</Hl>
          </h1>
          <p className="prose-copy mt-8">
            The link may be broken or the page may have moved. Head back to the
            start, or browse the work.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ActionLink href="/" variant="solid">
              Back to home
            </ActionLink>
            <ActionLink href="/work" variant="ghost">
              View work
            </ActionLink>
          </div>
          <Sticker
            shape="burst"
            className="spin-slow pointer-events-none absolute right-[6%] top-24 hidden size-48 text-yellow md:block"
          />
        </div>
      </Band>
    </main>
  );
}
