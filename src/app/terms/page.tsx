import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalBlock, LegalPage, legalLinkClass } from "@/components/ui/legal-page";
import { pageMetadata } from "@/lib/metadata";
import { formatPrice, revisionRound } from "@/lib/pricing";
import { legal, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description:
    "The terms for using this website and for working with Pixel Studios: quotes, payments, revisions, third-party costs, maintenance and ownership.",
  path: "/terms",
});

/**
 * General terms. Every statement matches the pricing data and how the site
 * works; the project agreement (documents/) holds the project-specific terms.
 * Have this page reviewed before relying on it (see README).
 */
export default function TermsPage() {
  return (
    <LegalPage
      path="/terms"
      label="Terms & Conditions"
      title="The terms, in plain words."
      intro="How this website may be used, and the general terms for working with Pixel Studios. Your written quote or project agreement sets out the details of each project."
    >
      <LegalBlock id="about" title="About these terms">
        <p>
          These terms cover your use of this website and the general basis on which {site.name}{" "}
          offers its services. For any project, your written quote or project agreement comes first:
          where it says something different, it applies.
        </p>
      </LegalBlock>

      <LegalBlock id="information" title="Information on this website">
        <p>
          The information here is general and kept as accurate as possible, but it isn&rsquo;t an offer
          for a specific project. Prices are in US dollars and shown as starting prices; the price
          for your project is the one in your written quote. Prices on this site may change, but a change
          never alters a quote you have already agreed.
        </p>
      </LegalBlock>

      <LegalBlock id="quotes" title="Quotes and starting a project">
        <p>
          A project starts only once we have both agreed a written quote or project agreement that
          sets out the scope, the price and the payment schedule. Sending a brief, a message or an
          onboarding questionnaire doesn&rsquo;t commit either of us.
        </p>
      </LegalBlock>

      <LegalBlock id="payments" title="Payments">
        <p>
          The payment schedule is set out in your quote or agreement, for example 50% in advance and
          50% before final handover. Work outside the agreed scope, such as new pages or new
          features, is quoted separately and only starts once you have approved it.
        </p>
        <p>
          An advance payment counts towards the project price. If a project is cancelled, the part
          of it that hasn&rsquo;t been used is refunded: see the{" "}
          <Link href="/refund-policy" className={legalLinkClass}>
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </LegalBlock>

      <LegalBlock id="revisions" title="Revisions">
        <p>
          Websites include 3 revisions. Once a website is about 80&ndash;90% complete, an
          additional round of 3 revisions starts {formatPrice(revisionRound)}: that price is for the
          whole round, not for each revision. The website + AI chatbot combo includes 4
          website revisions and 4 chatbot revisions. Basic chatbots follow the agreed scope, with
          additional rounds of 3 revisions {formatPrice(revisionRound)} where applicable, and
          advanced chatbots have a custom scope.
        </p>
      </LegalBlock>

      <LegalBlock id="your-part" title="Your part">
        <p>
          A project depends on you supplying accurate information and materials you have the right
          to use (such as logos, photos and text), giving authorised access where it&rsquo;s needed,
          reviewing work and giving feedback, and paying on time. Missing information, late
          approvals, new requirements or problems with third-party services can move the delivery
          date.
        </p>
        <p>
          Please never send passwords in a brief, a questionnaire or an ordinary message. If a
          project needs access to an account, we will arrange it separately and securely.
        </p>
      </LegalBlock>

      <LegalBlock id="third-party" title="Third-party services and costs">
        <p>
          Hosting, domains, AI subscriptions, API and token usage, paid plugins, WhatsApp or
          Instagram platform costs and other third-party subscriptions are separate from my fees,
          unless your quote expressly includes them. They are provided under their providers&rsquo;
          own terms and prices, which can change.
        </p>
      </LegalBlock>

      <LegalBlock id="maintenance" title="Maintenance">
        <p>
          Every website includes 1 free month of maintenance after completion. After that,
          maintenance plans are optional and are described on the{" "}
          <Link href="/pricing#maintenance" className={legalLinkClass}>
            pricing page
          </Link>
          . Plans cover the listed kinds of small, ongoing work, not unlimited development: new
          pages, major features, new integrations and redesigns are quoted separately.
        </p>
      </LegalBlock>

      <LegalBlock id="ownership" title="Ownership">
        <p>
          Once a project is paid in full, ownership of the agreed deliverables passes to you, subject
          to the licences of third-party materials and services (such as fonts, plugins, images and
          platforms), the general tools and components I reuse across projects, and applicable
          intellectual property law.
        </p>
      </LegalBlock>

      <LegalBlock id="results" title="No guaranteed results">
        <p>
          I design, build and test carefully, but I can&rsquo;t promise that a website or chatbot
          will never have an error or an outage, or that it will bring particular results such as
          sales, leads or search rankings. AI chatbots answer from the information they are given and
          can sometimes be wrong.
        </p>
      </LegalBlock>

      <LegalBlock id="cancellation" title="Cancellation and refunds">
        <p>
          These are covered by the{" "}
          <Link href="/refund-policy" className={legalLinkClass}>
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </LegalBlock>

      <LegalBlock id="disputes" title="Disagreements and governing law">
        <p>
          If a disagreement comes up, we will first try to resolve it in good faith by talking it
          through.{" "}
          {legal.jurisdiction
            ? `These terms are governed by the laws of ${legal.jurisdiction}.`
            : "The governing law and jurisdiction for a project are set out in its project agreement."}
        </p>
      </LegalBlock>

      <LegalBlock id="changes" title="Changes to these terms">
        <p>
          If these terms change, this page is updated with a new date. The terms in place when you
          agreed your quote continue to apply to that project.
        </p>
      </LegalBlock>

      <LegalBlock id="contact" title="Questions">
        <ContactLine />
      </LegalBlock>
    </LegalPage>
  );
}
