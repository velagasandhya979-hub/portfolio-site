//! Identity, navigation and contact details. Change them here only.

pub const NAME: &str = "Pixel Studios";
pub const TAGLINE: &str = "Build. Automate. Grow.";
/// The four services in a few words: share image alt text.
pub const OFFER: &str = "AI Websites, Chatbots & Automation";
pub const PITCH: &str = "Websites, AI chatbots and automation for small businesses.";
pub const DESCRIPTION: &str = "AI website development, AI chatbots and automation for small businesses. Clear starting prices and a written quote before any work starts.";
/// Shows "Taking new projects" in the hero. Set to false when you're fully booked.
pub const AVAILABLE: bool = true;

/// (label, address, number in the mobile menu)
pub const NAV: &[(&str, &str, &str)] = &[
    ("Home", "/", "01"),
    ("Work", "/work", "02"),
    ("Services", "/services", "03"),
    ("Pricing", "/pricing", "04"),
    ("About", "/about", "05"),
    ("Experiments", "/experiments", "06"),
    ("Contact", "/contact", "07"),
];

pub const LEGAL: &[(&str, &str)] = &[
    ("Terms & Conditions", "/terms"),
    ("Privacy Policy", "/privacy"),
    ("Refund & Cancellation", "/refund-policy"),
];

/// The law that governs the terms, e.g. "Telangana, India". Empty = neutral wording.
pub const JURISDICTION: &str = "";
/// The date shown on the three legal pages.
pub const LEGAL_UPDATED: &str = "20 December 2026";

// Public contact details only: these are shipped to every visitor. "" hides a channel.
const EMAIL: &str = "pixelstudios.service@gmail.com";
const WHATSAPP: &str = "+91 6303325044";
const LINKEDIN: &str = "";
const GITHUB: &str = "";
const INSTAGRAM: &str = "";

pub struct Channel {
    pub id: &'static str,
    pub label: &'static str,
    /// What is shown to the visitor.
    pub display: String,
    pub href: String,
}

/// The address, if it is safe to put in a mailto: link (no "?", "&" and so on).
fn email() -> Option<&'static str> {
    let pattern = regex_lite::Regex::new(r"^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$").unwrap();
    pattern.is_match(EMAIL).then_some(EMAIL)
}

/// (digits for the wa.me link, the number as shown); None if mistyped.
fn whatsapp() -> Option<(String, String)> {
    let raw = WHATSAPP.trim();
    if !regex_lite::Regex::new(r"^\+?[0-9 -]+$").unwrap().is_match(raw) {
        return None;
    }
    let digits: String = raw.chars().filter(char::is_ascii_digit).collect();
    if !(8..=15).contains(&digits.len()) {
        return None;
    }
    let display = if raw.starts_with('+') { raw.to_string() } else { format!("+{raw}") };
    Some((digits, display))
}

/// The channels that are filled in and valid.
pub fn contact_channels() -> Vec<Channel> {
    let mut channels = Vec::new();
    if let Some(email) = email() {
        channels.push(Channel {
            id: "email",
            label: "Email",
            display: email.into(),
            href: format!("mailto:{email}?subject={}", encode("Project enquiry")),
        });
    }
    if let Some((digits, display)) = whatsapp() {
        channels.push(Channel { id: "whatsapp", label: "WhatsApp", display, href: format!("https://wa.me/{digits}") });
    }
    for (id, label, url) in [("linkedin", "LinkedIn", LINKEDIN), ("github", "GitHub", GITHUB), ("instagram", "Instagram", INSTAGRAM)] {
        // Only https links: never javascript: or data:.
        let Some(rest) = url.strip_prefix("https://") else { continue };
        if rest.contains(|c: char| c.is_whitespace() || "\"'<>".contains(c)) {
            continue;
        }
        let path = rest.find('/').map_or("", |i| rest[i..].split(['?', '#']).next().unwrap_or("")).trim_end_matches('/');
        let display = if path.is_empty() { label.to_string() } else { path.to_string() };
        channels.push(Channel { id, label, display, href: url.into() });
    }
    channels
}

pub struct BriefTargets {
    pub email: Option<&'static str>,
    pub whatsapp: Option<String>,
    pub whatsapp_display: Option<String>,
}

/// Where the contact form and the assistant send a visitor.
pub fn brief_targets() -> BriefTargets {
    let (whatsapp, whatsapp_display) = whatsapp().map_or((None, None), |(d, shown)| (Some(d), Some(shown)));
    BriefTargets { email: email(), whatsapp, whatsapp_display }
}

/// The same escaping as the browser's encodeURIComponent.
pub fn encode(text: &str) -> String {
    let mut out = String::new();
    for byte in text.bytes() {
        if byte.is_ascii_alphanumeric() || b"-_.!~*'()".contains(&byte) {
            out.push(byte as char);
        } else {
            out.push_str(&format!("%{byte:02X}"));
        }
    }
    out
}

/// The logo mark, in a 167.98 by 100 box: the letter, and its ember pixels.
pub const MARK_LETTER: &str = "M54.19 0H127.95A40.03 40.03 0 0 1 127.95 80.05H90.71L110.46 56.04H127.95A16.01 16.01 0 0 0 127.95 24.02H72.45ZM72.45 43.55H107.9L61.48 100H26.03Z";
pub const MARK_PIXELS: &str = "M15.78 0h19.35v19.35h-19.35ZM0 19.35h15.78v15.78h-15.78ZM36.41 30.56h14.18v14.18h-14.18Z";
pub const MARK_SIZE: (f64, f64) = (167.98, 100.0);
