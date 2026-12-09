import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { PackageGrid } from "@/components/pricing/package-grid";
import { Section } from "@/components/ui/section";

export function PricingSection() {
  return (
    <Section tone="mist" id="pricing" aria-labelledby="pricing-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="pricing-title" className="title-lg mt-4 max-w-xl">
              Clear prices, before you ask
            </h2>
            <p className="lead mt-4">
              Pick a starting point. Your fixed quote confirms the exact scope and price before any
              work begins.
            </p>
          </div>
          <Link
            href="/pricing"
            className="shrink-0 text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
          >
            Pricing details &rarr;
          </Link>
        </Reveal>

        <div className="mt-12">
          <PackageGrid />
        </div>
      </div>
    </Section>
  );
}
