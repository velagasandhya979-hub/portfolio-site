import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { pageMetadata } from "@/lib/metadata";
import { contactChannels, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "How this site handles your information: no cookies, no analytics, and a project brief that opens in your own email or WhatsApp.",
  path: "/privacy",
});

// Update this date whenever the page changes.
const updated = "9 December 2026";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t rule py-9 first:border-t-0 first:pt-0">
      <h2 id={id} className="title-md">
        {title}
      </h2>
      <div className="prose-copy mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

const linkClass = "font-semibold text-ink underline underline-offset-4 hover:decoration-ember hover:decoration-2";

/**
 * Plain-language privacy notice. Every statement here describes how the site
 * is actually built (no cookies, storage, analytics or third-party requests;
 * the CSP in next.config.ts blocks those anyway). If you add analytics, a
 * form that posts to a server, or an embedded chatbot, update this page first.
 */
export default function PrivacyPage() {
  const channels = contactChannels();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Privacy"
        title="Your privacy, in plain words."
        intro="The short version: this site doesn’t track you. There are no cookies, no analytics, no ads and no third-party scripts."
      />

      <Section tone="paper" className="section-y">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="eyebrow">Last updated</p>
            <p className="mt-3 font-bold">{updated}</p>
            <p className="muted mt-6 max-w-xs text-[0.95rem] leading-relaxed">
              {site.name} is run by {site.founder}. &ldquo;I&rdquo; and &ldquo;me&rdquo; on this page
              mean {site.firstName}.
            </p>
          </div>

          <div className="lg:col-span-8">
            <Block id="collects" title="What this site collects">
              <p>
                Nothing on its own. It sets no cookies, keeps nothing in your browser&rsquo;s storage,
                and runs no analytics, advertising or tracking code. Fonts and images load from this
                site&rsquo;s own server, not from other companies.
              </p>
            </Block>

            <Block id="brief" title="The project brief">
              <p>
                The brief on the <Link href="/contact" className={linkClass}>contact page</Link> doesn&rsquo;t
                send anything to this site. When you press send, it opens your own email app or
                WhatsApp with the message already written, and you decide whether to send it. The copy
                button puts the same text on your clipboard. Until then, your answers stay in your
                browser tab.
              </p>
            </Block>

            <Block id="assistant" title="The quick-answers assistant">
              <p>
                It runs entirely in your browser and answers from this site&rsquo;s own pages. What you
                type isn&rsquo;t sent anywhere or saved, and it&rsquo;s gone when you close the page.
              </p>
            </Block>

            <Block id="messages" title="When you contact me">
              <p>
                If you email or message me, I receive what you send: usually your name, your contact
                details and what you&rsquo;d like built. I use it only to reply and to work on your
                project. I don&rsquo;t sell it, share it for marketing or add you to a mailing list.
              </p>
              <p>
                Email and WhatsApp are run by their own providers, whose privacy policies cover how
                they deliver your message.
              </p>
            </Block>

            <Block id="logs" title="Server logs">
              <p>
                Like almost every website, the server that hosts this site automatically records basic
                technical details of each request, such as the IP address, browser type and page
                requested, to keep the site working and secure. I don&rsquo;t use these logs to identify
                or follow visitors.
              </p>
            </Block>

            <Block id="links" title="Links to other sites">
              <p>
                Case studies link to live client websites. Those sites are run separately and have
                their own privacy practices.
              </p>
            </Block>

            <Block id="choices" title="Your choices">
              <p>
                You can ask me what I hold about you, ask me to correct it, or ask me to delete our
                messages and your details, unless I have to keep something by law, such as invoices
                for paid work.
              </p>
              {channels.length > 0 ? (
                <p>
                  Reach me by{" "}
                  {channels.map((channel, i) => (
                    <span key={channel.id}>
                      {i > 0 ? (i === channels.length - 1 ? " or " : ", ") : null}
                      <a
                        href={channel.href}
                        target={channel.href.startsWith("https://") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        {channel.label}
                      </a>
                    </span>
                  ))}
                  .
                </p>
              ) : (
                <p>Contact details are being set up and will appear here.</p>
              )}
            </Block>

            <Block id="changes" title="Changes">
              <p>
                If anything here changes, for example if analytics are ever added, this page will be
                updated first, with a new date at the top.
              </p>
            </Block>
          </div>
        </div>
      </Section>
    </main>
  );
}
