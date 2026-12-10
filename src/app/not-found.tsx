import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <Section tone="sand" className="flex flex-1 items-center">
        <div className="wrap py-24 sm:py-32">
          <p className="eyebrow">404 &mdash; Page not found</p>
          <h1 className="title-xl mt-5 max-w-2xl">This page doesn&rsquo;t exist.</h1>
          <p className="lead mt-6">
            The link may be broken or the page may have moved. Head back to the
            start, or browse the work.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="/" arrow>
              Back to home
            </ButtonLink>
            <ButtonLink href="/work" variant="secondary">
              View work
            </ButtonLink>
          </div>
        </div>
      </Section>
    </main>
  );
}
