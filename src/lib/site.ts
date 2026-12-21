/**
 * Single source of truth for identity, navigation and contact details.
 * Everything public-facing that might change lives here, not in components.
 */

export const site = {
  name: "Pixel Studios",
  /** The brand line: page titles, hero, footer, share image and client documents. */
  tagline: "Build. Automate. Grow.",
  /** The four services in a few words: share image and its alt text. */
  offer: "AI Websites, Chatbots & Automation",
  /** What the studio does, in one plain line: hero and footer. */
  pitch: "Websites, AI chatbots and automation for small businesses.",
  /** For search results and link previews (about 150 characters). */
  description:
    "AI website development, AI chatbots and automation for small businesses. Clear starting prices and a written quote before any work starts.",
  /** Shows "Taking new projects" in the hero. Set to false when you're fully booked. */
  available: true,
  nav: [
    { label: "Home", href: "/", index: "01" },
    { label: "Work", href: "/work", index: "02" },
    { label: "Services", href: "/services", index: "03" },
    { label: "Pricing", href: "/pricing", index: "04" },
    { label: "About", href: "/about", index: "05" },
    { label: "Experiments", href: "/experiments", index: "06" },
    { label: "Contact", href: "/contact", index: "07" },
  ],
  legal: [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Refund & Cancellation", href: "/refund-policy" },
  ],
} as const;

/**
 * ---------------------------------------------------------------------
 * LEGAL DETAILS — used by the Terms, Privacy and Refund pages.
 * ---------------------------------------------------------------------
 * Have the legal pages reviewed before relying on them. Until a value is
 * filled in, the pages fall back to neutral wording, never a raw placeholder.
 *
 *   jurisdiction  e.g. "Telangana, India": the law that governs the terms.
 *                 Empty → "the governing law named in your project agreement".
 *   updated       the date shown on all three pages.
 */
export const legal = {
  jurisdiction: "",
  updated: "20 December 2026",
} as const;

/**
 * ---------------------------------------------------------------------
 * CONTACT DETAILS — fill these in, nothing else needs to change.
 * ---------------------------------------------------------------------
 * Leave a field empty ("") and that channel simply isn't shown.
 * Only real, public, professional details belong here: this file ships
 * to every visitor's browser.
 *
 *   email      "name@yourdomain.com"
 *   whatsapp   with the country code, written the way it should be shown,
 *              e.g. "+91 98765 43210" (links use the digits only)
 *   linkedin   full https URL of your profile
 *   github     full https URL of your profile
 *   instagram  full https URL of your profile
 */
export const contact = {
  email: "pixelstudios.service@gmail.com",
  whatsapp: "+91 6303325044",
  linkedin: "",
  github: "",
  instagram: "",
} as const;

export type ContactChannel = {
  id: string;
  label: string;
  /** What is shown to the visitor. */
  display: string;
  href: string;
  external: boolean;
};

// Deliberately strict: no "?", "&", "#", "%" or "," so a mistyped value can
// never add mailto: parameters such as extra recipients.
const EMAIL_PATTERN =
  /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/**
 * A WhatsApp number as written ("+91 6303325044"): digits for the wa.me link,
 * and the text to show. Only digits, spaces, dashes and one leading "+" are
 * accepted, with 8 to 15 digits, so a mistyped value never becomes a link.
 */
function whatsappNumber(value: string): { digits: string; display: string } | null {
  const raw = value.trim();
  if (!/^\+?[\d -]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (!/^\d{8,15}$/.test(digits)) return null;
  return { digits, display: raw.startsWith("+") ? raw : `+${raw}` };
}

/** Accepts only https URLs: guards against javascript: / data: values. */
function safeHttpsUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Returns only the channels that are configured and valid. */
export function contactChannels(): ContactChannel[] {
  const channels: ContactChannel[] = [];

  if (EMAIL_PATTERN.test(contact.email)) {
    channels.push({
      id: "email",
      label: "Email",
      display: contact.email,
      href: `mailto:${contact.email}?subject=${encodeURIComponent("Project enquiry")}`,
      external: true,
    });
  }

  const whatsapp = whatsappNumber(contact.whatsapp);
  if (whatsapp) {
    channels.push({
      id: "whatsapp",
      label: "WhatsApp",
      display: whatsapp.display,
      href: `https://wa.me/${whatsapp.digits}`,
      external: true,
    });
  }

  const social: Array<[string, string, string]> = [
    ["linkedin", "LinkedIn", contact.linkedin],
    ["github", "GitHub", contact.github],
    ["instagram", "Instagram", contact.instagram],
  ];

  for (const [id, label, raw] of social) {
    const href = raw ? safeHttpsUrl(raw) : null;
    if (href) {
      channels.push({
        id,
        label,
        display: new URL(href).pathname.replace(/\/+$/, "") || label,
        href,
        external: true,
      });
    }
  }

  return channels;
}

/**
 * The validated email address and WhatsApp number the contact form sends
 * briefs to: the WhatsApp digits for links and the number as written for
 * text. null when a field is empty or invalid.
 */
export function briefTargets(): { email: string | null; whatsapp: string | null; whatsappDisplay: string | null } {
  const whatsapp = whatsappNumber(contact.whatsapp);
  return {
    email: EMAIL_PATTERN.test(contact.email) ? contact.email : null,
    whatsapp: whatsapp?.digits ?? null,
    whatsappDisplay: whatsapp?.display ?? null,
  };
}
