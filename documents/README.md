# Client documents

Seven documents for running a client project, each in PDF, Word (.docx) and HTML. The wording lives in
`documents/content.mjs`. Prices come from `src/lib/pricing.ts`, the same file the website reads, so a
document and the website never quote different prices.

| When                                        | Document                         | File                             |
| ------------------------------------------- | -------------------------------- | -------------------------------- |
| A client sends their project details        | Thank You for Connecting         | `thank-you`                      |
| They accept the quote, before work starts   | Client Service Agreement         | `client-service-agreement`       |
| The agreement is signed                     | Welcome                          | `welcome`                        |
| Kickoff                                     | Project Onboarding Questionnaire | `onboarding-questionnaire`       |
| Each payment (advance, final)               | Invoice                          | `invoice`                        |
| Delivery                                    | Project Completion & Handover    | `completion-and-handover`        |
| With the handover, or when a client asks    | Maintenance & Support Policy     | `maintenance-and-support-policy` |

## Option 1: fill in a blank template

`documents/templates/` has every document as `.docx` and `.pdf`, with `{{PLACEHOLDERS}}` where the
details go. Open the `.docx` in Word or Google Docs, replace each `{{…}}` (Find and Replace works), delete
the optional rows you don't need, and export it to PDF. No setup needed.

## Option 2: generate a filled-in set

Needs Node 22.18 or newer, and `npm ci` once.

1. Copy `documents/business.example.json` to `documents/business.json` and fill in your business details.
   The email and WhatsApp number come from the website (`src/lib/site.ts`), so you only change them
   there. Type your own into `business.json` only if documents should show a different one.
2. Copy `documents/clients/example.json` to `documents/clients/<client>.json` and fill in the client's.
3. Run:

   ```bash
   npm run docs -- documents/clients/<client>.json
   ```

The files land in `documents/out/<PROJECT_REF>/`. The command lists every value that is still empty.

- **Money is calculated for you.** The remaining balance and payment status come from `PROJECT_TOTAL` and
  `AMOUNT_RECEIVED`. The invoice total comes from `INVOICE_ITEMS` and `TAX_RATE_PERCENT`. Update
  `AMOUNT_RECEIVED` after each payment and run the command again.
- **PDF.** The command makes PDFs only if Playwright is installed
  (`npm i -D playwright`, then `npx playwright install chromium`). Without it, open the `.html` file in
  Chrome or Edge and print it to PDF: turn on "Background graphics" and turn off "Headers and footers".
- **Optional rows** (address, tax details, bank details, WhatsApp) are left out when they are empty.

## Status

Each document has a `STATUS` in the client file. It moves through `draft`, `sent`, `approved`,
`completed` and `archived`.

- `draft`: every page is marked DRAFT, and empty values are allowed.
- Any other status removes the DRAFT mark, and the command refuses to make the document while a value is
  still empty.
- Set `approved` only after the client has approved in writing. There is no "signed" status: signatures go
  on the document itself.

## Rules the generator enforces

- **No passwords or keys.** It refuses any field named or filled like a password, PIN, API key, token or
  secret. Access is arranged separately, never through a document.
- **No made-up details.** Leave a value empty rather than guessing. It shows as `{{KEY}}` until you fill it.
  Only fill in `TAX_DETAILS` or a tax rate if the business is actually registered for tax (for example,
  for GST).
- **Files stay inside `documents/out/`.** A project reference can't point anywhere else.

## Privacy

- Git ignores `business.json`, every client file except the example, and `documents/out/`. Keep it that way.
- Send documents privately, by email or WhatsApp. Never put them in `public/`, on the website or behind a
  shareable link.
- This repository is public, so anyone can read what is committed: the templates, the wording and the
  made-up example. None of it holds private details. The only contact details in the templates are the
  public ones already shown on the website.

## Legal review

The Client Service Agreement, like the Terms, Privacy and Refund pages on the website, is a template and
not legal advice. Have it reviewed by a qualified professional, such as a lawyer, before you use it with a
client, and set `GOVERNING_LAW` and `JURISDICTION` as part of that review.

**Governing law** is the law that decides what the agreement means. **Jurisdiction** is the courts that
can hear a disagreement. Both are lines in `documents/business.json`, and they stay `{{PLACEHOLDERS}}`
until you fill them in:

```json
"GOVERNING_LAW": "the laws of India",
"JURISDICTION": "the courts of <your city>, <your state>, India"
```

Those words only show the form. Use what the person reviewing the agreement tells you. The Terms page on
the website has its own line for this, `legal.jurisdiction` in `src/lib/site.ts`: keep the two the same.

## Changing things

| To change               | Edit                                                                   |
| ----------------------- | ---------------------------------------------------------------------- |
| Wording                 | `documents/content.mjs`                                                |
| Prices                  | `src/lib/pricing.ts` (also changes the website)                        |
| PDF and HTML look       | `documents/document.css`                                               |
| Word layout             | `renderDocx` in `scripts/docs.mjs`                                     |
| Logo                    | Replace `documents/assets/logo.png` (transparent PNG, about 600 × 360) |

After a change, run `npm run docs -- --templates` to rebuild the blank templates and commit them, then
`npm run docs:check` for the self-check. PDF and HTML use Instrument Sans (`assets/fonts`, Open Font
License). Word files use Arial, which every computer has.
