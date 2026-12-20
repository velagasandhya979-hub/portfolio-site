#!/usr/bin/env node
/**
 * Pixel Studios client documents: fills the seven templates in
 * documents/content.mjs and writes HTML, PDF and Word (.docx) files.
 *
 *   npm run docs -- documents/clients/acme.json            all seven, for one client
 *   npm run docs -- documents/clients/acme.json invoice    only the invoice
 *   npm run docs -- --templates                            blank templates in documents/templates/
 *
 * Business details come from documents/business.json and client details from
 * the client file. Both, and everything written to documents/out/, are
 * git-ignored: real details never reach the repository or the website. The one
 * exception is the public email and WhatsApp number: unless business.json sets
 * its own, they are the website's (src/lib/site.ts), so they change in one place.
 *
 * Needs Node 22.18+ (it reads prices straight from src/lib/pricing.ts). PDF
 * uses Playwright and DOCX uses the docx package. Both are optional: without
 * them you still get the HTML file, which prints to PDF from Chrome or Edge.
 * See documents/README.md.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { documents } from "../documents/content.mjs";
import { briefTargets } from "../src/lib/site.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = join(root, "documents");
const outRoot = join(docsDir, "out");
const load = createRequire(import.meta.url);

export const STATUSES = ["draft", "sent", "approved", "completed", "archived"];
const LISTS = ["DELIVERABLES", "INVOICE_ITEMS"];
const PLACEHOLDER = /\{\{([A-Z0-9_]+)\}\}/g;
const REF = /^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/;
// Documents never carry a credential: refuse anything that looks like one.
const SECRET_KEY = /(^|_)(PASS|PASSWORD|PASSCODE|SECRET|TOKEN|API_?KEY|PIN|OTP|CVV)(_|$)/i;
// The optional quote also catches a key inside a list row: JSON.stringify gives "password":"…".
const SECRET_VALUE = /\b(password|passcode|api[ _-]?key|secret|token)\b"?\s*[:=]/i;

const fail = (message) => {
  throw new Error(message);
};
const filled = (value) => value !== undefined && value !== null && String(value).trim() !== "";
const keysIn = (text) => [...text.matchAll(PLACEHOLDER)].map((match) => match[1]);

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`${relative(root, path)}: ${error.code === "ENOENT" ? "file not found" : error.message}`);
  }
}

/**
 * Checks the business and client details, then adds the worked-out values:
 * money formatting, invoice totals, the remaining balance and payment status.
 */
export function prepare(raw, { template = false, today = new Date() } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) fail("A details file must hold one JSON object.");
  const data = {};
  for (const [key, value] of Object.entries(raw)) {
    if (key.startsWith("_") || key === "STATUS") continue; // "_note" is a comment; see statusOf() for STATUS
    if (SECRET_KEY.test(key) || SECRET_VALUE.test(JSON.stringify(value))) {
      fail(`${key}: passwords, keys and tokens never go in a document. Hand access over separately.`);
    }
    if (LISTS.includes(key)) {
      if (!Array.isArray(value) || !value.every((row) => row && typeof row === "object" && !Array.isArray(row))) {
        fail(`${key} must be a list of { ... } rows.`);
      }
    } else if (value === null || typeof value === "object") {
      fail(`${key} must be text or a number.`);
    }
    data[key] = value;
  }

  const currency = filled(data.CURRENCY) ? data.CURRENCY : "USD";
  if (!/^[A-Z]{3}$/.test(currency)) fail("CURRENCY must be a 3-letter code, such as USD or INR.");
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency });
  const money = (cents) => format.format(cents / 100);
  // Money is worked out in whole cents, so 100.10 + 0.20 is exactly 100.30.
  const cents = (label, value) => {
    if (!filled(value)) return undefined;
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      fail(`${label} must be a number of 0 or more, like 450 or 89.5 (no currency sign).`);
    }
    return Math.round(value * 100);
  };

  const total = cents("PROJECT_TOTAL", data.PROJECT_TOTAL);
  const received = cents("AMOUNT_RECEIVED", data.AMOUNT_RECEIVED);
  if (total !== undefined) data.PROJECT_TOTAL = money(total);
  if (received !== undefined) data.AMOUNT_RECEIVED = money(received);
  if (total !== undefined && received !== undefined) {
    if (received > total) fail("AMOUNT_RECEIVED is more than PROJECT_TOTAL.");
    data.REMAINING_BALANCE = money(total - received);
    data.PAYMENT_STATUS = received === total ? "Paid in full" : received > 0 ? "Partly paid" : "Not paid yet";
  }

  if (data.INVOICE_ITEMS?.length) {
    let subtotal = 0;
    data.INVOICE_ITEMS = data.INVOICE_ITEMS.map((item, index) => {
      const label = `INVOICE_ITEMS row ${index + 1}`;
      if (!filled(item.description)) fail(`${label} needs a description.`);
      const amount = cents(`${label} amount`, item.amount) ?? fail(`${label} needs an amount.`);
      subtotal += amount;
      return { description: item.description, quantity: item.quantity ?? "", amount: money(amount) };
    });
    const rate = filled(data.TAX_RATE_PERCENT) ? data.TAX_RATE_PERCENT : 0;
    if (typeof rate !== "number" || !(rate >= 0 && rate <= 100)) fail("TAX_RATE_PERCENT must be a number from 0 to 100.");
    const tax = Math.round((subtotal * rate) / 100);
    data.INVOICE_SUBTOTAL = money(subtotal);
    if (rate > 0) data.INVOICE_TAX = money(tax); // no tax line unless a rate is set
    data.INVOICE_TOTAL = money(subtotal + tax);
  }

  if (!template) {
    if (!REF.test(String(data.PROJECT_REF ?? ""))) {
      fail("PROJECT_REF must look like PS-2026-001 (letters, numbers and dashes).");
    }
    if (!filled(data.DOCUMENT_DATE)) {
      data.DOCUMENT_DATE = today.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    }
    if (!filled(data.PAYMENT_REFERENCE) && filled(data.INVOICE_NUMBER)) data.PAYMENT_REFERENCE = data.INVOICE_NUMBER;
  }
  return data;
}

/**
 * Fills an empty business email or WhatsApp number with the website's public
 * one (already validated by site.ts). A value set in business.json wins.
 */
export function withPublicDetails(business) {
  const { email, whatsapp } = briefTargets();
  const site = { BUSINESS_EMAIL: email ?? "", BUSINESS_WHATSAPP: whatsapp ? `+${whatsapp}` : "" };
  const merged = { ...business };
  for (const [key, value] of Object.entries(site)) if (!filled(merged[key])) merged[key] = value;
  return merged;
}

/** A document's status, from the client file's STATUS list: "draft" until you change it. */
export function statusOf(client, id) {
  const status = client.STATUS?.[id] ?? "draft";
  if (!STATUSES.includes(status)) fail(`STATUS "${id}" must be one of: ${STATUSES.join(", ")}.`);
  return status;
}

/** documents/out/<PROJECT_REF>/ and nowhere else (never public/ or out/, which are published). */
export function outDirFor(ref) {
  const dir = resolve(outRoot, String(ref));
  if (!REF.test(String(ref)) || dirname(dir) !== outRoot) fail("PROJECT_REF can't be used as a folder name.");
  return dir;
}

/** Splits text into plain parts and placeholders ({ key }) whose value is still empty. */
export function parts(text, data) {
  const out = [];
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    if (match.index > last) out.push({ text: text.slice(last, match.index) });
    const value = data[match[1]];
    out.push(filled(value) ? { text: String(value) } : { key: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

const plain = (text, data) => parts(text, data).map((part) => part.text ?? `{{${part.key}}}`).join("");
/** Optional rows are left out of a client's document when all their placeholders are empty. */
const shown = (ctx, optional, text) => ctx.template || !optional || keysIn(text).some((key) => filled(ctx.data[key]));
const docRef = (doc) => doc.ref ?? `{{PROJECT_REF}}-${doc.code}`;
const numbered = (doc) => doc.numbered ?? doc.kind === "formal";
const docMeta = (doc) => doc.meta ?? [["Reference", docRef(doc)], ["Date", "{{DOCUMENT_DATE}}"]];

// ---------------------------------------------------------------- HTML / PDF

const esc = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
/** A CSS string. "<" is escaped too, so a value can never close the <style> element. */
export const cssString = (text) =>
  `"${String(text).replace(/[\\"<\n\r\f]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `)}"`;

const htmlBlocks = {
  heading: (b, ctx, t) =>
    `<h2>${ctx.numbered ? `<span class="num">${String(++ctx.section).padStart(2, "0")}</span>` : ""}<span>${t(b.text)}</span></h2>`,
  p: (b, ctx, t) => `<p${b.style ? ` class="${b.style}"` : ""}>${t(b.text)}</p>`,
  list: (b, ctx, t) => `<ul class="list">${b.items.map((item) => `<li>${t(item)}</li>`).join("")}</ul>`,
  note: (b, ctx, t) => `<p class="note">${t(b.text)}</p>`,
  checks: (b, ctx, t) =>
    `<ul class="checks">${b.items.map((item) => `<li><span class="box"></span><span>${t(item)}</span></li>`).join("")}</ul>`,
  steps: (b, ctx, t) =>
    `<ol class="steps">${b.items
      .map((step, i) => `<li><span class="n">${i + 1}</span><span><span class="t">${t(step.title)}</span>${t(step.text)}</span></li>`)
      .join("")}</ol>`,
  fields: (b, ctx, t) =>
    `<table class="fields"><tbody>${b.rows
      .filter((row) => shown(ctx, row.optional, row.value))
      .map((row) => `<tr><th scope="row">${t(row.label)}</th><td>${t(row.value)}</td></tr>`)
      .join("")}</tbody></table>`,
  totals: (b, ctx, t) =>
    `<table class="totals"><tbody>${b.rows
      .filter((row) => shown(ctx, row.optional, row.value))
      .map((row) => `<tr${row.strong ? ' class="strong"' : ""}><td>${t(row.label)}</td><td class="right">${t(row.value)}</td></tr>`)
      .join("")}</tbody></table>`,
  table: (b, ctx) => {
    const rows = ctx.data[b.data] ?? [];
    if (!rows.length && !ctx.template) ctx.missing.add(b.data);
    const align = (column) => (column.align === "right" ? ' class="right"' : "");
    const body = rows.length
      ? rows.map((row) => `<tr>${b.columns.map((c) => `<td${align(c)}>${esc(row[c.key] ?? "")}</td>`).join("")}</tr>`)
      : Array.from({ length: b.blankRows }, () => `<tr class="empty">${b.columns.map(() => "<td></td>").join("")}</tr>`);
    return `<table class="data"><colgroup>${b.columns
      .map((c) => `<col style="width:${(c.width * 100).toFixed(1)}%">`)
      .join("")}</colgroup><thead><tr>${b.columns
      .map((c) => `<th scope="col"${align(c)}>${esc(c.label)}</th>`)
      .join("")}</tr></thead><tbody>${body.join("")}</tbody></table>`;
  },
  pair: (b, ctx, t) =>
    `<div class="pair">${b.parts
      .map(
        (part) =>
          `<div><h3>${esc(part.title)}</h3>${part.rows
            .filter((row) => shown(ctx, row.optional, row.value))
            .map((row) =>
              row.label ? `<p class="kv"><span class="k">${esc(row.label)}</span><span>${t(row.value)}</span></p>` : `<p>${t(row.value)}</p>`,
            )
            .join("")}</div>`,
      )
      .join("")}</div>`,
  questions: (b, ctx, t) =>
    b.items.map((q) => `<div class="q"><p class="q-label">${t(q.label)}</p>${'<div class="q-line"></div>'.repeat(q.lines)}</div>`).join(""),
  signatures: (b, ctx, t) =>
    `<div class="signatures">${b.parties
      .map(
        (party) =>
          `<div class="sig"><h3>${esc(party.title)}</h3><div class="sig-line"></div><p class="sig-label">Signature</p>` +
          `<div class="sig-value">${t(party.name)}</div><p class="sig-label">Name</p>` +
          `<div class="sig-line short"></div><p class="sig-label">Date</p></div>`,
      )
      .join("")}</div>`,
};

/** One document as a self-contained HTML page. Empty placeholders are collected in ctx.missing. */
export function renderHtml(doc, ctx, assets) {
  const t = (text) =>
    parts(text, ctx.data)
      .map((part) => {
        if (part.text !== undefined) return esc(part.text);
        ctx.missing.add(part.key);
        return `<span class="ph">{{${part.key}}}</span>`;
      })
      .join("");
  ctx.numbered = numbered(doc);
  const ref = plain(docRef(doc), ctx.data);
  const draft = ctx.status === "draft";
  const box = 'font: 400 7.5pt "Instrument Sans", Arial, sans-serif; color: #6d6d6d;';
  t("{{BUSINESS_EMAIL}}"); // used in the footer: report it when it's empty
  const page = `
@page {
  size: A4;
  margin: 19mm 18mm 18mm;
  @top-left { content: ${cssString("PIXEL STUDIOS · Build. Automate. Grow.")}; ${box} }
  @top-right { content: ${cssString(ref)}; ${box} }
  ${draft ? `@top-center { content: "DRAFT"; ${box} color: #262422; font-weight: 600; letter-spacing: 0.14em; }` : ""}
  @bottom-left { content: ${cssString(`Pixel Studios · ${plain("{{BUSINESS_EMAIL}}", ctx.data)}`)}; ${box} }
  @bottom-right { content: ${cssString(`${ref} · Page `)} counter(page) " of " counter(pages); ${box} }
}
@page :first { @top-left { content: none; } @top-right { content: none; } }`;
  const body = doc.blocks.map((block) => htmlBlocks[block.type](block, ctx, t)).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${esc(`${doc.title} · ${ref}`)}</title>
<style>${assets.fonts}
${assets.css}
${page}</style>
</head>
<body class="${doc.kind}${doc.compact ? " compact" : ""}">
<header class="doc-head">
<div class="brand"><img src="${assets.logo}" alt="Pixel Studios"><div><p class="brand-name">PIXEL STUDIOS</p><p class="brand-tag">Build. Automate. Grow.</p></div></div>
<dl class="doc-meta">${docMeta(doc)
    .map(([label, value]) => `<dt>${esc(label)}</dt><dd>${t(value)}</dd>`)
    .join("")}</dl>
</header>
${draft ? '<p class="draft">Draft</p>' : ""}
<h1 class="doc-title">${t(doc.title)}</h1>
${doc.lead ? `<p class="lead">${t(doc.lead)}</p>` : ""}
${body}
</body>
</html>
`;
}

async function pdfMaker() {
  let chromium;
  try {
    ({ chromium } = load("playwright"));
  } catch {
    return { skipped: "PDF skipped: Playwright isn't installed. Open the .html file in Chrome or Edge and print it to PDF." };
  }
  let browser;
  try {
    browser = await chromium.launch();
  } catch (error) {
    return { skipped: `PDF skipped: ${error.message.split("\n")[0]} (try: npx playwright install chromium)` };
  }
  return {
    async make(html, path) {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({ path, preferCSSPageSize: true, printBackground: true });
      await page.close();
    },
    close: () => browser.close(),
  };
}

// ---------------------------------------------------------------- DOCX

/** The same document as an editable Word file (Arial, which every computer has). */
function renderDocx(doc, ctx, assets, d) {
  const {
    AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, HeightRule, ImageRun, LevelFormat, LineRuleType,
    PageNumber, Paragraph, ShadingType, Tab, TabStopType, Table, TableCell, TableLayoutType, TableRow, TextRun,
    UnderlineType, WidthType,
  } = d;
  const INK = "262422";
  const STONE = "6D6D6D";
  const ASH = "D6D2C8";
  const EMBER = "FF5024";
  const SAND = "F4F3EF";
  const WIDTH = 9866; // A4 width (11906) minus two 18 mm margins
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const line = (color, size = 4, space = 0) => ({ style: BorderStyle.SINGLE, size, color, space });
  const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
  const caps = { allCaps: true, size: 15, color: STONE, characterSpacing: 16 };
  const draft = ctx.status === "draft";
  const ref = plain(docRef(doc), ctx.data);
  const pad = doc.compact ? 50 : 90; // table cell padding: compact documents fit one page

  const runs = (text, style = {}) =>
    parts(text, ctx.data).map((part) =>
      part.text !== undefined
        ? new TextRun({ ...style, text: part.text })
        : new TextRun({
            ...style,
            text: `{{${part.key}}}`,
            shading: { type: ShadingType.CLEAR, fill: SAND, color: "auto" },
            underline: { type: UnderlineType.SINGLE, color: EMBER },
          }),
    );
  const para = (children, options = {}) => new Paragraph({ children, ...options });
  const spacer = () => para([], { spacing: { after: 120 } });
  const cell = (children, width, options = {}) =>
    new TableCell({
      children,
      width: { size: width, type: WidthType.DXA },
      margins: { top: pad, bottom: pad, left: 0, right: 140 },
      borders: { top: none, left: none, right: none, bottom: line(ASH) },
      ...options,
    });
  const table = (columnWidths, rows, options = {}) =>
    new Table({
      width: { size: columnWidths.reduce((sum, w) => sum + w, 0), type: WidthType.DXA },
      columnWidths,
      layout: TableLayoutType.FIXED,
      borders: noBorders,
      rows,
      ...options,
    });
  const fieldsTable = (rows) =>
    table(
      [2900, WIDTH - 2900],
      rows.map(
        ([label, value]) =>
          new TableRow({
            cantSplit: true,
            children: [cell([para(runs(label, caps))], 2900), cell([para(runs(value))], WIDTH - 2900)],
          }),
      ),
    );
  // A plain right tab stop at the margin: LibreOffice and Google Docs ignore Word's positional tabs.
  const rightStop = { style: "Meta", tabStops: [{ type: TabStopType.RIGHT, position: WIDTH }] };
  const tab = (style = {}) => new TextRun({ ...style, children: [new Tab()] });
  const open = { top: none, bottom: none, left: none, right: none };

  let section = 0;
  const blocks = {
    heading: (b) => [
      para(
        [
          numbered(doc)
            ? new TextRun({ text: `${String(++section).padStart(2, "0")}   `, color: STONE, size: 17, bold: false })
            : new TextRun({ text: "▪  ", color: EMBER }),
          ...runs(b.text),
        ],
        { heading: HeadingLevel.HEADING_1, border: { top: line(ASH, 4, 8) } },
      ),
    ],
    // An intro line stays on the page of the table or list it introduces (like the PDF's break-after).
    p: (b, next) => {
      const intro = Boolean(next) && !["heading", "p"].includes(next.type);
      return [
        para(runs(b.text, b.style === "small" ? { size: 18, color: STONE } : b.style === "signoff" ? { bold: true } : {}), {
          ...(b.style === "signoff" ? { spacing: { before: 360 } } : {}),
          keepNext: intro,
          keepLines: intro,
        }),
      ];
    },
    list: (b) => b.items.map((item) => para(runs(item), { numbering: { reference: "squares", level: 0 }, spacing: { after: 60 } })),
    note: (b) => [para(runs(b.text), { border: { left: line(EMBER, 16, 8) }, indent: { left: 180 }, spacing: { before: 80, after: 200 } })],
    checks: (b) =>
      b.items.map((item) =>
        para([new TextRun({ text: "☐  ", size: 22 }), ...runs(item)], { indent: { left: 380, hanging: 380 }, spacing: { after: 100 } }),
      ),
    steps: (b) =>
      b.items.flatMap((step) => [
        para(runs(step.title, { bold: true }), { numbering: { reference: "steps", level: 0 }, keepNext: true, spacing: { before: 140, after: 20 } }),
        para(runs(step.text), { indent: { left: 520 }, spacing: { after: 140 } }),
      ]),
    fields: (b) => [fieldsTable(b.rows.filter((row) => shown(ctx, row.optional, row.value)).map((row) => [row.label, row.value])), spacer()],
    totals: (b) => {
      const rows = b.rows.filter((row) => shown(ctx, row.optional, row.value));
      return [
        table(
          [3400, 2500],
          rows.map((row) => {
            const style = row.strong ? { bold: true, size: 22 } : {};
            const borders = row.strong ? { ...open, top: line(INK, 8) } : undefined;
            return new TableRow({
              children: [
                cell([para(runs(row.label, style))], 3400, borders ? { borders } : {}),
                cell([para(runs(row.value, style), { alignment: AlignmentType.RIGHT })], 2500, {
                  margins: { top: pad, bottom: pad, left: 0, right: 0 },
                  ...(borders ? { borders } : {}),
                }),
              ],
            });
          }),
          { alignment: AlignmentType.RIGHT },
        ),
        spacer(),
      ];
    },
    table: (b) => {
      const rows = ctx.data[b.data] ?? [];
      const widths = b.columns.map((c) => Math.round(c.width * WIDTH));
      widths[widths.length - 1] += WIDTH - widths.reduce((sum, w) => sum + w, 0); // sum exactly to WIDTH
      const align = (c) => ({ alignment: c.align === "right" ? AlignmentType.RIGHT : AlignmentType.LEFT });
      const header = new TableRow({
        tableHeader: true,
        children: b.columns.map((c, i) =>
          cell([para([new TextRun({ ...caps, text: c.label })], align(c))], widths[i], { borders: { ...open, bottom: line(INK, 8) } }),
        ),
      });
      const body = (rows.length ? rows : Array.from({ length: b.blankRows }, () => ({}))).map(
        (row) =>
          new TableRow({
            cantSplit: true,
            ...(rows.length ? {} : { height: { value: doc.compact ? 440 : 520, rule: HeightRule.ATLEAST } }),
            children: b.columns.map((c, i) => cell([para([new TextRun(String(row[c.key] ?? ""))], align(c))], widths[i])),
          }),
      );
      return [table(widths, [header, ...body]), spacer()];
    },
    pair: (b) => {
      const half = WIDTH / 2;
      const column = (part) => {
        const rows = part.rows.filter((row) => shown(ctx, row.optional, row.value));
        // Values start after the longest label (about 110 twips a caps letter). The hanging indent is that
        // tab position, so a long value wraps under itself.
        const at = 200 + 110 * Math.max(0, ...rows.map((row) => row.label?.length ?? 0));
        return [
          para([new TextRun({ ...caps, text: part.title })], { border: { bottom: line(INK, 8, 4) }, spacing: { after: 100 } }),
          ...rows.map((row, i) =>
            row.label
              ? para([new TextRun({ ...caps, text: row.label }), tab(), ...runs(row.value)], {
                  indent: { left: at, hanging: at },
                  // Word groups paragraphs with the same borders: "between" draws the inner lines.
                  border: { bottom: line(ASH, 4, 3), between: line(ASH, 4, 3) },
                  spacing: { after: 60 },
                })
              : para(runs(row.value, i === 0 ? { bold: true } : {}), { spacing: { after: 40 } }),
          ),
        ];
      };
      return [
        table(
          [half, half],
          [
            new TableRow({
              children: b.parts.map((part) =>
                cell(column(part), half, { borders: open, margins: { top: 0, bottom: 0, left: 0, right: 400 } }),
              ),
            }),
          ],
        ),
        spacer(),
      ];
    },
    questions: (b) =>
      b.items.flatMap((q) => [
        para(runs(q.label, { bold: true }), { keepNext: true, spacing: { before: 160, after: 0 } }),
        ...Array.from({ length: q.lines }, (_, i) =>
          para([], { border: { bottom: line(ASH) }, spacing: { before: 240, after: 0 }, keepNext: i < q.lines - 1 }),
        ),
      ]),
    signatures: (b) => {
      const width = 4600;
      const label = (text, after = 160) => para([new TextRun({ ...caps, text })], { spacing: { before: 40, after } });
      return [
        table(
          b.parties.map(() => width),
          [
            new TableRow({
              cantSplit: true,
              children: b.parties.map((party) =>
                cell(
                  [
                    para([new TextRun({ ...caps, text: party.title })], { border: { bottom: line(INK, 8, 4) } }),
                    para([], { border: { bottom: line(INK) }, spacing: { before: 720 } }),
                    label("Signature"),
                    para(runs(party.name), { border: { bottom: line(INK) }, spacing: { before: 200 } }),
                    label("Name"),
                    para([], { border: { bottom: line(INK) }, spacing: { before: 400 } }),
                    label("Date", 0),
                  ],
                  width,
                  { borders: open, margins: { top: 0, bottom: 0, left: 0, right: 500 } },
                ),
              ),
            }),
          ],
        ),
      ];
    },
  };

  const small = { size: 15, color: STONE };
  const header = new Header({
    children: [
      para(
        [
          new ImageRun({ type: "png", data: assets.logoPng, transformation: { width: 30, height: 18 } }),
          new TextRun({ text: "   PIXEL STUDIOS", bold: true, size: 19, characterSpacing: 40 }),
          tab(small),
          new TextRun({ ...small, text: ref }),
        ],
        rightStop,
      ),
      para(
        [
          new TextRun({ ...small, text: "Build. Automate. Grow." }),
          ...(draft ? [tab(small), new TextRun({ ...small, text: "DRAFT", color: INK, bold: true, characterSpacing: 30 })] : []),
        ],
        { ...rightStop, border: { bottom: line(EMBER, 12, 6) } },
      ),
    ],
  });
  // One field per run: LibreOffice drops the run's size when two fields share a run.
  const footer = new Footer({
    children: [
      para(
        [
          new TextRun({ ...small, text: "Pixel Studios · " }),
          ...runs("{{BUSINESS_EMAIL}}", small),
          tab(small),
          new TextRun({ ...small, text: `${ref} · Page ` }),
          new TextRun({ ...small, children: [PageNumber.CURRENT] }),
          new TextRun({ ...small, text: " of " }),
          new TextRun({ ...small, children: [PageNumber.TOTAL_PAGES] }),
        ],
        rightStop,
      ),
    ],
  });

  const top = [
    ...(draft
      ? [
          para(
            [
              new TextRun({
                text: " DRAFT ",
                bold: true,
                size: 15,
                characterSpacing: 30,
                color: INK,
                shading: { type: ShadingType.CLEAR, fill: EMBER, color: "auto" },
              }),
            ],
            { spacing: { before: 120, after: 0 } },
          ),
        ]
      : []),
    para(runs(doc.title, doc.kind === "friendly" ? { size: 56 } : {}), {
      heading: HeadingLevel.TITLE,
      ...(doc.compact ? { spacing: { before: 200, after: 160 } } : {}),
    }),
    fieldsTable(docMeta(doc)),
    doc.lead ? para(runs(doc.lead, { size: doc.kind === "friendly" ? 25 : 23 }), { spacing: { before: 240, after: 240 } }) : spacer(),
  ];

  return new Document({
    creator: "Pixel Studios",
    title: `${doc.title} · ${ref}`,
    styles: {
      default: {
        // lineRule "auto" spelled out: without it LibreOffice treats 290 as an exact height and big titles overlap.
        document: {
          run: { font: "Arial", size: 20, color: INK },
          paragraph: { spacing: { after: 100, line: 290, lineRule: LineRuleType.AUTO } },
        },
        title: {
          run: { font: "Arial", size: 46, bold: true, color: INK },
          paragraph: { spacing: { before: 360, after: 200, line: 250, lineRule: LineRuleType.AUTO }, keepNext: true },
        },
        heading1: { run: { font: "Arial", size: 25, bold: true, color: INK }, paragraph: { spacing: { before: 400, after: 140 }, keepNext: true } },
      },
      // Header and footer text. Page-number fields take their size from here in LibreOffice.
      paragraphStyles: [{ id: "Meta", name: "Meta", basedOn: "Normal", run: { size: 15, color: STONE } }],
    },
    numbering: {
      config: [
        {
          reference: "squares",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "▪",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 340, hanging: 260 } }, run: { color: EMBER } },
            },
          ],
        },
        {
          reference: "steps",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 520, hanging: 520 } }, run: { bold: true, color: INK } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1500, bottom: 1300, left: 1020, right: 1020, header: 600, footer: 600 },
          },
        },
        headers: { default: header },
        footers: { default: footer },
        children: [...top, ...doc.blocks.flatMap((block, i) => blocks[block.type](block, doc.blocks[i + 1]))],
      },
    ],
  });
}

function docxLibrary() {
  try {
    return load("docx");
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- CLI

function loadAssets() {
  const read = (path) => readFileSync(join(root, path));
  const fonts = [400, 500, 600]
    .map(
      (weight) =>
        `@font-face{font-family:"Instrument Sans";font-style:normal;font-weight:${weight};src:url(data:font/ttf;base64,${read(
          `assets/fonts/instrument-sans-${weight}.ttf`,
        ).toString("base64")}) format("truetype")}`,
    )
    .join("\n");
  const logoPng = read("documents/assets/logo.png");
  return { fonts, css: read("documents/document.css").toString("utf8"), logoPng, logo: `data:image/png;base64,${logoPng.toString("base64")}` };
}

const legalReminder =
  "Private reminder: the Client Service Agreement is a template, not legal advice. Have it reviewed by a qualified professional, such as a lawyer, before you use it with a client.";

// The only business details a committed template may show, besides the website's public email and
// WhatsApp number. Everything else (address, bank, tax) stays a {{PLACEHOLDER}}, even if someone types
// real details into the example file by mistake.
const TEMPLATE_KEYS = ["REPRESENTATIVE_NAME", "REPRESENTATIVE_ROLE", "CURRENCY", "PAYMENT_SCHEDULE"];

async function writeTemplates(assets, docx, pdf) {
  const example = readJson(join(docsDir, "business.example.json"));
  const shown = Object.fromEntries(TEMPLATE_KEYS.map((key) => [key, example[key]]));
  const data = prepare(withPublicDetails(shown), { template: true });
  const dir = join(docsDir, "templates");
  mkdirSync(dir, { recursive: true });
  console.log(`\nBlank templates in ${relative(root, dir)}/\n`);
  for (const doc of documents) {
    const ctx = { data, template: true, status: null, missing: new Set(), section: 0 };
    const html = renderHtml(doc, ctx, assets);
    if (pdf.make) await pdf.make(html, join(dir, `${doc.file}.pdf`));
    if (docx) writeFileSync(join(dir, `${doc.file}.docx`), await docx.Packer.toBuffer(renderDocx(doc, ctx, assets, docx)));
    console.log(`  ${doc.file}`);
  }
  return [];
}

async function writeClient(args, assets, docx, pdf) {
  const file = args.find((arg) => arg.endsWith(".json"));
  if (!file) fail("Give a client file, for example: npm run docs -- documents/clients/example.json");
  const ids = args.filter((arg) => arg !== file && !arg.startsWith("--"));
  const known = documents.map((doc) => doc.id);
  const unknown = ids.filter((id) => !known.includes(id));
  if (unknown.length) fail(`Unknown document: ${unknown.join(", ")}. Choose from: ${known.join(", ")}.`);

  const businessFile = join(docsDir, "business.json");
  const usingExample = !existsSync(businessFile);
  const business = readJson(usingExample ? join(docsDir, "business.example.json") : businessFile);
  const client = readJson(resolve(file));
  for (const id of Object.keys(client.STATUS ?? {})) {
    if (!known.includes(id)) fail(`STATUS lists an unknown document "${id}". Choose from: ${known.join(", ")}.`);
  }
  const data = prepare({ ...withPublicDetails(business), ...client });
  const dir = outDirFor(data.PROJECT_REF);
  mkdirSync(dir, { recursive: true });

  console.log(`\n${data.PROJECT_REF} · ${plain("{{CLIENT_NAME}}", data)}`);
  if (usingExample) console.log("(Business details from documents/business.example.json: copy it to business.json and fill it in.)");
  console.log("");
  const problems = [];
  for (const doc of documents.filter((d) => !ids.length || ids.includes(d.id))) {
    const status = statusOf(client, doc.id);
    const ctx = { data, template: false, status, missing: new Set(), section: 0 };
    const html = renderHtml(doc, ctx, assets);
    const missing = [...ctx.missing];
    if (missing.length && status !== "draft") {
      problems.push(doc.id);
      console.log(`  ✗ ${doc.id.padEnd(12)} ${status.padEnd(9)} not written: fill in ${missing.join(", ")} first, or set it back to draft`);
      continue;
    }
    const base = join(dir, doc.file);
    writeFileSync(`${base}.html`, html);
    if (pdf.make) await pdf.make(html, `${base}.pdf`);
    if (docx) writeFileSync(`${base}.docx`, await docx.Packer.toBuffer(renderDocx(doc, ctx, assets, docx)));
    console.log(`  ${missing.length ? "!" : "✓"} ${doc.id.padEnd(12)} ${status.padEnd(9)} ${missing.length ? `to fill in: ${missing.join(", ")}` : "complete"}`);
  }
  console.log(`\nFiles: ${relative(root, dir)}/`);
  console.log("Send documents to the client privately (email or WhatsApp). Never put them on the website or in git.");
  return problems;
}

const usage = `Pixel Studios documents

  npm run docs -- documents/clients/<client>.json [document ...]
  npm run docs -- --templates

Documents: ${documents.map((doc) => doc.id).join(", ")}
See documents/README.md.`;

async function main(args) {
  if (!args.length || args.includes("--help")) {
    console.log(usage);
    return;
  }
  const assets = loadAssets();
  const docx = docxLibrary();
  const pdf = await pdfMaker();
  let problems;
  try {
    problems = args.includes("--templates") ? await writeTemplates(assets, docx, pdf) : await writeClient(args, assets, docx, pdf);
  } finally {
    await pdf.close?.();
  }
  if (pdf.skipped) console.log(pdf.skipped);
  if (!docx) console.log("DOCX skipped: the docx package isn't installed (npm install --save-dev docx).");
  const ids = args.filter((arg) => documents.some((doc) => doc.id === arg));
  if (!ids.length || ids.includes("agreement")) console.log(`\n${legalReminder}\n`);
  if (problems.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`\n${error.message}\n`);
    process.exitCode = 1;
  });
}
