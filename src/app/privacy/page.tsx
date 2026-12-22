import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalBlock, LegalPage, legalLinkClass } from "@/components/ui/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How this site handles your information: no cookies, no analytics, and a project brief that opens in your own email or WhatsApp.",
  path: "/privacy",
});

/**
 * Plain-language privacy notice. Every statement here describes how the site
 * is actually built (no cookies, analytics or third-party requests, and
 * nothing stored but the light/dark choice; the CSP in next.config.ts blocks
 * the rest anyway). If you add analytics, a
 * form that posts to a server, or an embedded chatbot, update this page first.
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      path="/privacy"
      label="Privacy Policy"
      title="Your privacy, in plain words."
      intro="The short version: this site doesn’t track you. There are no cookies, no analytics, no ads and no third-party scripts."
    >
      <LegalBlock id="collects" title="What this site collects">
        <p>
          Nothing about you. It runs no analytics, advertising or tracking code, and fonts and
          images load from this site&rsquo;s own server, not from other companies. The only thing it
          saves in your browser is your light or dark theme, if you choose one with the switch at the
          top of the page. That setting stays on your device and is never sent anywhere.
        </p>
      </LegalBlock>

      <LegalBlock id="cookies" title="Cookies">
        <p>
          This site sets no cookies, so it has no cookie banner and no cookie policy. If that ever
          changes, this page will be updated first.
        </p>
      </LegalBlock>

      <LegalBlock id="brief" title="The project brief">
        <p>
          The brief on the{" "}
          <Link href="/contact" className={legalLinkClass}>
            contact page
          </Link>{" "}
          doesn&rsquo;t send anything to this site. When you press send, it opens your own email app
          or WhatsApp with the message already written, and you decide whether to send it. The copy
          button puts the same text on your clipboard. Until then, your answers stay in your browser
          tab.
        </p>
      </LegalBlock>

      <LegalBlock id="assistant" title="The quick-answers assistant">
        <p>
          It runs entirely in your browser and answers from this site&rsquo;s own pages. What you
          type isn&rsquo;t sent anywhere or saved, and it&rsquo;s gone when you close the page. If you tap
          its WhatsApp button, a short summary of what you asked about opens in your own WhatsApp,
          and nothing goes out until you press send.
        </p>
      </LegalBlock>

      <LegalBlock id="messages" title="When you contact me">
        <p>
          If you email or message me, I receive what you send: usually your name, your contact
          details and what you&rsquo;d like built. I use it only to reply and to work on your
          project. I don&rsquo;t sell it, share it for marketing or add you to a mailing list.
        </p>
        <p>
          Email and WhatsApp are run by their own providers, whose privacy policies cover how they
          deliver your message.
        </p>
      </LegalBlock>

      <LegalBlock id="documents" title="Project documents">
        <p>
          If we work together, your project documents, such as quotes, agreements, invoices and
          handover notes, are prepared privately and sent to you directly. They are never published
          on this website.
        </p>
        <p>
          Please never send passwords in a brief, a questionnaire or an ordinary message. If a
          project needs access to an account, we will arrange it separately and securely.
        </p>
      </LegalBlock>

      <LegalBlock id="logs" title="Server logs">
        <p>
          Like almost every website, the server that hosts this site automatically records basic
          technical details of each request, such as the IP address, browser type and page
          requested, to keep the site working and secure. I don&rsquo;t use these logs to identify or
          follow visitors.
        </p>
      </LegalBlock>

      <LegalBlock id="links" title="Links to other sites">
        <p>
          Case studies link to live websites. Those sites are run separately and have their own
          privacy practices.
        </p>
      </LegalBlock>

      <LegalBlock id="choices" title="Your choices">
        <p>
          You can ask me what I hold about you, ask me to correct it, or ask me to delete our
          messages and your details, unless I have to keep something by law, such as invoices for
          paid work.
        </p>
        <ContactLine />
      </LegalBlock>

      <LegalBlock id="changes" title="Changes">
        <p>
          If anything here changes, for example if analytics are ever added, this page will be
          updated first, with a new date at the top.
        </p>
      </LegalBlock>
    </LegalPage>
  );
}
