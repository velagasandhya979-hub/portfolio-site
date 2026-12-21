import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { Section } from "@/components/ui/section";
import { comboOffer, comboPrice } from "@/lib/pricing";

/**
 * The special combo offer, on its own band edged in ember so it reads as distinct.
 * Deliberately no end date, old price or "save X%": none has been set.
 */
export function ComboOffer() {
  return (
    <Section tone="alt" id="combo" aria-labelledby="combo-title" className="section-y border-t-4 border-ember">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="inline-flex bg-ember px-2.5 py-1.5 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.14em] text-ink">
            {comboOffer.label}
          </p>
          <h2 id="combo-title" className="title-lg mt-6">
            Special combo offer
          </h2>
          <p className="mt-3 text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-[-0.02em]">
            {comboOffer.title}
          </p>
          <p className="lead mt-5">{comboOffer.summary}</p>

          <p className="mt-10 text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] font-semibold leading-none tracking-[-0.04em]">
            <span className="text-accent">{comboPrice}</span>
          </p>
          <p className="muted mt-3 text-[0.95rem]">Added to the price agreed for your website.</p>

          <div className="mt-10">
            <ButtonLink href={`/contact?package=${comboOffer.slug}#brief`} arrow>
              Ask about the combo
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7 lg:pt-14">
          <div>
            <h3 className="eyebrow">Includes</h3>
            <CheckList
              items={comboOffer.includes}
              className="mt-5 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-3.5"
              itemClassName="text-[0.975rem] font-semibold"
            />
          </div>
          <div>
            <h3 className="eyebrow">Not included</h3>
            <ul className="mt-5 border-t rule">
              {comboOffer.excludes.map((item) => (
                <li key={item} className="flex gap-2.5 border-b py-3.5 text-[0.975rem] leading-snug rule">
                  <span aria-hidden="true" className="mt-[0.55em] h-0.5 w-3 shrink-0 bg-[var(--muted)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
