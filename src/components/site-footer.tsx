import Link from "next/link";
import { Logo } from "@/components/logo";
import { contactChannels, site } from "@/lib/site";

export function SiteFooter() {
  const channels = contactChannels();

  return (
    <footer className="border-t hairline">
      <div className="wrap grid gap-14 py-16 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <Logo className="size-10" />
            <span className="font-mono text-xs tracking-[0.2em] text-pearl">
              {site.name}
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist">
            {site.role}. {site.headline}
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-7">
          <p className="eyebrow mb-5">Pages</p>
          <ul className="flex flex-col gap-3 text-sm">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-line text-pearl">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <p className="eyebrow mb-5">Elsewhere</p>
          {channels.length > 0 ? (
            <ul className="flex flex-col gap-3 text-sm">
              {channels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("https://") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="link-line text-pearl"
                  >
                    {channel.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Link href="/contact" className="link-line text-sm text-pearl">
              Get in touch
            </Link>
          )}
        </div>
      </div>

      <div className="border-t hairline">
        <div className="wrap flex flex-col gap-2 py-6 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-smoke sm:flex-row sm:justify-between">
          <span>
            © 2026 {site.name}
          </span>
          <span>Built with Next.js &amp; Motion</span>
        </div>
      </div>
    </footer>
  );
}
