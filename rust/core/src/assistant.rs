//! The site assistant's "brain": no AI and no network. It matches what the
//! visitor typed against topics built from the site's own data, so an answer
//! can't disagree with the page it links to. The best keyword score wins; ties
//! go to the topic listed first. Anything unmatched gets the contact details.

use crate::keywords as kw;
use crate::pricing::{combo, format_price, plan_price, service_price, CURRENCY};
use crate::projects::PROJECTS;
use crate::services::{faq, service, services, CAPABILITIES, PROCESS_STEPS};
use crate::site;
use regex_lite::Regex;
use std::sync::LazyLock;

#[derive(Clone, Debug, PartialEq)]
pub struct Link {
    pub label: String,
    pub href: String,
    pub external: bool,
}

pub fn link(label: impl Into<String>, href: impl Into<String>) -> Link {
    Link { label: label.into(), href: href.into(), external: false }
}

#[derive(Clone, Debug, Default)]
pub struct Reply {
    /// Paragraphs are separated by a blank line.
    pub text: String,
    pub links: Vec<Link>,
    /// Follow-up questions worth offering after this reply.
    pub next: Vec<&'static str>,
}

fn reply(text: impl Into<String>, links: Vec<Link>) -> Reply {
    Reply { text: text.into(), links, next: Vec::new() }
}

pub const SUGGESTIONS: &[&str] = &[
    "How can I contact you?",
    "What does it cost?",
    "What services do you offer?",
    "Can I see your work?",
    "How long does a project take?",
];

pub fn greeting() -> Reply {
    reply(
        format!("Hi! Ask me anything about {}: services, prices, timelines, past work, or how to get in touch. Or tell me about your business and I’ll suggest what fits.", site::NAME),
        vec![],
    )
}

fn start_link() -> Link {
    link("Start a project", "/contact")
}

fn pricing_link() -> Link {
    link("See pricing", "/pricing")
}

fn faq_answer(id: &str) -> String {
    faq().into_iter().find(|f| f.id == id).map_or_else(String::new, |f| f.a)
}

fn price(slug: &str) -> String {
    format_price(service_price(slug))
}

/// Email and WhatsApp as buttons.
fn contact_links() -> Vec<Link> {
    site::contact_channels()
        .into_iter()
        .filter(|c| c.id == "email" || c.id == "whatsapp")
        .map(|c| Link { label: c.label.into(), href: c.href, external: true })
        .collect()
}

fn contact_then_start() -> Vec<Link> {
    let mut links = contact_links();
    links.push(start_link());
    links
}

/// "email x or WhatsApp y", or None when no contact detail is set.
fn contact_ways() -> Option<String> {
    let targets = site::brief_targets();
    let ways: Vec<String> = [targets.email.map(|e| format!("email {e}")), targets.whatsapp_display.map(|w| format!("WhatsApp {w}"))]
        .into_iter()
        .flatten()
        .collect();
    (!ways.is_empty()).then(|| ways.join(" or "))
}

fn ways_or_page() -> String {
    contact_ways().map_or_else(|| " from the contact page".into(), |w| format!(": {w}"))
}

fn overview_reply() -> Reply {
    reply(
        format!(
            "Starting prices in {CURRENCY}: websites {} · basic AI chatbots {} · advanced chatbots custom, {} · lead collection + data setup {} · automation quoted per project · website + chatbot combo: {}. You get a written quote before any work starts.",
            price("website"), price("basic-chatbot"), price("advanced-chatbot"), price("lead-setup"), combo::price().to_lowercase()
        ),
        vec![pricing_link(), start_link()],
    )
}

fn answer_topic(id: &str) -> Reply {
    match id {
        "contact" => {
            let text = match contact_ways() {
                Some(ways) => format!("You can {ways}. Or send a short project brief from the contact page: it takes about two minutes and opens in your own email or WhatsApp."),
                None => "Send a short project brief from the contact page: it takes about two minutes.".into(),
            };
            reply(text, contact_then_start())
        }
        "bot" => reply(
            format!("I’m a simple helper that answers from this site’s own pages: not an AI and not a person, and nothing you type is sent anywhere unless you choose to message. For anything I can’t answer, contact {} directly{}.", site::NAME, ways_or_page()),
            contact_then_start(),
        ),
        "refund" => reply(
            "You can cancel a project at any time by saying so in writing. You pay for the work completed and any expenses you approved; the rest, including any unused part of an advance, is refunded.",
            vec![link("Refund & Cancellation", "/refund-policy"), link("Terms", "/terms")],
        ),
        "revisions" => reply(faq_answer("revisions"), vec![]),
        "time" => reply(faq_answer("time"), vec![start_link()]),
        "availability" => reply(
            if site::AVAILABLE {
                format!("Yes: {} is taking new projects. Send a short brief and you’ll get a reply with questions or a written quote.", site::NAME)
            } else {
                format!("{} is fully booked right now, but you can still send a brief for a later start.", site::NAME)
            },
            vec![start_link()],
        ),
        "external" => reply(faq_answer("external"), vec![pricing_link()]),
        "payment" => reply(
            format!("Prices are in {CURRENCY}. The payment schedule is agreed in writing with your quote before any work starts, usually 50% in advance and 50% before handover. If a project is cancelled, the unused part of an advance is refunded."),
            vec![start_link(), link("Refund & Cancellation", "/refund-policy")],
        ),
        "maintenance" => reply(
            format!(
                "Every website includes 1 free month of maintenance after completion. After that, plans are optional: Website Maintenance {}, Basic Chatbot Maintenance {}, or Care+ {} (a chatbot is on one plan at a time). Plans cover small ongoing work, not unlimited development.",
                plan_price("website-maintenance"), plan_price("chatbot-maintenance"), plan_price("care-plus")
            ),
            vec![link("Maintenance plans", "/pricing#maintenance"), start_link()],
        ),
        "discount" => reply(
            format!("The prices shown are starting prices: the final price depends on what you need, and you get a written quote before any work starts. The current special offer is the {} combo: {}.", combo::TITLE, combo::price().to_lowercase()),
            vec![pricing_link(), start_link()],
        ),
        "process" => reply(
            format!(
                "Seven stages: {}. The plan comes with an estimated cost and delivery time, and nothing is built until you agree to it. It starts with a short brief on the contact page.",
                PROCESS_STEPS.iter().map(|s| s.1).collect::<Vec<_>>().join(", ")
            ),
            vec![start_link(), link("How We Work", "/#how-we-work")],
        ),
        "ownership" => reply(faq_answer("ownership"), vec![]),
        "provide" => reply(faq_answer("provide"), vec![start_link()]),
        "international" => reply(faq_answer("international"), vec![start_link()]),
        "privacy" => reply(
            "This site sets no cookies and runs no analytics. The only thing it saves in your browser is your light or dark theme choice. The project brief opens in your own email or WhatsApp, and this helper runs entirely in your browser.",
            vec![link("Privacy Policy", "/privacy")],
        ),
        "legal" => reply(
            "The general terms, the privacy policy and the refund and cancellation policy are below. Your written quote or project agreement sets out the details of each project.",
            site::LEGAL.iter().map(|(label, href)| link(*label, *href)).collect(),
        ),
        "leads" => {
            let lead = service("lead-setup").expect("lead-setup service");
            reply(
                format!("{} starts {} ({CURRENCY}). {} The final price depends on your requirements and complexity.", lead.name, price("lead-setup"), lead.description),
                vec![link("Ask about it", "/contact?package=lead-setup#brief"), link("Service details", "/services#lead-setup")],
            )
        }
        "combo" => reply(
            format!("{}: {} for {}, with 4 website revisions and 4 chatbot revisions. AI subscriptions, API and token usage, platform costs, paid plugins, hosting and domains are separate.", combo::LABEL, combo::TITLE, combo::price().to_lowercase()),
            vec![link("Ask about the combo", format!("/contact?package={}#brief", combo::SLUG)), pricing_link()],
        ),
        "advanced" => reply(
            format!("Advanced AI chatbots are custom-priced, starting {} ({CURRENCY}). They can work on WhatsApp, Instagram or your website, collect leads, follow your business workflows and connect to other systems, depending on what we agree. AI subscriptions, API and token costs are separate.", price("advanced-chatbot")),
            vec![link("Ask about an advanced chatbot", "/contact?package=advanced-chatbot#brief"), pricing_link()],
        ),
        "chatbot" => reply(
            format!("Basic AI chatbots start {} ({CURRENCY}): it answers questions on your website from your own business information, and points people to you when it can’t help. Advanced chatbots (WhatsApp, Instagram or connected to your systems) are custom-priced, starting {}. AI usage costs are paid separately.", price("basic-chatbot"), price("advanced-chatbot")),
            vec![link("Get a chatbot", "/contact?package=basic-chatbot#brief"), link("See the Chandra Estates demo", "/work/chandra-estates")],
        ),
        "automation" => reply(
            "Automation is quoted per project: there are no fixed packages. Tell me what you’d like to automate and you’ll get an honest view of what’s possible, with a scope and a quote.",
            vec![link("Ask about automation", "/contact?package=automation#brief")],
        ),
        "website" => reply(
            format!("AI website development starts {} ({CURRENCY}): anything from one focused landing page to a multi-page site with catalogues, listings or booking. It depends on the pages, features and design, and includes 3 revisions and 1 free month of maintenance.", price("website")),
            vec![link("Get a website", "/contact?package=website#brief"), link("See Sandya Silks", "/work/sandya-silks")],
        ),
        "other" => reply(
            format!("{} focuses on websites, AI chatbots, lead collection and automation. For anything else, such as an app or a logo, describe it in a short brief and you’ll get an honest answer about whether it’s a fit.", site::NAME),
            vec![link("Services", "/services"), start_link()],
        ),
        "services" => reply(
            format!(
                "{} offers {}, plus the {} combo ({}).",
                site::NAME,
                services().iter().map(|s| format!("{} ({})", s.title, format_price(s.price()).to_lowercase())).collect::<Vec<_>>().join(", "),
                combo::TITLE,
                combo::price().to_lowercase()
            ),
            vec![link("Services", "/services"), pricing_link()],
        ),
        "work" => {
            let lines: Vec<String> = PROJECTS.iter().map(|p| format!("{}: {} ({})", p.name, p.line.strip_suffix('.').unwrap_or(p.line), p.kind.to_lowercase())).collect();
            let mut links: Vec<Link> = PROJECTS.iter().map(|p| link(p.name, format!("/work/{}", p.slug))).collect();
            links.push(link("All work", "/work"));
            reply(format!("{} projects, all live: {}.", PROJECTS.len(), lines.join("; ")), links)
        }
        "tech" => reply(
            format!(
                "Recent projects use {}, and more. If your project needs a particular platform, mention it in your brief.",
                CAPABILITIES.iter().map(|(_, items)| items[..items.len().min(4)].join(", ")).collect::<Vec<_>>().join("; ")
            ),
            vec![link("About", "/about")],
        ),
        "promises" => reply(faq_answer("promises"), vec![]),
        "experiments" => reply(
            "The Experiments page has small interface ideas you can try: a magnetic button, rolling labels, a tilt card, a hover reveal and a drag-to-reorder list. Every one works with a keyboard and respects reduced motion.",
            vec![link("Open Experiments", "/experiments")],
        ),
        "who" => reply(
            format!("{} is a one-person studio: websites, AI chatbots and automations for small businesses, all designed and built by one person, from the first conversation to launch day and the support after it.", site::NAME),
            vec![link("About", "/about"), link("See the work", "/work")],
        ),
        "pricing" => overview_reply(),
        "greeting" => greeting(),
        "thanks" => reply(format!("You’re welcome! Anything else? You can also reach {} directly{}.", site::NAME, ways_or_page()), contact_then_start()),
        _ => fallback(),
    }
}

/// In tie-break order: contact first, then what a question is about
/// (revisions, time, payment...), then the subject (website, chatbot...).
const TOPICS: &[(&str, &[&str])] = &[
    ("contact", kw::CONTACT), ("bot", kw::BOT), ("refund", kw::REFUND), ("revisions", kw::REVISIONS), ("time", kw::TIME),
    ("availability", kw::AVAILABILITY), ("external", kw::EXTERNAL), ("payment", kw::PAYMENT), ("maintenance", kw::MAINTENANCE),
    ("discount", kw::DISCOUNT), ("process", kw::PROCESS), ("ownership", kw::OWNERSHIP), ("provide", kw::PROVIDE),
    ("international", kw::INTERNATIONAL), ("privacy", kw::PRIVACY), ("legal", kw::LEGAL), ("leads", kw::LEADS), ("combo", kw::COMBO),
    ("advanced", kw::ADVANCED), ("chatbot", kw::CHATBOT), ("automation", kw::AUTOMATION), ("website", kw::WEBSITE),
    ("other", kw::OTHER), ("services", kw::SERVICES), ("work", kw::WORK), ("tech", kw::TECH), ("promises", kw::PROMISES),
    ("experiments", kw::EXPERIMENTS), ("who", kw::WHO), ("pricing", kw::PRICING), ("greeting", kw::GREETING), ("thanks", kw::THANKS),
];

/// Topics that answer a price question about themselves.
const PRICED: &[&str] = &["revisions", "maintenance", "discount", "external", "payment", "leads", "combo", "advanced", "chatbot", "automation", "website"];
/// Broad topics give way to a specific one.
const GENERAL: &[&str] = &["services", "who", "process", "work"];
// Channel names ask for contact details, unless the question is about a bot on that channel.
const CHANNEL_WORDS: &[&str] = &["whatsapp", "whatsapp number", "whatsapp you", "on whatsapp", "your instagram", "instagram handle", "instagram page", "linkedin", "socials", "social media"];
const ABOUT_THE_BOT: &[&str] = &["phone", "phone number", "mobile", "number", "email", "email address", "call", "talk", "speak", "message", "connect", "reach"];

pub fn fallback() -> Reply {
    let ways = contact_ways().map_or_else(String::new, |w| format!(" You can also ask {} directly: {w}.", site::NAME));
    reply(format!("I’m not sure I understood that. I can help with services, prices, timelines, past work and how to get in touch.{ways}"), contact_then_start())
}

pub(crate) fn re(pattern: &str) -> Regex {
    Regex::new(pattern).expect("valid pattern")
}

static SHORTHAND: LazyLock<Vec<(Regex, &'static str)>> = LazyLock::new(|| {
    [
        (r"\b(your|ur|yr|ph|phone|mob|mobile|contact|whatsapp|wa|cell)\s*no\b\.?", "$1 number"),
        (r"\bwhats\s*app\b|\bwa\b", "whatsapp"),
        (r"\be-?mail\s*id\b|\bmail\s*id\b|\bgmail\b|\be-mail\b", "email"),
        (r"\bchat[\s-]bot", "chatbot"),
        (r"\bweb\s+site", "website"),
        (r"\binsta\b|\bigram\b", "instagram"),
        (r"\bu\b", "you"),
        (r"\br\b", "are"),
        (r"\bur\b|\byr\b", "your"),
        (r"\bpls\b|\bplz\b", "please"),
        (r"\bwhats\b", "what is"),
        (r"\bwat\b|\bwht\b", "what"),
        (r"\bhw\b", "how"),
        (r"\bnum\b|\bnmbr\b|\bnumbr\b", "number"),
        (r"\bmob\b", "mobile"),
        (r"\bph\b", "phone"),
        (r"\bkitna\b|\bkitne\b|\bkitni\b", "how much"),
    ]
    .into_iter()
    .map(|(pattern, to)| (re(pattern), to))
    .collect()
});

/// Lowercase, shorthand expanded, letters/numbers/$/+ and single spaces only, padded with spaces.
pub fn normalize(input: &str) -> String {
    static FILLER: LazyLock<Regex> = LazyLock::new(|| re(r"\b(just )?(a |one )?(quick|small|one|simple) (question|doubt|query)\b"));
    static JUNK: LazyLock<Regex> = LazyLock::new(|| re(r"[^a-z0-9$'+ ]+"));
    static SPACES: LazyLock<Regex> = LazyLock::new(|| re(r" +"));
    let mut text = input.to_lowercase().replace(['’', '‘', '`'], "'");
    for (pattern, to) in SHORTHAND.iter() {
        text = pattern.replace_all(&text, *to).into_owned();
    }
    let text = FILLER.replace_all(&text, " ");
    let text = JUNK.replace_all(&text, " ");
    format!(" {} ", SPACES.replace_all(&text, " ").trim())
}

/// Edit distance with swapped letters counting once.
fn distance(a: &[u8], b: &[u8]) -> usize {
    let (rows, cols) = (a.len() + 1, b.len() + 1);
    let mut d = vec![vec![0usize; cols]; rows];
    for (i, row) in d.iter_mut().enumerate() {
        row[0] = i;
    }
    for (j, cell) in d[0].iter_mut().enumerate() {
        *cell = j;
    }
    for i in 1..rows {
        for j in 1..cols {
            let cost = usize::from(a[i - 1] != b[j - 1]);
            d[i][j] = (d[i - 1][j] + 1).min(d[i][j - 1] + 1).min(d[i - 1][j - 1] + cost);
            if i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1] {
                d[i][j] = d[i][j].min(d[i - 2][j - 2] + 1);
            }
        }
    }
    d[a.len()][b.len()]
}

/// A phrase scores 3, a whole word 1, a word with an ending 0.8, a small typo 0.6.
fn matches(text: &str, tokens: &[&str], keyword: &str) -> f64 {
    let whole = format!(" {keyword} ");
    if keyword.contains(' ') {
        return if text.contains(&whole) || text.contains(&format!(" {keyword}s ")) { 3.0 } else { 0.0 };
    }
    if text.contains(&whole) {
        return 1.0;
    }
    if keyword.len() < 4 {
        return 0.0;
    }
    let mut best: f64 = 0.0;
    for token in tokens {
        if token.starts_with(keyword) && token.len() - keyword.len() <= 3 {
            best = best.max(0.8);
        } else if keyword.len() >= 5
            && token.len() >= 4
            && token.as_bytes()[0] == keyword.as_bytes()[0]
            && token.len().abs_diff(keyword.len()) <= 2
            && distance(token.as_bytes(), keyword.as_bytes()) <= if keyword.len() >= 8 { 2 } else { 1 }
        {
            best = best.max(0.6);
        }
    }
    best
}

fn score(text: &str, tokens: &[&str], id: &str, keywords: &[&str]) -> f64 {
    static BOT_WORDS: LazyLock<Regex> = LazyLock::new(|| re(r"\b(chatbot|chatbots|bot|bots|assistant)\b"));
    let about_bots = id == "contact" && BOT_WORDS.is_match(text);
    let total: f64 = keywords
        .iter()
        .filter(|k| !(about_bots && (CHANNEL_WORDS.contains(k) || ABOUT_THE_BOT.contains(k))))
        .map(|k| matches(text, tokens, k))
        .sum();
    if GENERAL.contains(&id) {
        total * 0.6
    } else {
        total
    }
}

/// The best-matching topic for one question, or None when nothing fits.
pub fn find_topic(input: &str) -> Option<(&'static str, Reply)> {
    let text = normalize(input);
    let tokens: Vec<&str> = text.split_whitespace().collect();
    if tokens.is_empty() {
        return None;
    }
    let scores: Vec<f64> = TOPICS.iter().map(|(id, words)| score(&text, &tokens, id, words)).collect();
    let best_of = |allowed: &dyn Fn(&str) -> bool| {
        let mut best: Option<usize> = None;
        for (i, (id, _)) in TOPICS.iter().enumerate() {
            if scores[i] > 0.0 && allowed(id) && best.is_none_or(|b| scores[i] > scores[b]) {
                best = Some(i);
            }
        }
        best
    };
    let pricing = TOPICS.iter().position(|(id, _)| *id == "pricing").expect("pricing topic");
    // "How much is a chatbot?" is answered by the chatbot topic, which starts with its price.
    let found = if scores[pricing] > 0.0 { Some(best_of(&|id| PRICED.contains(&id)).unwrap_or(pricing)) } else { best_of(&|_| true) };
    found.map(|i| (TOPICS[i].0, answer_topic(TOPICS[i].0)))
}
