import { Reveal } from "@/components/motion/reveal";
import { PriceTag } from "@/components/pricing/price-tag";
import { CheckList } from "@/components/ui/check-list";
import { Section } from "@/components/ui/section";
import { chatbotPlanNote, plans } from "@/lib/pricing";

/** Monthly maintenance plans: what each one can cover, and what it never does. */
export function Plans() {
  return (
    <Section tone="alt" id="maintenance" aria-labelledby="plans-title" className="section-y">
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow">After launch</p>
            <h2 id="plans-title" className="title-lg mt-5">
              Maintenance plans
            </h2>
          </div>
          <p className="prose-copy lg:col-span-5">
            Every website includes 1 free month of maintenance after completion. After that, a plan
            is optional. Plans cover small, ongoing work, never unlimited development.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-5 md:grid-cols-3 lg:mt-16">
          {plans.map((plan, i) => (
            <Reveal
              as="li"
              key={plan.slug}
              delay={i * 0.06}
              className="flex flex-col rounded-xl border border-line bg-raised p-6 sm:p-7"
            >
              <p className="muted font-mono text-xs uppercase tracking-[0.14em]">For {plan.for}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{plan.name}</h3>
              <div className="mt-5">
                <PriceTag price={plan.price} size="lg" />
              </div>
              <h4 className="mt-7 border-t pt-6 text-sm font-semibold rule">May include</h4>
              <CheckList items={plan.coverage} className="mt-3 flex flex-col gap-2.5" itemClassName="text-[0.925rem]" />
              <ul className="muted mt-auto flex flex-col gap-2 pt-7 text-sm leading-relaxed">
                {plan.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-8">
          <p className="max-w-3xl border-l-2 border-ember pl-4 text-[0.975rem] leading-relaxed">
            {chatbotPlanNote}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
