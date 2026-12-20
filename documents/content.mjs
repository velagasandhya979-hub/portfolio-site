/**
 * ---------------------------------------------------------------------
 * CLIENT DOCUMENTS: the wording of all seven Pixel Studios documents.
 * ---------------------------------------------------------------------
 * Edit the text here, then run `npm run docs -- --templates` to rebuild the
 * blank templates (see documents/README.md).
 *
 * - {{KEY}} placeholders are filled from documents/business.json and a client
 *   file in documents/clients/. An empty value stays visible as {{KEY}}.
 * - Prices come from src/lib/pricing.ts, the same file as the website, so
 *   the documents and the site never disagree.
 * - A row marked `optional` is left out of a client's document when it is
 *   empty (blank templates always show it).
 */
import {
  comboOffer,
  externalCosts,
  formatPrice,
  plans,
  revisionRound,
} from "../src/lib/pricing.ts";

const round = formatPrice(revisionRound);
const plan = (slug) => {
  const found = plans.find((p) => p.slug === slug);
  if (!found) throw new Error(`documents/content.mjs: no plan "${slug}" in src/lib/pricing.ts`);
  return found;
};
const websitePlan = plan("website-maintenance");
const chatbotPlan = plan("chatbot-maintenance");
const carePlus = plan("care-plus");

// Blocks: each document is a list of these.
const h = (text) => ({ type: "heading", text });
const p = (text, style) => ({ type: "p", text, style });
const list = (...items) => ({ type: "list", items });
const note = (text) => ({ type: "note", text });
const checks = (...items) => ({ type: "checks", items });
const steps = (...items) => ({ type: "steps", items: items.map(([title, text]) => ({ title, text })) });
/** Rows of [label, value, optional?]. */
const fields = (...rows) => ({
  type: "fields",
  rows: rows.map(([label, value, optional = false]) => ({ label, value, optional })),
});
/** Questions as "label" or ["label", answer lines]. */
const questions = (...items) => ({
  type: "questions",
  items: items.map((item) => (Array.isArray(item) ? { label: item[0], lines: item[1] } : { label: item, lines: 1 })),
});
/** Two columns side by side (From / Bill to). Each row is a line(value, optional?, label?). */
const pair = (...parts) => ({ type: "pair", parts });
const line = (value, optional = false, label) => ({ value, optional, label });
/** Signature boxes; a name is pre-filled, a signature or date never is. */
const signatures = (...parties) => ({ type: "signatures", parties });
const signoff = p("{{REPRESENTATIVE_NAME}}, {{REPRESENTATIVE_ROLE}}, Pixel Studios", "signoff");

const deliverables = (withStatus) => ({
  type: "table",
  data: "DELIVERABLES",
  blankRows: 4,
  columns: [
    { label: "Deliverable", key: "deliverable", width: withStatus ? 0.3 : 0.34 },
    { label: "Description", key: "description", width: withStatus ? 0.5 : 0.66 },
    ...(withStatus ? [{ label: "Status", key: "status", width: 0.2 }] : []),
  ],
});

const noPasswords =
  "Passwords and other login details are never sent through ordinary messages, questionnaires or documents. Where access is needed, it is arranged separately and securely.";

/**
 * kind "formal": numbered sections. kind "friendly": a warmer layout for the
 * welcome and thank-you documents. `code` builds the reference, e.g. PS-2026-001-AGR.
 */
export const documents = [
  {
    id: "agreement",
    code: "AGR",
    file: "client-service-agreement",
    title: "Client Service Agreement",
    kind: "formal",
    lead: "This agreement sets out how Pixel Studios will deliver the project described below and what each party agrees to. It is based on the quotation approved by the Client.",
    blocks: [
      h("Parties"),
      fields(
        ["Service provider", "Pixel Studios"],
        ["Authorised representative", "{{REPRESENTATIVE_NAME}}, {{REPRESENTATIVE_ROLE}}"],
        ["Provider email", "{{BUSINESS_EMAIL}}"],
        ["Client name", "{{CLIENT_NAME}}"],
        ["Client business", "{{CLIENT_BUSINESS}}"],
        ["Client email", "{{CLIENT_EMAIL}}"],
        ["Agreement date", "{{AGREEMENT_DATE}}"],
      ),

      h("Project details"),
      fields(
        ["Project name", "{{PROJECT_NAME}}"],
        ["Service type", "{{SERVICE_TYPE}}"],
        ["Project description", "{{PROJECT_DESCRIPTION}}"],
        ["Approved quotation", "{{QUOTE_REF}}"],
        ["Estimated completion", "{{ESTIMATED_COMPLETION}}"],
        ["Total development fee", "{{PROJECT_TOTAL}}"],
      ),
      p("Deliverables agreed for this project:"),
      deliverables(false),

      h("Pricing and payments"),
      p("The total development fee is set out in the project details and the approved quotation, and covers the deliverables listed above. It is paid on this schedule:"),
      fields(["Payment schedule", "{{PAYMENT_SCHEDULE}}"]),
      note("The standard schedule is 50% in advance and 50% before final handover. A different schedule can be agreed in writing before this agreement is signed; the schedule written above is the one that applies."),
      p("Work outside the agreed scope, such as new pages, features or integrations, is quoted separately and starts only after the Client approves the quote in writing. External costs (see Third-party services) are not part of the development fee unless the quotation expressly includes them."),

      h("Revision terms"),
      p("A revision is a change to work that has already been agreed. The revisions included depend on the service:"),
      fields(
        ["Website", `3 revisions are included. An additional round of 3 revisions starts ${round}: the price covers the whole round, not each revision, and the option is available once the website is about 80–90% complete. Additional pages are quoted separately.`],
        ["Basic AI chatbot", `Changes follow the agreed scope. Additional rounds of 3 revisions are ${round} per round.`],
        [comboOffer.title, "4 website revisions and 4 chatbot revisions."],
        ["Advanced AI chatbot", "Custom scope and pricing, as set out in the approved quotation."],
      ),

      h("Client responsibilities"),
      p("To keep the project on schedule, the Client agrees to:"),
      list(
        "supply accurate information about the business and the project;",
        "supply the assets the project needs, such as logos, images and written content, and hold the right to use them;",
        "provide authorised access to accounts and services where the project needs it, through a secure method agreed with Pixel Studios;",
        "review deliverables when they are shared;",
        "give clear feedback, gathered together for each revision;",
        "make payments on time, as set out under Pricing and payments.",
      ),
      note(noPasswords),

      h("Timeline"),
      p("The estimated completion date is based on the agreed scope. Delivery can move if information or materials arrive late, approvals are delayed, new requirements are added, or a third-party service is interrupted. Pixel Studios will tell the Client promptly if the timeline changes, and why."),

      h("Ownership"),
      p("Once the full development fee has been paid, ownership of the agreed deliverables passes to the Client, subject to:"),
      list(
        "the deliverables agreed in this agreement;",
        "the licences of third-party materials and services used in the project, such as fonts, plugins, images and platforms, which stay under their own terms;",
        "the existing tools, code and components that Pixel Studios reuses across projects, which Pixel Studios continues to own and the Client may use as part of the delivered project;",
        "applicable intellectual property law.",
      ),

      h("Maintenance"),
      p(`Every website includes 1 free month of maintenance after completion. After that, maintenance is optional and agreed separately: Website Maintenance (${formatPrice(websitePlan.price)}), Basic Chatbot Maintenance (${formatPrice(chatbotPlan.price)}) or Care+ Maintenance (${formatPrice(carePlus.price)}). Each plan covers the listed kinds of small, ongoing work, not unlimited development. The Pixel Studios Maintenance & Support Policy sets out what each plan covers and excludes.`),

      h("Cancellation and refunds"),
      p("Either party can cancel the project by notice in writing, for example by email. Work stops when the notice is received."),
      p("On cancellation, the Client pays for the work completed up to that point, valued against the approved quotation, plus any external expenses the Client approved. Pixel Studios will show how the amount was worked out:"),
      note("Refund = amount paid − work completed − approved external expenses"),
      p("If the Client has paid more than that amount, the difference is refunded. If the Client has paid less, the balance for the work completed is due. This includes any advance payment: the part of it that has not been used for work completed or approved external expenses is refunded, and an advance is never automatically non-refundable. Payments made to third-party providers follow those providers’ own refund terms."),
      p("If Pixel Studios cannot complete the project, it will refund the part of the payments that covers work not delivered, and hand over the work completed so far. Nothing in this agreement limits any rights either party has under applicable law, including consumer protection law."),

      h("Confidentiality"),
      p("Pixel Studios keeps the Client’s information, materials and any access details confidential. It uses them only for this project and does not share them, except where needed to deliver the project (for example, to set up an agreed third-party service) or where the law requires it. Access given for the project is removed or returned at the end of the project if the Client asks. This obligation continues after the project ends."),

      h("Third-party services"),
      p("External services such as hosting, domains, APIs, AI subscriptions, token usage, paid plugins and WhatsApp or Instagram platform costs are separate from the development fee unless the quotation expressly includes them. They are provided under their providers’ own terms and prices, which can change."),

      h("Disputes"),
      p("If a disagreement arises, either party raises it in writing, and both parties try in good faith to resolve it through discussion before taking any other step."),
      fields(["Governing law", "{{GOVERNING_LAW}}"], ["Jurisdiction", "{{JURISDICTION}}"]),

      h("Signatures"),
      p("By signing below, both parties agree to the terms of this agreement."),
      signatures(
        { title: "Client", name: "{{CLIENT_NAME}}" },
        { title: "Pixel Studios", name: "{{REPRESENTATIVE_NAME}}" },
      ),
    ],
  },

  {
    id: "welcome",
    code: "WEL",
    file: "welcome",
    title: "Welcome to Pixel Studios",
    kind: "friendly",
    lead: "Hi {{CLIENT_NAME}}, thank you for choosing Pixel Studios for {{PROJECT_NAME}}. I’m glad to be working with you, and this guide explains what happens from here.",
    blocks: [
      h("About Pixel Studios"),
      p("Pixel Studios is run by {{REPRESENTATIVE_NAME}}. I design and build websites, AI chatbots and automations for small businesses, from the first conversation to launch day and the support after it."),

      h("What you can expect"),
      list(
        "A clear scope and price, agreed in writing before work starts.",
        "Updates at the points we agree, so you always know where your project stands.",
        "Honest answers, including when something isn’t possible or isn’t worth the cost.",
        "The revisions included in your service, applied as agreed.",
        "Support after launch: websites include 1 free month of maintenance, and maintenance plans are available after that.",
      ),

      h("How your project runs"),
      steps(
        ["Project discovery", "We talk through your business, your goals and what the project needs to do."],
        ["Planning", "I put the scope, features, timeline and price in writing for you to approve."],
        ["Development", "I build the agreed website, chatbot or automation, and share progress at the agreed points."],
        ["Review and revisions", "You review the work, and the revisions included in your service are applied."],
        ["Testing and delivery", "I test the agreed functionality, then launch or hand over the finished project."],
        ["Support", "The included maintenance period, then optional maintenance plans if you want them."],
      ),

      h("Staying in touch"),
      fields(
        ["Email", "{{BUSINESS_EMAIL}}"],
        ["WhatsApp", "{{BUSINESS_WHATSAPP}}", true],
        ["Your project reference", "{{PROJECT_REF}}"],
      ),
      p("Please keep project messages in one place and include your project reference, so nothing gets lost. I will never ask you for a password by message."),

      h("What I’ll need from you"),
      list(
        "Your logo, in the best quality you have",
        "Photos and images you want to use",
        "Written content, such as service descriptions, prices and contact details",
        "Brand colours and fonts, if you have them",
        "Websites or examples you like",
        "Access to the accounts or services the project needs, arranged securely when the time comes",
      ),

      h("Payments and scope"),
      list(
        "Payments follow the schedule in your agreement: {{PAYMENT_SCHEDULE}}.",
        "Anything outside the agreed scope, such as new pages, features or integrations, is quoted first and only starts once you approve it.",
        `Where extra revision rounds are available, each round of 3 revisions starts ${round}.`,
      ),

      h("Costs paid to other providers"),
      p("Some services are paid to other companies, not to Pixel Studios. They aren’t included in the development fee unless your quote says so:"),
      list(...externalCosts),
      p("I’ll confirm which of these apply to your project."),

      h("Contact"),
      p("Questions at any point? Email {{BUSINESS_EMAIL}} and include your project reference. Thank you again for choosing Pixel Studios: I’m looking forward to building this with you."),
      signoff,
    ],
  },

  {
    id: "invoice",
    code: "INV",
    file: "invoice",
    title: "Invoice",
    kind: "formal",
    compact: true, // fits one page
    numbered: false, // one short section: no "01"
    ref: "{{INVOICE_NUMBER}}",
    meta: [
      ["Invoice number", "{{INVOICE_NUMBER}}"],
      ["Invoice date", "{{INVOICE_DATE}}"],
      ["Due date", "{{DUE_DATE}}"],
      ["Project reference", "{{PROJECT_REF}}"],
    ],
    blocks: [
      pair(
        {
          title: "From",
          rows: [
            line("Pixel Studios"),
            line("{{REPRESENTATIVE_NAME}}, {{REPRESENTATIVE_ROLE}}"),
            line("{{BUSINESS_EMAIL}}"),
            line("{{BUSINESS_ADDRESS}}", true),
            // Only if the business is registered: never fill in a tax number that doesn't exist.
            line("{{TAX_DETAILS}}", true),
          ],
        },
        {
          title: "Bill to",
          rows: [line("{{CLIENT_NAME}}"), line("{{CLIENT_BUSINESS}}"), line("{{CLIENT_EMAIL}}"), line("{{CLIENT_BILLING_ADDRESS}}")],
        },
      ),
      {
        type: "table",
        data: "INVOICE_ITEMS",
        blankRows: 3,
        columns: [
          { label: "Description", key: "description", width: 0.62 },
          { label: "Quantity", key: "quantity", width: 0.13, align: "right" },
          { label: "Amount", key: "amount", width: 0.25, align: "right" },
        ],
      },
      {
        type: "totals",
        rows: [
          { label: "Subtotal", value: "{{INVOICE_SUBTOTAL}}" },
          { label: "Tax ({{TAX_RATE_PERCENT}}%)", value: "{{INVOICE_TAX}}", optional: true },
          { label: "Total due", value: "{{INVOICE_TOTAL}}", strong: true },
        ],
      },

      pair(
        {
          title: "Payment summary",
          rows: [
            line("{{PROJECT_TOTAL}}", false, "Project total"),
            line("{{AMOUNT_RECEIVED}}", false, "Received to date"),
            line("{{REMAINING_BALANCE}}", false, "Remaining balance"),
            line("{{PAYMENT_STATUS}}", false, "Payment status"),
          ],
        },
        {
          title: "Payment details",
          // Never fill these in with made-up details: an empty one shows as {{KEY}}.
          rows: [
            line("{{PAYMENT_METHOD}}", false, "Method"),
            line("{{PAYMENT_BANK}}", true, "Bank"),
            line("{{PAYMENT_ACCOUNT_HOLDER}}", true, "Account holder"),
            line("{{PAYMENT_ACCOUNT_DETAILS}}", true, "Account details"),
            line("{{PAYMENT_REFERENCE}}", false, "Reference"),
          ],
        },
      ),

      h("Notes"),
      list(
        "Payment terms: {{PAYMENT_SCHEDULE}}.",
        "Hosting, domains, subscriptions, API usage and paid plugins are not included unless listed above.",
        "Work outside the agreed scope is quoted, approved and invoiced separately.",
      ),
    ],
  },

  {
    id: "thank-you",
    code: "THX",
    file: "thank-you",
    title: "Thank You for Connecting with Pixel Studios",
    kind: "friendly",
    compact: true, // fits one page
    lead: "Hi {{CLIENT_NAME}}, this confirms that your project information was received on {{SUBMISSION_DATE}}. Thank you for taking the time to share it.",
    blocks: [
      h("What happens next"),
      steps(
        ["Information review", "I read everything you sent and note any questions."],
        ["Project assessment", "I work out what your project needs, what it is likely to involve, and whether it’s a good fit."],
        ["Confirmation", "I reply with any questions, a proposed scope and a written quote, or tell you honestly if the project isn’t a fit."],
        ["Project kickoff", "Once we have both agreed the quote and the agreement, the project is scheduled and work begins."],
      ),
      note("Sending your information doesn’t mean the project has been accepted or that work has started. A project starts only once we have both agreed a written quote or agreement."),

      h("Updates and contact"),
      p("If any details change, or you’d like to add something, email me with the update and your reference, {{PROJECT_REF}}. Please don’t include passwords: if access is needed later, we’ll arrange it securely."),
      fields(["Email", "{{BUSINESS_EMAIL}}"], ["WhatsApp", "{{BUSINESS_WHATSAPP}}", true]),
      signoff,
    ],
  },

  {
    id: "onboarding",
    code: "ONB",
    file: "onboarding-questionnaire",
    title: "Project Onboarding Questionnaire",
    kind: "formal",
    lead: "Your answers help plan your project accurately. Answer what you can: “not sure” is a fine answer, and we can go through anything together.",
    blocks: [
      fields(
        ["Client", "{{CLIENT_NAME}}"],
        ["Business", "{{CLIENT_BUSINESS}}"],
        ["Project reference", "{{PROJECT_REF}}"],
      ),
      note("Never write passwords or other login details in this questionnaire. If access is needed, it will be arranged separately and securely."),

      h("Business information"),
      questions(
        "Business name",
        "Website, if you have one",
        "Industry",
        "Business location",
        "Business email",
        ["Describe your business in a few sentences", 3],
      ),

      h("Project requirements"),
      questions(
        "Which service do you need? (website, basic AI chatbot, advanced AI chatbot, automation, or the website + AI chatbot combo)",
        ["What problem should the project solve?", 2],
        ["What is the main goal?", 2],
        "Who is your target audience?",
        ["Which features do you need?", 2],
        "Which tools or integrations do you already use?",
      ),

      h("Website requirements"),
      p("Skip this section if your project doesn’t include a website.", "small"),
      questions(
        "Preferred style",
        "Websites you like (links)",
        ["Pages you need", 2],
        "Do you have a logo?",
        "Is your written content ready?",
        "Do you have images or photos?",
        "Do you need booking, contact or payment features?",
        "Do you own a domain? Which one?",
        "Do you have hosting? With which provider?",
      ),

      h("Chatbot requirements"),
      p("Skip this section if your project doesn’t include a chatbot.", "small"),
      questions(
        "Where should the chatbot work? (website, WhatsApp, Instagram, other)",
        ["Which questions should it answer?", 2],
        ["What information does it need to know?", 2],
        "Should it collect leads? Which details?",
        "Does it need to connect to a database? Which one?",
        "Do you need WhatsApp or Instagram integration?",
        "When should a person take over the conversation?",
        "Is there anything the chatbot must never say or do?",
      ),

      h("Branding and design"),
      questions(
        "Preferred colours",
        "Fonts you use or like",
        "Brands, websites or designs you like",
        "Design styles you prefer",
        "Design elements you dislike",
      ),

      h("Assets and access"),
      p("Tick what you can provide. Access is arranged separately and securely, never through this questionnaire.", "small"),
      checks(
        "Logo",
        "Images",
        "Written content",
        "Brand guidelines",
        "Domain access",
        "Hosting access",
        "Website access",
        "Social integration access",
        "API documentation",
      ),

      h("Timeline"),
      questions(
        "Preferred completion date",
        "Planned launch date",
        "Important deadlines",
        "Who approves the work?",
        "Preferred way to communicate (email, WhatsApp or calls)",
      ),

      h("Additional information"),
      questions(["Anything else I should know?", 5]),

      h("Confirmation"),
      checks("I confirm that the information I have provided is accurate, and that I am authorised to provide these materials and to request this project."),
      signatures({ title: "Client", name: "{{CLIENT_NAME}}" }),
    ],
  },

  {
    id: "handover",
    code: "HND",
    file: "completion-and-handover",
    title: "Project Completion & Handover",
    kind: "formal",
    lead: "This document records what has been delivered for your project and how it has been handed over.",
    blocks: [
      h("Project"),
      fields(
        ["Client", "{{CLIENT_NAME}}"],
        ["Business", "{{CLIENT_BUSINESS}}"],
        ["Client email", "{{CLIENT_EMAIL}}"],
        ["Project name", "{{PROJECT_NAME}}"],
        ["Project reference", "{{PROJECT_REF}}"],
        ["Completion date", "{{COMPLETION_DATE}}"],
      ),

      h("Deliverables"),
      deliverables(true),

      h("Handover"),
      p("The items that apply to this project:"),
      fields(
        ["Final website link", "{{HANDOVER_WEBSITE}}", true],
        ["Application link", "{{HANDOVER_APP}}", true],
        ["Source files", "{{HANDOVER_SOURCE_FILES}}", true],
        ["Database information", "{{HANDOVER_DATABASE}}", true],
        ["Administrator access", "{{HANDOVER_ADMIN_ACCESS}}", true],
        ["Integration documentation", "{{HANDOVER_INTEGRATIONS}}", true],
        ["Setup instructions", "{{HANDOVER_SETUP}}", true],
        ["Third-party services", "{{HANDOVER_THIRD_PARTY}}", true],
      ),
      note("No passwords or other login details are written in this document. Administrator access is handed over separately and securely, for example by making you the account owner so that you set your own password."),

      h("Payment summary"),
      fields(
        ["Total amount", "{{PROJECT_TOTAL}}"],
        ["Amount received", "{{AMOUNT_RECEIVED}}"],
        ["Remaining balance", "{{REMAINING_BALANCE}}"],
      ),

      h("Maintenance"),
      fields(
        ["Plan", "{{MAINTENANCE_PLAN}}"],
        ["Start date", "{{MAINTENANCE_START}}"],
        ["End date", "{{MAINTENANCE_END}}"],
        ["Coverage", "{{MAINTENANCE_COVERAGE}}"],
        ["Exclusions", "{{MAINTENANCE_EXCLUSIONS}}"],
      ),
      p("Work outside the plan’s coverage is quoted and approved before it starts. The Maintenance & Support Policy has the details.", "small"),

      h("Client review"),
      checks(
        "I have received the deliverables listed above.",
        "I have reviewed the deliverables against the agreed scope.",
        "I have received the handover items that apply to my project.",
        "I understand how maintenance works after the included period.",
      ),

      h("Acknowledgement"),
      signatures({ title: "Client", name: "{{CLIENT_NAME}}" }),
    ],
  },

  {
    id: "maintenance",
    code: "MNT",
    file: "maintenance-and-support-policy",
    title: "Maintenance & Support Policy",
    kind: "formal",
    lead: "How maintenance and support work after a Pixel Studios project is completed: what each plan can cover, what it doesn’t, and how billing, renewal and cancellation work.",
    blocks: [
      h("About this policy"),
      p("This policy applies to maintenance agreed with Pixel Studios. A written quote or agreement for a specific project can set out different terms; where it does, those terms apply. Each plan covers the kinds of work listed for it. No plan includes unlimited work or unlimited development."),

      h("Included free maintenance"),
      p("Every website includes 1 free month of maintenance after completion, covering the same kinds of work as the Website Maintenance plan. After that month, maintenance is optional."),

      h(`Website Maintenance: ${formatPrice(websitePlan.price)}`),
      p("The monthly price depends on the website and the coverage agreed, and is confirmed in writing. Possible coverage:"),
      list(...websitePlan.coverage),

      h(`Basic Chatbot Maintenance: ${formatPrice(chatbotPlan.price)}`),
      p("The monthly price depends on the chatbot and the coverage agreed, and is confirmed in writing. Possible coverage:"),
      list(...chatbotPlan.coverage),

      h(`Care+ Maintenance: ${formatPrice(carePlus.price)}`),
      p("Possible coverage:"),
      list(...carePlus.coverage),
      note("Basic Chatbot Maintenance and Care+ are separate plans. A chatbot is covered by one of them at a time, never both, and the plan that applies to each chatbot is confirmed in writing."),

      h("What maintenance does not cover"),
      list(
        "New pages",
        "Major redesigns",
        "New features",
        "New integrations",
        "Major database changes",
        "Large-scale content creation",
        "API usage",
        "Third-party subscriptions",
        "Hosting",
        "Domain renewals",
        "Fixing unauthorised modifications made by others",
      ),

      h("Additional work"),
      p("All work outside the agreed maintenance coverage is quoted first, and starts only after the quote is approved in writing."),

      h("Billing, renewal and cancellation"),
      list(
        "Billing period: plans are billed for the period agreed in writing, which is monthly unless agreed otherwise.",
        "Renewal: a plan renews for the next period at the agreed fee unless it is cancelled. If the fee is going to change, you are told in writing before the period it applies to, and you can cancel before then.",
        "Cancellation: tell Pixel Studios in writing, for example by email to {{BUSINESS_EMAIL}}, before the next billing date. The plan then ends at the end of the period already paid for.",
        "Refunds follow the Refund & Cancellation Policy published on the Pixel Studios website.",
      ),

      h("Contact"),
      fields(["Email", "{{BUSINESS_EMAIL}}"], ["WhatsApp", "{{BUSINESS_WHATSAPP}}", true]),
    ],
  },
];
