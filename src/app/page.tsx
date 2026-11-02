import { SiteHeader } from "@/components/site-header";
import { profile, projects, skills } from "@/lib/data";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="top" className="mx-auto w-full max-w-5xl flex-1 px-6">
        {/* Hero */}
        <section className="flex flex-col justify-center gap-6 py-24 sm:py-32">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {profile.role}
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Hi, I&apos;m {profile.name.split(" ")[0]}. I build things for the
            web.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            {profile.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#work"
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              View my work
            </a>
            {profile.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                className="rounded-full border border-border px-5 py-2.5 text-sm text-muted transition-colors hover:border-accent/60 hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="scroll-mt-24 border-t border-border/60 py-20">
          <SectionHeading index="01" title="About" />
          <div className="grid gap-8 sm:grid-cols-5">
            <div className="space-y-4 text-muted sm:col-span-3">
              <p>
                I&apos;m a frontend developer based in {profile.location},
                focused on turning designs into responsive, accessible
                interfaces that feel effortless to use.
              </p>
              <p>
                Most of my work lives in the React ecosystem — Next.js, Tailwind
                CSS and TypeScript — but I care just as much about the small
                things: loading states, keyboard navigation and readable type.
              </p>
            </div>
            <div className="sm:col-span-2">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted">
                Tools
              </h3>
              <ul className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Work */}
        <section id="work" className="scroll-mt-24 border-t border-border/60 py-20">
          <SectionHeading index="02" title="Selected work" />
          <div className="grid gap-5 sm:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.title}
                className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface/60 p-6 transition-colors hover:border-accent/50"
              >
                <h3 className="text-lg font-medium">
                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors group-hover:text-accent"
                    >
                      {project.title}
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {project.description}
                </p>
                <ul className="mt-auto flex flex-wrap gap-2 pt-2">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="font-mono text-[11px] uppercase tracking-wider text-accent/80"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="scroll-mt-24 border-t border-border/60 py-20"
        >
          <SectionHeading index="03" title="Contact" />
          <div className="max-w-2xl space-y-6">
            <p className="text-lg text-muted">
              I&apos;m open to internships, junior frontend roles and freelance
              work. The fastest way to reach me is email.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="inline-block text-2xl font-medium text-foreground underline decoration-accent/50 decoration-2 underline-offset-8 transition-colors hover:text-accent sm:text-3xl"
            >
              {profile.email}
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-6 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {profile.name}</p>
          <p className="font-mono">Built with Next.js &amp; Tailwind CSS</p>
        </div>
      </footer>
    </>
  );
}

function SectionHeading({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-10 flex items-baseline gap-4">
      <span className="font-mono text-xs text-accent">{index}</span>
      <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-foreground">
        {title}
      </h2>
      <span className="h-px flex-1 bg-border/70" />
    </div>
  );
}
