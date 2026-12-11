import Link from "next/link";
import { Logo } from "@/components/logo";
import { contactChannels, site } from "@/lib/site";
import { services } from "@/lib/services";

const linkClass = "text-[0.95rem] font-medium underline-offset-4 hover:underline";

export function SiteFooter() {
  const channels = contactChannels();

  return (
    <footer data-band="ink" className="band">
      <div className="wrap grid gap-12 pb-12 pt-16 sm:grid-cols-2 sm:pt-20 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <Link href="/" aria-label={`${site.name} — home`} className="inline-flex rounded-lg">
            <Logo tone="light" />
          </Link>
          <p className="mt-6 max-w-xs text-xl font-semibold leading-snug tracking-tight">
            {site.headline}
          </p>
          <p className="eyebrow mt-4">{site.tagline}</p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-5">
          <p className="eyebrow">Pages</p>
          <ul className="mt-5 flex flex-col gap-3">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/experiments" className={linkClass}>
                Experiments
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <p className="eyebrow">Services</p>
          <ul className="mt-5 flex flex-col gap-3">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/services#${service.slug}`} className={linkClass}>
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="eyebrow">Legal</p>
          <ul className="mt-5 flex flex-col gap-3">
            {site.legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="eyebrow">Contact</p>
          {channels.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-3">
              {channels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("https://") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {channel.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted mt-5 text-[0.95rem] leading-relaxed">
              Contact details are being set up.
            </p>
          )}
          <Link href="/contact" className="mt-3 inline-block text-[0.95rem] font-bold accent underline-offset-4 hover:underline">
            Start a project &rarr;
          </Link>
        </div>
      </div>

      <div className="wrap">
        {/* Kept to the left: the floating "Questions?" button sits bottom-right. */}
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3 border-t rule py-6 text-sm">
          <p className="muted">
            &copy; 2026 {site.name} &middot; Founded by {site.founder}
          </p>
          <a href="#main" className="font-semibold underline-offset-4 hover:underline">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
