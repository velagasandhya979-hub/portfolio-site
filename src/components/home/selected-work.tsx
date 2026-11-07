import Link from "next/link";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { projects, type Project } from "@/lib/projects";

export function SelectedWork() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative border-t border-silver/10"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <Reveal className="flex items-baseline gap-4">
            <span className="eyebrow">02 — Selected work</span>
            <span className="font-mono text-[0.65rem] text-smoke/70">
              ({projects.length.toString().padStart(2, "0")})
            </span>
          </Reveal>
          <Reveal delay={120}>
            <Link
              href="/work"
              className="group inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.24em] text-smoke transition-colors hover:text-pearl"
            >
              All work
              <span className="transition-transform duration-300 ease-out-soft group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>

        <h2 id="work-title" className="sr-only">
          Selected work
        </h2>

        <div className="flex flex-col gap-24 sm:gap-32">
          {projects.map((project, index) => (
            <ProjectPanel key={project.slug} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectPanel({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal variant="fade" delay={index * 80} className="group">
      <article className="relative">
        <div className="relative overflow-hidden rounded-sm border border-silver/10">
          {/* Cinematic preview — placeholder artwork, not a real screenshot */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-abyss sm:aspect-[16/9]">
            <Parallax speed={0.06} className="absolute inset-0">
              <div className="absolute -inset-y-10 inset-x-0 scale-[1.04] transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.07]">
                <ProjectArtwork kind={project.art} />
              </div>
            </Parallax>

            <span className="absolute right-4 top-4 rounded-full border border-silver/15 bg-void/60 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-smoke backdrop-blur">
              Preview placeholder
            </span>
          </div>

          {/* Floating glass information panel */}
          <div className="sm:absolute sm:bottom-6 sm:left-6 sm:max-w-sm">
            <div className="glass flex flex-col gap-3 p-6 sm:rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.6rem] text-ice">
                  {project.index}
                </span>
                <span className="h-px w-8 bg-silver/20" aria-hidden="true" />
                <span className="eyebrow text-[0.55rem]">{project.category}</span>
              </div>

              <h3 className="font-display text-3xl leading-none text-pearl">
                {project.name}
              </h3>

              <p className="text-sm leading-relaxed text-smoke">{project.line}</p>

              <Link
                href={project.href}
                className="group/link mt-1 inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-pearl/85 transition-colors hover:text-ice"
              >
                View case study
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-out-soft group-hover/link:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** Abstract generative stand-ins until approved project imagery is supplied. */
function ProjectArtwork({ kind }: { kind: Project["art"] }) {
  if (kind === "silk") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(115deg,#191c22_0%,#0e1015_42%,#232730_100%)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70 [background:repeating-linear-gradient(100deg,rgba(197,200,206,0.10)_0px,rgba(197,200,206,0)_16px,rgba(197,200,206,0.05)_34px,rgba(197,200,206,0)_52px)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_80%_at_20%_10%,rgba(140,171,192,0.20),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[52%] w-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-silver/15"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[30%] w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ice/20"
        />
        <p className="absolute bottom-6 right-6 hidden font-display text-[clamp(2rem,5vw,4rem)] italic leading-none text-silver/25 sm:block">
          Heritage
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(160deg,#171a20_0%,#0c0e12_55%,#1b1f27_100%)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.5] [background-image:linear-gradient(rgba(197,200,206,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(197,200,206,0.09)_1px,transparent_1px)] [background-size:72px_72px]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[46%] border-t border-silver/15 bg-void/40" />
      <div aria-hidden="true" className="absolute bottom-[46%] left-[12%] h-[26%] w-[18%] border border-silver/20 bg-graphite/40" />
      <div aria-hidden="true" className="absolute bottom-[46%] left-[32%] h-[36%] w-[22%] border border-silver/20 bg-graphite/30" />
      <div aria-hidden="true" className="absolute bottom-[46%] right-[14%] h-[20%] w-[16%] border border-ice/20 bg-graphite/25" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_0%,rgba(140,171,192,0.16),transparent_65%)]"
      />
      <p className="absolute bottom-6 right-6 hidden font-display text-[clamp(2rem,5vw,4rem)] italic leading-none text-silver/25 sm:block">
        Estates
      </p>
    </div>
  );
}
