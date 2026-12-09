import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { commitments } from "@/lib/services";
import { site } from "@/lib/site";

// "V. Abhiram" -> "VA", shown until there is a photo.
const initials = site.founder.replace(/[^A-Z]/g, "");

export function Why() {
  return (
    <Section tone="white" aria-labelledby="why-title" className="section-y">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">Working together</p>
          <h2 id="why-title" className="title-lg mt-4">
            Straightforward, from quote to launch
          </h2>

          <div className="mt-10 border-t pt-8 rule">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-lg bg-violet text-base font-extrabold tracking-[0.04em] text-white"
              >
                {initials}
              </span>
              <div>
                <p className="font-bold">{site.founder}</p>
                <p className="muted text-sm">Founder, {site.name}</p>
              </div>
            </div>
            <p className="prose-copy mt-5">
              I design and build every project myself, from the first layout to launch day. You
              always know who is working on your site, and you can ask me anything along the way.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-block text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
            >
              More about me &rarr;
            </Link>
          </div>
        </Reveal>

        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
          {commitments.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 2) * 0.06} className="border-t-2 border-navy pt-5">
              <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
              <p className="muted mt-2 text-[0.975rem] leading-relaxed">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
