import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative mt-auto border-t border-silver/10">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3">
          <Logo className="h-7 w-7" />
          <div className="flex flex-col">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.26em] text-pearl/85">
              {site.name}
            </span>
            <span className="eyebrow mt-1 text-[0.6rem]">{site.role}</span>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {site.nav.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs text-smoke transition-colors hover:text-pearl"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-smoke/70">
          © {site.name}
        </p>
      </div>
    </footer>
  );
}
