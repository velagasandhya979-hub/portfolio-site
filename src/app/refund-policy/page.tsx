import type { Metadata } from "next";
import { ContactLine, LegalBlock, LegalPage } from "@/components/ui/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "How cancellations and refunds work at Pixel Studios: you pay for work completed and approved expenses, and the rest of your payment is refunded.",
  path: "/refund-policy",
});

/**
 * Refunds are worked out from the work completed and approved expenses:
 * no payment is described as automatically non-refundable. Have this page
 * reviewed before relying on it (see README).
 */
export default function RefundPolicyPage() {
  return (
    <LegalPage
      path="/refund-policy"
      label="Refund & Cancellation"
      title="Cancellations and refunds, explained."
      intro="What happens if a project or a maintenance plan is cancelled. Your written quote or project agreement can set out specific terms, and where it does, it applies."
    >
      <LegalBlock id="cancel-project" title="Cancelling a project">
        <p>
          You can cancel a project at any time by telling me in writing, for example by email or
          message. Work stops when I receive it.
        </p>
      </LegalBlock>

      <LegalBlock id="what-you-pay" title="What you pay for">
        <p>
          If a project is cancelled, you pay for the work completed up to that point, plus any
          external expenses you approved for the project, such as a paid plugin or a subscription
          bought on your behalf. Work completed is valued against the scope and price in your quote,
          and I will show you how it was worked out.
        </p>
      </LegalBlock>

      <LegalBlock id="calculation" title="How a refund is worked out">
        <p className="border-l-2 border-ember pl-4 font-semibold text-ink">
          Refund = what you have paid &minus; work completed &minus; approved external expenses
        </p>
        <p>
          If you have paid more than the work completed and approved expenses, the difference is
          refunded. If you have paid less, the balance for the work completed is due.
        </p>
        <p>
          This includes any advance. The part of it that hasn&rsquo;t been used for work completed
          or approved expenses is refunded to you: an advance is never automatically
          non-refundable.
        </p>
      </LegalBlock>

      <LegalBlock id="third-party" title="Payments to other companies">
        <p>
          Money paid to other providers, such as hosting, domains, AI subscriptions or plugins,
          follows those providers&rsquo; own refund terms. I can&rsquo;t refund those payments
          myself, but I will help you with the provider where I can.
        </p>
      </LegalBlock>

      <LegalBlock id="cancel-plan" title="Cancelling a maintenance plan">
        <p>
          Maintenance plans are billed for the period agreed in writing, for example monthly, and
          renew for the next period unless cancelled. To cancel, tell me in writing before the next
          billing date: the plan then ends at the end of the period already paid for.
        </p>
      </LegalBlock>

      <LegalBlock id="if-i-stop" title="If I have to stop a project">
        <p>
          If I can&rsquo;t complete a project, I will refund the part of your payments that covers
          work not delivered, and hand over the work completed so far.
        </p>
      </LegalBlock>

      <LegalBlock id="rights" title="Your legal rights">
        <p>
          Nothing in this policy takes away rights you have under the consumer protection laws that
          apply to you.
        </p>
      </LegalBlock>

      <LegalBlock id="contact" title="Asking for a refund">
        <ContactLine />
      </LegalBlock>
    </LegalPage>
  );
}
