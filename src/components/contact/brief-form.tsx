"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button-link";
import { comboOffer, comboPrice, formatPrice, type OfferSlug } from "@/lib/pricing";
import { services } from "@/lib/services";
import { briefTargets, site } from "@/lib/site";

const NOT_SURE = "not-sure";

const needs: { value: string; label: string; note: string }[] = [
  ...services.map((service) => ({
    value: service.slug,
    label: service.name,
    note: service.price.type === "custom" ? `custom, ${formatPrice(service.price)}` : formatPrice(service.price).toLowerCase(),
  })),
  { value: comboOffer.slug, label: comboOffer.title, note: comboPrice.toLowerCase() },
  { value: NOT_SURE, label: "Not sure yet", note: "" },
];

const offerSlugs = new Set<string>(needs.map((need) => need.value).filter((value) => value !== NOT_SURE));

const NOT_SURE_BUDGET = "Not sure yet";
const budgets = ["Under $150", "$150–$300", "$300–$600", "$600+", NOT_SURE_BUDGET];
const timelines = ["As soon as possible", "In 1–2 weeks", "Within a month", "In 1–3 months"];

const LIMITS = { name: 80, business: 120, message: 1500 };

const chip =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-[0.925rem] font-semibold transition-colors hover:border-fg peer-checked:border-fg peer-checked:bg-fg peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember";

const field =
  "w-full rounded-lg border border-line bg-surface px-4 text-base text-fg placeholder:text-muted focus-visible:border-fg";

/**
 * Adds or removes one choice. "Not sure yet" can't be picked together with
 * anything else: choosing it clears the others, and the others clear it.
 */
function toggle(list: string[], value: string, notSure: string): string[] {
  if (list.includes(value)) return list.filter((item) => item !== value);
  if (value === notSure) return [value];
  return [...list.filter((item) => item !== notSure), value];
}

/** A group of chips: several can be picked (checkboxes) or one (radios). */
function Choices({
  legend,
  name,
  options,
  selected,
  onToggle,
  multiple = false,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string; note?: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  multiple?: boolean;
}) {
  return (
    <fieldset>
      <legend className="text-[0.95rem] font-bold">
        {legend}
        {multiple ? <span className="muted font-medium"> &middot; choose all that apply</span> : null}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="peer sr-only"
            />
            <span className={chip}>
              {option.label}
              {option.note ? <span className="font-medium">&middot; {option.note}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[0.95rem] font-bold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

/**
 * Reads ?package=<slug> (set by the "Get started" buttons) and adds that
 * service to the choices. Unknown values are ignored. It renders nothing: useSearchParams
 * needs its own <Suspense> boundary on a static page, and keeping that boundary
 * this small means the form itself is server-rendered and hydrated in place,
 * never redrawn in the browser (which would wipe anything already typed).
 */
function PackageFromUrl({ onPackage }: { onPackage: (slug: OfferSlug) => void }) {
  const value = useSearchParams().get("package");
  const slug = value && offerSlugs.has(value) ? (value as OfferSlug) : null;
  useEffect(() => {
    if (slug) onPackage(slug);
  }, [slug, onPackage]);
  return null;
}

/**
 * The project brief. Nothing is sent to or stored on this site: the brief is
 * written into a message that opens in the visitor's own email or WhatsApp,
 * so there is no server, database or spam to manage.
 */
export function BriefForm() {
  const targets = briefTargets();
  const hasChannel = Boolean(targets.email || targets.whatsapp);

  const [need, setNeed] = useState<string[]>([]);
  const [budget, setBudget] = useState<string[]>([]);
  const [timeline, setTimeline] = useState("");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<"email" | "whatsapp" | null>(null);
  const [copied, setCopied] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // The server-rendered form works before scripts load. Copy anything typed or
  // picked by then into state once, so the first re-render doesn't wipe it.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const text = (id: string) =>
      form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)?.value ?? "";
    const picked = (group: string) =>
      Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${group}"]:checked`), (input) => input.value);
    const restore: [string, (value: string) => void][] = [
      [text("brief-name"), setName],
      [text("brief-business"), setBusiness],
      [text("brief-message"), setMessage],
      [picked("timeline")[0] ?? "", setTimeline],
    ];
    for (const [value, set] of restore) if (value) set(value);
    const needsPicked = picked("need");
    if (needsPicked.length) setNeed(needsPicked);
    const budgetsPicked = picked("budget");
    if (budgetsPicked.length) setBudget(budgetsPicked);
  }, []);

  // Adds a service from the link the visitor came in on, keeping any other choice.
  const addPackage = useCallback(
    (slug: OfferSlug) => setNeed((list) => (list.includes(slug) ? list : [...list.filter((item) => item !== NOT_SURE), slug])),
    [],
  );

  const needOptions = need.map((value) => needs.find((option) => option.value === value)).filter((option) => option !== undefined);
  const needLabel = needOptions
    .map((option) => `${option.label}${option.note ? ` (${option.note})` : ""}`)
    .join(", ");

  function compose(): string {
    const details = [
      needLabel ? `What I need: ${needLabel}` : null,
      budget.length ? `Budget: ${budget.join(", ")}` : null,
      timeline ? `Timeline: ${timeline}` : null,
      name.trim() ? `Name: ${name.trim()}` : null,
      business.trim() ? `Business or website: ${business.trim()}` : null,
    ].filter((line): line is string => line !== null);

    return [
      `Hi ${site.name},`,
      "",
      "I’d like to talk about a project.",
      "",
      ...(details.length ? [...details, ""] : []),
      "About the project:",
      message.trim(),
    ].join("\n");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel = submitter?.value === "whatsapp" || !targets.email ? "whatsapp" : "email";

    if (message.trim().length < 10) {
      setError("Please describe your project in a sentence or two.");
      messageRef.current?.focus();
      return;
    }
    setError(null);
    setCopied(false);

    const body = compose();
    if (channel === "whatsapp" && targets.whatsapp) {
      window.open(`https://wa.me/${targets.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
    } else if (targets.email) {
      const chosen = needOptions.filter((option) => option.value !== NOT_SURE).map((option) => option.label);
      const subject = chosen.length ? `Project brief: ${chosen.join(" + ")}` : "Project brief";
      window.location.href = `mailto:${targets.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    setSent(channel);
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(compose());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-9">
      <Suspense fallback={null}>
        <PackageFromUrl onPackage={addPackage} />
      </Suspense>
      <Choices
        legend="What do you need?"
        name="need"
        options={needs}
        selected={need}
        onToggle={(value) => setNeed((list) => toggle(list, value, NOT_SURE))}
        multiple
      />
      <Choices
        legend="Budget (USD)"
        name="budget"
        options={budgets.map((value) => ({ value, label: value }))}
        selected={budget}
        onToggle={(value) => setBudget((list) => toggle(list, value, NOT_SURE_BUDGET))}
        multiple
      />
      <Choices
        legend="Timeline"
        name="timeline"
        options={timelines.map((value) => ({ value, label: value }))}
        selected={timeline ? [timeline] : []}
        onToggle={setTimeline}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="brief-name" label="Your name">
          <input
            id="brief-name"
            type="text"
            autoComplete="name"
            maxLength={LIMITS.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={`${field} h-12`}
          />
        </Field>
        <Field id="brief-business" label="Business or website">
          <input
            id="brief-business"
            type="text"
            autoComplete="organization"
            maxLength={LIMITS.business}
            value={business}
            onChange={(event) => setBusiness(event.target.value)}
            placeholder="Optional"
            className={`${field} h-12`}
          />
        </Field>
      </div>

      <Field
        id="brief-message"
        label="About your project"
        hint="What does your business do, who are your customers, and what should the site help with?"
      >
        <textarea
          ref={messageRef}
          id="brief-message"
          required
          rows={6}
          maxLength={LIMITS.message}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`brief-message-hint${error ? " brief-message-error" : ""}`}
          className={`${field} min-h-40 resize-y py-3 leading-relaxed ${error ? "border-2 border-fg" : ""}`}
        />
        <div className="mt-2 flex items-start justify-between gap-4">
          {error ? (
            <p id="brief-message-error" className="border-l-4 border-ember pl-3 text-sm font-semibold text-fg">
              {error}
            </p>
          ) : (
            <span />
          )}
          <p className="shrink-0 text-xs text-muted" aria-hidden="true">
            {message.length} / {LIMITS.message}
          </p>
        </div>
      </Field>

      {hasChannel ? (
        <div className="flex flex-col gap-4">
          <noscript>
            <p className="border-l-4 border-ember bg-raised px-4 py-3 text-[0.95rem] leading-relaxed">
              This form needs JavaScript to open your email or WhatsApp. You can also use the
              contact details on this page.
            </p>
          </noscript>
          <div data-requires-js className="flex flex-wrap gap-3">
            {targets.email ? (
              <button type="submit" name="channel" value="email" className={buttonClasses("primary")}>
                Send by email
              </button>
            ) : null}
            {targets.whatsapp ? (
              <button
                type="submit"
                name="channel"
                value="whatsapp"
                className={buttonClasses(targets.email ? "secondary" : "primary")}
              >
                Send on WhatsApp
              </button>
            ) : null}
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Nothing is stored on this site. Your brief opens in your own email or WhatsApp, ready to
            send.
          </p>
        </div>
      ) : (
        <p className="border-l-4 border-ember bg-raised px-4 py-3 text-[0.95rem] leading-relaxed">
          The contact details for this form are being set up. Please check back soon.
        </p>
      )}

      <div role="status" aria-live="polite">
        {sent ? (
          <div className="rounded-lg border border-line bg-raised p-5">
            <p className="font-bold">
              {sent === "email"
                ? "Your email app should now be open with the brief ready to send."
                : "WhatsApp should now be open in a new tab with the brief ready to send."}
            </p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
              Nothing opened? Copy the brief and send it
              {targets.email ? ` to ${targets.email}` : ""}
              {targets.email && targets.whatsapp ? " or" : ""}
              {targets.whatsappDisplay ? ` on WhatsApp to ${targets.whatsappDisplay}` : ""}.
            </p>
            <button type="button" onClick={copyBrief} className={buttonClasses("secondary", "mt-4 h-11 px-5")}>
              {copied ? "Copied" : "Copy the brief"}
            </button>
          </div>
        ) : null}
      </div>
    </form>
  );
}
