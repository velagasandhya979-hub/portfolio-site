import { Reveal } from "@/components/motion/reveal";

const services = [
  {
    index: "01",
    title: "Premium website design & development",
    description:
      "Distinctive, responsive websites with considered layouts, polished visuals, and purposeful interactions.",
  },
  {
    index: "02",
    title: "Business landing pages",
    description:
      "Clear, focused landing pages that explain a business or offer and guide visitors toward an action.",
  },
  {
    index: "03",
    title: "AI chatbot development",
    description:
      "Conversational assistants that can answer common questions, share information, and support basic customer interactions.",
  },
];

export function ServicesPreview() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="relative border-t border-silver/10"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Reveal>
              <p className="eyebrow mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-ice/50" aria-hidden="true" />
                03 — What I do
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h2
                id="services-title"
                className="font-display text-4xl leading-none text-pearl"
              >
                Three ways
                <br />
                <span className="italic text-silver">to work together.</span>
              </h2>
            </Reveal>
          </div>

          <ul className="lg:col-span-9">
            {services.map((service, index) => (
              <Reveal
                key={service.index}
                as="li"
                delay={index * 90}
                className="group border-t border-silver/10 last:border-b"
              >
                <div className="flex flex-col gap-4 py-8 transition-colors duration-500 sm:flex-row sm:items-baseline sm:gap-10 sm:py-10">
                  <span className="font-mono text-[0.65rem] text-smoke transition-colors group-hover:text-ice">
                    {service.index}
                  </span>
                  <div className="flex-1">
                    <h3 className="font-display text-2xl leading-tight text-pearl sm:text-3xl">
                      {service.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-smoke">
                      {service.description}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="hidden font-mono text-smoke transition-all duration-500 ease-out-soft group-hover:translate-x-1 group-hover:text-pearl sm:block"
                  >
                    →
                  </span>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
