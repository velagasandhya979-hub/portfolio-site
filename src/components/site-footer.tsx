import Link from "next/link";
import { contactChannels, site } from "@/lib/site";

// The wordmark's letters walk the whole spectrum, red to pink and back to red.
const letterColours = [
  "text-red",
  "text-orange",
  "text-yellow",
  "text-green",
  "text-cyan",
  "text-blue-light",
  "text-violet-light",
  "text-pink",
  "text-red",
];

export function SiteFooter() {
  const channels = contactChannels();

  return (
    <footer data-band="ink" className="band overflow-hidden">
      <div aria-hidden="true" className="rainbow-bar h-2" />
      <div className="wrap grid gap-14 pb-14 pt-20 sm:pt-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="display-md max-w-[16ch]">{site.headline}</p>
          <p className="eyebrow mt-6">{site.role}</p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-7">
          <p className="eyebrow">Pages</p>
          <ul className="mt-5 flex flex-col gap-2.5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-line text-lg font-medium">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <p className="eyebrow">Elsewhere</p>
          {channels.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-2.5">
              {channels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("https://") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="link-line text-lg font-medium"
                  >
                    {channel.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted mt-5 max-w-[16rem] text-base leading-relaxed">
              Contact details are being set up.
            </p>
          )}
        </div>
      </div>

      {/* Playful footer: the name as a huge wordmark whose letters lift on hover. */}
      <div
        aria-hidden="true"
        className="lift wrap select-none overflow-hidden whitespace-nowrap text-center font-display text-[clamp(2.75rem,15.2vw,15rem)] font-extrabold leading-[0.82] tracking-[-0.05em]"
      >
        {Array.from(site.name).map((letter, i) => (
          <span key={`${letter}-${i}`} className={letterColours[i % letterColours.length]}>
            {letter}
          </span>
        ))}
      </div>

      <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-8 pt-8 text-sm">
        <p className="muted">&copy; 2026 {site.name}</p>
        <a href="#main" className="link-line font-medium">
          Back to top
        </a>
      </div>
    </footer>
  );
}
