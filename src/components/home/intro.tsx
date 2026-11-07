import { Reveal } from "@/components/motion/reveal";
import { site } from "@/lib/site";

const disciplines = [
  "Premium websites",
  "Landing pages",
  "AI chatbots",
  "Interface design",
  "Motion",
];

export function Intro() {
  return (
    <section
      id="intro"
      aria-labelledby="intro-title"
      className="relative border-t border-silver/10"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-3">
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-ice/50" aria-hidden="true" />
              01 — Introduction
            </p>
          </Reveal>

          <div className="lg:col-span-9">
            <Reveal
              as="h2"
              variant="clip"
              id="intro-title"
              className="max-w-3xl font-display text-[clamp(1.75rem,3.6vw,3.1rem)] leading-[1.18] text-pearl"
            >
              {site.name} is a {site.role.toLowerCase()} working where{" "}
              <em className="text-silver">considered design</em> meets{" "}
              <em className="text-silver">precise engineering</em>.
            </Reveal>

            <div className="mt-12 grid max-w-3xl gap-8 sm:grid-cols-2">
              <Reveal delay={100} as="p" className="text-sm leading-relaxed text-smoke sm:text-base">
                The work sits at the intersection of visual craft and interface
                engineering: layouts that hold up under real content, typography
                that carries the tone, and motion that explains rather than
                decorates.
              </Reveal>
              <Reveal delay={200} as="p" className="text-sm leading-relaxed text-smoke sm:text-base">
                Each project starts with clarity — who it is for, what it needs
                to communicate, and what the visitor should do next. Everything
                after that is detail, handled deliberately.
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {/* Capability band */}
      <div className="relative overflow-hidden border-y border-silver/10 py-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-void to-transparent sm:w-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-void to-transparent sm:w-32"
        />
        <div className="motion-marquee flex w-max items-center gap-10 pr-10">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className="flex items-center gap-10"
            >
              {disciplines.map((item) => (
                <li key={`${copy}-${item}`} className="flex items-center gap-10">
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-smoke">
                    {item}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-ice/60" aria-hidden="true" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
