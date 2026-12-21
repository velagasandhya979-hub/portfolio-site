// Self-check for scripts/docs.mjs: the money, safety and escaping rules.
//
//   npm run docs:check
import assert from "node:assert/strict";
import { documents } from "../documents/content.mjs";
import { formatPrice } from "../src/lib/pricing.ts";
import { briefTargets } from "../src/lib/site.ts";
import { cssString, outDirFor, parts, prepare, renderHtml, statusOf, withPublicDetails } from "./docs.mjs";

const base = { PROJECT_REF: "PS-2026-001", CURRENCY: "USD" };

// Money is exact, and the balance and payment status are worked out, never typed in.
const money = prepare({
  ...base,
  PROJECT_TOTAL: 450,
  AMOUNT_RECEIVED: 225,
  TAX_RATE_PERCENT: 18,
  INVOICE_ITEMS: [
    { description: "A", amount: 100.1 },
    { description: "B", amount: 0.2 },
  ],
});
assert.equal(money.INVOICE_SUBTOTAL, "$100.30");
assert.equal(money.INVOICE_TAX, "$18.05");
assert.equal(money.INVOICE_TOTAL, "$118.35");
assert.equal(money.REMAINING_BALANCE, "$225.00");
assert.equal(money.PAYMENT_STATUS, "Partly paid");
assert.equal(prepare({ ...base, PROJECT_TOTAL: 450, AMOUNT_RECEIVED: 450 }).PAYMENT_STATUS, "Paid in full");
assert.equal(prepare({ ...base, INVOICE_ITEMS: [{ description: "A", amount: 10 }] }).INVOICE_TAX, undefined);
assert.throws(() => prepare({ ...base, PROJECT_TOTAL: 100, AMOUNT_RECEIVED: 150 }), /more than/);
assert.throws(() => prepare({ ...base, PROJECT_TOTAL: "450" }), /number/);

// A price with a top end is shown only as where it starts; a fixed fee and a quote are shown as they are.
assert.equal(formatPrice({ type: "range", min: 180, max: 900 }), "from $180");
assert.equal(formatPrice({ type: "custom", min: 150, max: 250 }), "from $150");
assert.equal(formatPrice({ type: "monthly", min: 15, max: 30 }), "from $15/month");
assert.equal(formatPrice({ type: "monthly", min: 35 }), "$35/month");
assert.equal(formatPrice({ type: "quote" }), "Quoted per project");

// Credentials are refused, by name or by content.
assert.throws(() => prepare({ ...base, ADMIN_PASSWORD: "x" }), /passwords/);
assert.throws(() => prepare({ ...base, HANDOVER_ADMIN_ACCESS: "user admin, password: hunter2" }), /passwords/);
assert.throws(() => prepare({ ...base, DELIVERABLES: [{ deliverable: "Admin", password: "hunter2" }] }), /passwords/);
// ...without refusing ordinary words: "token usage" and "secret" in a sentence are fine.
assert.doesNotThrow(() => prepare({ ...base, PROJECT_DESCRIPTION: "Track API token usage; the secret menu page." }));

// The website's public email fills an empty business email; a value set in business.json wins; nothing else is filled in.
const publicEmail = briefTargets().email ?? "";
assert.equal(withPublicDetails({ BUSINESS_EMAIL: "" }).BUSINESS_EMAIL, publicEmail);
assert.equal(withPublicDetails({}).BUSINESS_EMAIL, publicEmail);
assert.equal(withPublicDetails({ BUSINESS_EMAIL: "billing@example.com" }).BUSINESS_EMAIL, "billing@example.com");
assert.equal(withPublicDetails({ BUSINESS_ADDRESS: "" }).BUSINESS_ADDRESS, "");
assert.ok(publicEmail === "" || /^[^\s@<>"]+@[^\s@<>"]+$/.test(publicEmail));

// Only the five statuses exist, and a document is a draft until it's changed.
assert.equal(statusOf({}, "invoice"), "draft");
assert.throws(() => statusOf({ STATUS: { invoice: "signed" } }, "invoice"), /one of/);

// Output stays in documents/out/, never in public/ or out/.
assert.throws(() => outDirFor("../public"), /folder/);
assert.throws(() => prepare({ PROJECT_REF: "../../public" }), /PROJECT_REF/);

// Client text can't add HTML, or break out of the CSS that holds the page footer.
const hostile = prepare({
  ...base,
  CLIENT_NAME: "<script>alert(1)</script>",
  BUSINESS_EMAIL: 'a"</style><script>alert(2)</script>',
});
const agreement = documents.find((doc) => doc.id === "agreement");
const ctx = { data: hostile, template: false, status: "draft", missing: new Set(), section: 0 };
const html = renderHtml(agreement, ctx, { fonts: "", css: "", logo: "" });
assert.ok(!html.includes("<script"));
assert.ok(html.includes("&#60;script&#62;alert(1)"));
assert.ok(!cssString('a"</style>').includes("<"));

// Empty values stay visible as {{KEY}} and are reported as missing.
assert.deepEqual(parts("Hi {{CLIENT_NAME}}!", {}), [{ text: "Hi " }, { key: "CLIENT_NAME" }, { text: "!" }]);
assert.ok(ctx.missing.has("GOVERNING_LAW"));

console.log("Document self-check passed.");
