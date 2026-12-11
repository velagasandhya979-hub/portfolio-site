import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { contactChannels, legal, site } from "@/lib/site";

export const legalLinkClass =
  "font-semibold text-ink underline underline-offset-4 hover:decoration-ember hover:decoration-2";

/** One numbered-free section of a legal page. */
export function LegalBlock({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t rule py-9 first:border-t-0 first:pt-0">
      <h2 id={id} className="title-md">
        {title}
      </h2>
      <div className="prose-copy mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** "Reach me by Email or WhatsApp.", or a neutral line until contact details are set. */
export function ContactLine() {
  const channels = contactChannels();
  if (channels.length === 0) return <p>Contact details are being set up and will appear here.</p>;

  return (
    <p>
      Reach me by{" "}
      {channels.map((channel, i) => (
        <span key={channel.id}>
          {i > 0 ? (i === channels.length - 1 ? " or " : ", ") : null}
          <a
            href={channel.href}
            target={channel.href.startsWith("https://") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className={legalLinkClass}
          >
            {channel.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}

/** The shared frame of the Terms, Privacy and Refund pages. */
export function LegalPage({
  path,
  label,
  title,
  intro,
  children,
}: {
  /** This page's own path, marked as the current page in the side links. */
  path: string;
  label: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main id="main" className="flex-1">
      <PageHeader label={label} title={title} intro={intro} />

      <Section tone="paper" className="section-y">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow">Last updated</p>
              <p className="mt-3 font-semibold">{legal.updated}</p>
              <p className="muted mt-6 max-w-xs text-[0.95rem] leading-relaxed">
                {site.name} is run by {site.founder}. &ldquo;I&rdquo; and &ldquo;me&rdquo; on this page
                mean {site.firstName}.
              </p>
              <nav aria-label="Legal pages" className="mt-8 border-t pt-6 rule">
                <ul className="flex flex-col gap-3">
                  {site.legal.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={item.href === path ? "page" : undefined}
                        className="text-[0.95rem] font-semibold underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-ember aria-[current=page]:decoration-2"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="lg:col-span-8">{children}</div>
        </div>
      </Section>
    </main>
  );
}
