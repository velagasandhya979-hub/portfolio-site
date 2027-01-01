//! The chat around the assistant's answers: it remembers what the visitor is
//! interested in, answers several questions in one message, understands
//! follow-ups, suggests a package for a business, checks a budget and adds up
//! starting prices. Still no AI and no network: every amount comes from
//! pricing.rs, and what it can't answer it hands over to a person.

use crate::assistant::{fallback, find_topic, link, normalize, re, Link, Reply};
use crate::pricing::{combo, format_price, plans, service_price, usd, CHATBOT_PLAN_NOTE, CURRENCY};
use crate::services::{service, services};
use crate::site;
use regex_lite::Regex;
use std::collections::HashMap;
use std::sync::{LazyLock, Mutex};

#[derive(Clone, Debug, Default)]
pub struct Memory {
    /// What the conversation is about, for "how much is that?".
    pub subject: Option<&'static str>,
    /// Every service the visitor said they want.
    pub needs: Vec<&'static str>,
    pub business: Option<&'static str>,
    pub budget: Option<u64>,
    /// They already have a website, so don't suggest one.
    pub has_site: bool,
}

/// Each pattern is compiled once, on first use.
fn has(text: &str, pattern: &'static str) -> bool {
    static CACHE: LazyLock<Mutex<HashMap<&'static str, Regex>>> = LazyLock::new(Default::default);
    CACHE.lock().expect("pattern cache").entry(pattern).or_insert_with(|| re(pattern)).is_match(text)
}

/// Assistant topics that are about a service.
fn subject_of(topic: &str) -> Option<&'static str> {
    Some(match topic {
        "website" => "website",
        "chatbot" => "basic-chatbot",
        "advanced" => "advanced-chatbot",
        "leads" => "lead-setup",
        "automation" => "automation",
        "combo" => "combo",
        _ => return None,
    })
}

/// Topics about how a project runs, whatever is being built.
const ASPECTS: &[&str] = &["time", "revisions", "refund", "payment", "external", "maintenance", "ownership", "provide", "international", "contact", "promises", "privacy"];

fn name_of(slug: &str) -> &'static str {
    match slug {
        "website" => "a website",
        "basic-chatbot" => "a basic AI chatbot",
        "advanced-chatbot" => "an advanced AI chatbot",
        "lead-setup" => "lead collection + data setup",
        "automation" => "automation",
        _ => "the website + AI chatbot combo",
    }
}

struct Business {
    words: &'static str,
    name: &'static str,
    why: &'static str,
    needs: &'static [&'static str],
    /// (link text, page)
    example: Option<(&'static str, &'static str)>,
}

const SITE_BOT: &[&str] = &["website", "basic-chatbot"];
const SITE_LEADS: &[&str] = &["website", "lead-setup"];
const EVERYDAY: &str = "the website shows your services and takes booking requests, and the chatbot handles opening hours, prices and other everyday questions";

const BUSINESSES: &[Business] = &[
    Business { words: r"\b(restaurants?|cafes?|coffee shop|bakery|bakeries|food truck|catering|cloud kitchen|bar|pub)s?\b", name: "a food business", why: "the website covers your menu, photos, location and bookings, and the chatbot answers the questions guests keep asking", needs: SITE_BOT, example: None },
    Business { words: r"\b(real estate|realtors?|property|properties|realty|estate agents?|builders?)s?\b", name: "a property business", why: "the website holds searchable listings, and the chatbot answers buyers’ first questions", needs: SITE_BOT, example: Some(("See Chandra Estates", "/work/chandra-estates")) },
    Business { words: r"\b(gym|fitness|yoga|crossfit)s?\b", name: "a gym or fitness studio", why: EVERYDAY, needs: SITE_BOT, example: Some(("See the Ironvale gym demo", "/work/ironvale-gym")) },
    Business { words: r"\b(dentists?|dental|orthodontists?|clinics?)\b", name: "a clinic", why: EVERYDAY, needs: SITE_BOT, example: Some(("See the Lumora dental demo", "/work/lumora-dental")) },
    Business { words: r"\b(doctors?|hospital|physio|salons?|spa|barbers?|vet)s?\b", name: "an appointment business", why: EVERYDAY, needs: SITE_BOT, example: None },
    Business { words: r"\b(hotels?|resort|homestay|travel|tours?|tourism|guest house)s?\b", name: "a travel business", why: "the website shows your rooms or trips and takes enquiries, and the chatbot answers guests’ common questions", needs: SITE_BOT, example: None },
    Business { words: r"\b(schools?|tutors?|tuition|coaching|academy|courses?|college|training)s?\b", name: "an education business", why: "the website covers your courses and enquiries, and the chatbot answers questions about timings, fees and admissions", needs: SITE_BOT, example: None },
    Business { words: r"\b((?:i|we) sell|boutiques?|bookstore|florist|clothing|clothes|sarees?|saris?|jewell?ery|fashion|furniture|grocery|retail|shop|store|ecommerce|e commerce)s?\b", name: "a shop", why: "a catalogue with filters and an easy way to order or enquire", needs: &["website"], example: Some(("See Sandya Silks", "/work/sandya-silks")) },
    Business { words: r"\b(lawyers?|law firm|advocate|accountants?|consultants?|consulting|coach|agency|startup|start up|ngo|charity|non profit|photographers?|architects?|insurance)s?\b", name: "a professional service", why: "clear pages that explain what you do, and enquiries that reach you in one place", needs: SITE_LEADS, example: None },
    Business { words: r"\b(plumbers?|plumbing|local service|electricians?|cleaning|cleaners?|contractors?|construction|repairs?|mechanic|garage|landscaping|painters?|movers)s?\b", name: "a local service", why: "focused pages about your services and area, and a way for every enquiry to reach you", needs: SITE_LEADS, example: None },
];

const PRICE: &str = r"\b(how much|price|prices|pricing|cost|costs|charge|fee|fees|rate|rates|quote|estimate|total|altogether|in total|budget)\b";
const WANT: &str = r"\b(i|we) (also )?(need|want|require|would like|am looking|are looking|was looking)\b|\bi'd like\b|\bwe'd like\b|\blooking for\b|\binterested in\b|\b(build|make|create|get) (me|us)\b";
const ADVICE: &str = r"\b(recommend|suggest|suggestion|advise|advice|which (one|package|service|option|plan)|what should i|should i (get|choose|pick|go)|best (for|option|package)|right for (me|us)|what do you suggest|suits?)\b";
const HAVE_SITE: &str = r"\b(already have|have|has|got|existing|current) (a |an |my |our )?(own )?(website|site)( already)?\b|\bmy (existing|current) (website|site)\b";

/// Drops what the visitor already has or doesn't want, so it isn't answered as a wish.
fn wishes_only(text: &str) -> String {
    static UNWANTED: LazyLock<Regex> = LazyLock::new(|| re(r"\b(don't|dont|do not|no|not|without) (need |want |require |looking for )?(a |an |any |the )?(website|site|chatbot|bot|automation|leads?)\b"));
    static HAVE: LazyLock<Regex> = LazyLock::new(|| re(HAVE_SITE));
    static SPACES: LazyLock<Regex> = LazyLock::new(|| re(r" +"));
    let text = UNWANTED.replace_all(text, " ");
    let text = HAVE.replace(&text, " ");
    format!(" {} ", SPACES.replace_all(&text, " ").trim())
}

/// The services a sentence asks for. "A chatbot for my website" needs only the chatbot.
fn needs_in(raw: &str) -> Vec<&'static str> {
    static FOR_SITE: LazyLock<Regex> = LazyLock::new(|| re(r"\b(for|on|to|in|into|onto|with) (my|our|the) ?(existing|current|own|business|company|shop|store)? ?(website|site|page)\b"));
    let text = FOR_SITE.replace_all(raw, " ");
    let mut found = Vec::new();
    if has(&text, r"\b(websites?|site|landing pages?|online store|e ?commerce|web ?page|redesign|portfolio site|one page)\b") {
        found.push("website");
    }
    let bot = has(&text, r"\b(chatbots?|bots?|ai assistant|ai chat)\b");
    if bot && has(&text, r"\b(whatsapp|instagram|crm|advanced|integrations?|integrated?|workflows?|connect(ed)? to)\b") {
        found.push("advanced-chatbot");
    } else if bot {
        found.push("basic-chatbot");
    }
    if has(&text, r"\b(lead collection|collect(ing)? (leads|enquiries|inquiries|emails)|leads|data setup|faq setup)\b") {
        found.push("lead-setup");
    }
    if has(&text, r"\b(automations?|automate|automating)\b") {
        found.push("automation");
    }
    found
}

fn list<S: AsRef<str>>(items: &[S]) -> String {
    let items: Vec<&str> = items.iter().map(AsRef::as_ref).collect();
    match items.split_last() {
        Some((last, rest)) if !rest.is_empty() => format!("{} and {last}", rest.join(", ")),
        _ => items.concat(),
    }
}

fn starts(slug: &str) -> Option<u64> {
    service_price(slug).min().map(u64::from)
}

fn from(slug: &str) -> String {
    usd(starts(slug).unwrap_or(0))
}

struct Total {
    combo: bool,
    lines: Vec<String>,
    sum: u64,
    quoted: bool,
}

/// Adds up starting prices. A website with a basic chatbot is the combo.
fn total(needs: &[&str]) -> Total {
    let is_combo = needs.contains(&"website") && needs.contains(&"basic-chatbot");
    let parts: Vec<(&str, Option<u64>)> = needs.iter().filter(|s| !(is_combo && **s == "basic-chatbot")).map(|s| (name_of(s), starts(s))).collect();
    let mut lines: Vec<String> = parts
        .iter()
        .map(|(name, amount)| match amount {
            None => format!("{name} (quoted per project)"),
            Some(a) => format!("{name} from {}", usd(*a)),
        })
        .collect();
    if is_combo {
        lines.insert(1.min(lines.len()), format!("an AI chatbot for {} more with the combo offer", usd(combo::EXTRA.into())));
    }
    let sum = parts.iter().filter_map(|p| p.1).sum::<u64>() + if is_combo { u64::from(combo::EXTRA) } else { 0 };
    Total { combo: is_combo, lines, sum, quoted: parts.iter().any(|p| p.1.is_none()) }
}

fn package_of(needs: &[&'static str]) -> &'static str {
    if total(needs).combo {
        "combo"
    } else {
        needs.first().copied().unwrap_or("basic-chatbot")
    }
}

fn brief_link(slug: &str) -> Link {
    link("Get a written quote", format!("/contact?package={slug}#brief"))
}

fn pricing_link() -> Link {
    link("See pricing", "/pricing")
}

const PARTS_NEXT: &[&str] = &["What’s included?", "How long does it take?", "Are there extra costs?"];

fn reply(text: impl Into<String>, links: Vec<Link>, next: &[&'static str]) -> Reply {
    Reply { text: text.into(), links, next: next.to_vec() }
}

fn capitalise(text: &str) -> String {
    let mut chars = text.chars();
    chars.next().map_or_else(String::new, |c| c.to_uppercase().chain(chars).collect())
}

fn estimate_reply(needs: &[&'static str]) -> Reply {
    let t = total(needs);
    let text = if t.sum > 0 {
        format!(
            "Together that starts from {} ({CURRENCY}): {}.{} The final price depends on what you need, and you get a written quote before any work starts.",
            usd(t.sum),
            list(&t.lines),
            if t.quoted { " The quoted part comes on top." } else { "" }
        )
    } else {
        format!("{}: tell me what you’d like automated and you’ll get a scope and a written quote.", list(&t.lines))
    };
    reply(capitalise(&text), vec![brief_link(package_of(needs)), pricing_link()], &["How long does it take?", "What’s included?", "What do you need from me?"])
}

fn recommend_reply(business: Option<&Business>, stated: &[&'static str], has_site: bool) -> Reply {
    let mut needs: Vec<&'static str> = if stated.is_empty() { business.map_or(Vec::new(), |b| b.needs.to_vec()) } else { stated.to_vec() };
    if has_site && !stated.contains(&"website") {
        needs.retain(|s| *s != "website");
    }
    if needs.is_empty() {
        needs.push("basic-chatbot");
    }
    let t = total(&needs);
    let what = if t.combo { name_of("combo").to_string() } else { list(&needs.iter().map(|s| name_of(s)).collect::<Vec<_>>()) };
    let why = match business {
        Some(b) if stated.is_empty() && !has_site => format!(": {}", b.why),
        _ => String::new(),
    };
    let price = if t.sum > 0 {
        let breakdown = if t.lines.len() > 1 { format!(": {}", list(&t.lines)) } else { String::new() };
        format!(" It starts from {} ({CURRENCY}{breakdown}), with a written quote before any work starts.", usd(t.sum))
    } else {
        " It’s quoted per project.".into()
    };
    let mut links = vec![brief_link(package_of(&needs))];
    if let Some((label, href)) = business.and_then(|b| b.example) {
        links.push(link(label, href));
    }
    reply(format!("For {}, I’d suggest {what}{why}.{price}", business.map_or("that", |b| b.name)), links, PARTS_NEXT)
}

fn budget_reply(amount: u64, wanted: &[&'static str]) -> Reply {
    let sum = total(wanted).sum;
    if !wanted.is_empty() && sum > 0 && sum <= amount {
        let names: Vec<&str> = wanted.iter().map(|s| name_of(s)).collect();
        return reply(
            format!("{} is enough to start: {} starts from {} ({CURRENCY}). The final price depends on the pages and features you need, and your written quote fixes it before any work starts.", usd(amount), list(&names), usd(sum)),
            vec![brief_link(package_of(wanted)), pricing_link()],
            PARTS_NEXT,
        );
    }
    let mut options: Vec<(&'static str, u64)> = services().iter().filter_map(|s| starts(s.slug).map(|min| (s.slug, min))).collect();
    options.push(("combo", starts("website").unwrap_or(0) + u64::from(combo::EXTRA)));
    options.retain(|o| o.1 <= amount);
    options.sort_by(|a, b| b.1.cmp(&a.1));
    options.truncate(3);
    if options.is_empty() {
        let cheapest = services().iter().filter_map(|s| starts(s.slug)).min().unwrap_or(0);
        return reply(
            format!("Services start from {}, so {} is below the usual starting point. Send a short brief anyway: you’ll get an honest answer about what’s possible.", usd(cheapest), usd(amount)),
            vec![link("Send a brief", "/contact"), pricing_link()],
            &[],
        );
    }
    let can: Vec<String> = options.iter().map(|(slug, min)| format!("{} (from {})", name_of(slug), usd(*min))).collect();
    reply(
        format!("With {} you can start with {}. These are starting prices: more pages or features cost more, and hosting, domains and AI usage are paid separately. Your written quote fixes the price before any work starts.", usd(amount), list(&can)),
        vec![brief_link(options[0].0), pricing_link()],
        &["Which one should I choose?", "What’s included in a website?", "Are there extra costs?"],
    )
}

fn included_reply(subject: &str) -> Reply {
    if subject == "combo" {
        return reply(format!("The combo includes {}. Not included: {}.", list(combo::INCLUDES), list(&combo::EXCLUDES[3..])), vec![brief_link("combo")], &[]);
    }
    let service = service(subject).expect("known service");
    let lists = service.lists.iter().map(|l| format!("{}: {}.", l.title, l.items.join(", "))).collect::<Vec<_>>().join(" ");
    let lists = if lists.is_empty() { "It’s scoped and quoted for each project.".to_string() } else { lists };
    reply(
        format!("{}. {lists} {}", service.title, service.notes.first().map_or("", String::as_str)).trim(),
        vec![brief_link(subject), link("Service details", format!("/services#{subject}"))],
        &["How much is it?", "How long does it take?", "Are there extra costs?"],
    )
}

fn compare_reply(text: &str) -> Option<Reply> {
    if !has(text, r"\b(difference|differences|compare|comparison|vs|versus|or|better|basic|which)\b") {
        return None;
    }
    let care_plans = has(text, r"care\+?") || has(text, r"\b(chatbot|maintenance) plans?\b");
    if care_plans && has(text, r"\b(difference|compare|vs|versus|or|which)\b") {
        let plans = plans();
        let find = |slug| plans.iter().find(|p| p.slug == slug).expect("known plan");
        let (basic, care) = (find("chatbot-maintenance"), find("care-plus"));
        return Some(reply(
            format!(
                "{} is {} and covers the chatbot’s data and basic monitoring. {} is {} and adds ongoing care for integrations and workflows. {}.",
                basic.name,
                format_price(basic.price),
                care.name,
                format_price(care.price),
                CHATBOT_PLAN_NOTE.split(". ").next().unwrap_or("")
            ),
            vec![link("Maintenance plans", "/pricing#maintenance")],
            &[],
        ));
    }
    if has(text, r"\b(website|site)\b") && has(text, r"\b(chatbot|bot)\b") && has(text, r"\b(better|which|or|vs|versus|first)\b") && !has(text, PRICE) {
        return Some(reply(
            format!("If you don’t have a clear website yet, start there (from {}): it’s where customers look first. If you already have one and keep answering the same questions, a chatbot helps more (from {}). Together, the combo adds the chatbot for {}.", from("website"), from("basic-chatbot"), usd(combo::EXTRA.into())),
            vec![brief_link("website"), brief_link("combo"), pricing_link()],
            &["What’s included in the combo?", "How long does it take?"],
        ));
    }
    if has(text, r"\bbasic\b") && has(text, r"\badvanced\b") {
        return Some(reply(
            format!("A basic chatbot (from {}) sits on your website and answers from your own business information. An advanced one (custom, from {}) can also work on WhatsApp or Instagram, follow your workflows and connect to other systems. If you only need questions answered on your website, basic is enough.", from("basic-chatbot"), from("advanced-chatbot")),
            vec![brief_link("basic-chatbot"), link("Service details", "/services#advanced-chatbot")],
            &[],
        ));
    }
    None
}

/// "$200", "200 dollars" or "budget is 200". Other currencies are not converted.
fn amount_in(raw: &str) -> Option<u64> {
    static COMMA: LazyLock<Regex> = LazyLock::new(|| re(r"([0-9]),([0-9]{3})\b"));
    static THOUSANDS: LazyLock<Regex> = LazyLock::new(|| re(r"([0-9]+(?:\.[0-9]+)?)\s*k\b"));
    static AMOUNTS: LazyLock<[Regex; 4]> = LazyLock::new(|| {
        [
            re(r"\$\s*([0-9]+)"),
            re(r"\b([0-9]+)\s*(?:\$|usd|dollars?|bucks)"),
            re(r"\bbudget\b[^0-9]{0,24}([0-9]+)"),
            re(r"\b(?:only have|under|within|around|spend|max(?:imum)?)\s+([0-9]{2,6})\b"),
        ]
    });
    let mut text = raw.to_lowercase();
    while COMMA.is_match(&text) {
        text = COMMA.replace_all(&text, "$1$2").into_owned();
    }
    let text = THOUSANDS.replace_all(&text, |c: &regex_lite::Captures| (c[1].parse::<f64>().unwrap_or(0.0) * 1000.0).to_string());
    AMOUNTS.iter().find_map(|p| p.captures(&text)).and_then(|c| c[1].parse().ok())
}

/// Splits "What's the price, how long does it take and do you do SEO?" into its questions.
fn questions(input: &str) -> Vec<&str> {
    static SPLIT: LazyLock<Regex> = LazyLock::new(|| {
        let s = "how|what|whats|what's|when|where|which|who|why|can|could|do|does|did|is|are|will|would|should|may|tell me|i need|i want|we need";
        // The second group marks where the next question starts: it is not cut off.
        re(&format!(r"(?i)[?!;\n]+|\.\s+|,?\s+(?:and|also|plus|but)\s+((?:also\s+)?(?:{s})\b)|,\s*((?:{s})\b)"))
    });
    let mut parts = Vec::new();
    let (mut last, mut pos) = (0, 0);
    while pos <= input.len() {
        let Some(found) = SPLIT.captures_at(input, pos) else { break };
        let whole = found.get(0).expect("match");
        let end = found.get(1).or_else(|| found.get(2)).map_or(whole.end(), |m| m.start());
        parts.push(&input[last..whole.start()]);
        last = end;
        pos = end;
    }
    parts.push(&input[last..]);
    parts.into_iter().map(str::trim).filter(|p| p.chars().any(|c| c.is_ascii_alphanumeric() || c == '$' || c == '₹')).collect()
}

struct Found {
    id: &'static str,
    reply: Reply,
    memory: Memory,
}

fn found(id: &'static str, reply: Reply, memory: Memory) -> Option<Found> {
    Some(Found { id, reply, memory })
}

/// One question, with what is already known. None when it can't be answered.
fn respond(part: &str, memory: &Memory) -> Option<Found> {
    let said = normalize(part);
    let text = wishes_only(&said);
    let words = text.split_whitespace().count();
    let has_site = memory.has_site || has(&said, HAVE_SITE);
    let keep = || memory.clone();
    // "I already have a website" on its own: worth knowing, nothing to answer yet.
    if text != said && needs_in(&text).is_empty() && (words <= 3 || find_topic(&text).is_none()) && !has(&said, ADVICE) {
        return found("noted", Reply::default(), Memory { has_site, ..keep() });
    }
    let stated = needs_in(&text);
    let business = BUSINESSES.iter().find(|b| has(&text, b.words));
    let known = BUSINESSES.iter().find(|b| Some(b.name) == memory.business);
    let want = has(&text, WANT);
    let adding = !stated.is_empty() && !memory.needs.is_empty() && has(&text, r"\b(also|too|as well|add|adding|plus|both|together|with it)\b|^ and\b");
    let mut needs: Vec<&'static str> = if want || adding { memory.needs.clone() } else { Vec::new() };
    for s in &stated {
        if !needs.contains(s) {
            needs.push(s);
        }
    }
    let learn = |mut m: Memory| {
        m.has_site = has_site;
        if !stated.is_empty() {
            m.subject = Some(package_of(&needs));
            m.needs = needs.clone();
        }
        m
    };

    if has(&text, r"\b(password|passwords|api key|secret key|otp|card number|cvv)\b") {
        return found("safety", reply("Please don’t share passwords, keys or card details here or in a message. When a project needs access to something, it’s arranged separately and securely.", vec![], &[]), keep());
    }

    static OTHER_MONEY: &str = r"(?i)₹|\brs\.?\s*[0-9]|[0-9]\s*(rs|rupees|inr|lakhs?|euros?|eur|pounds|gbp|aed|dirhams?)\b|[€£]\s*[0-9]";
    if has(part, OTHER_MONEY) {
        return found(
            "currency",
            reply(
                format!("Prices are in {CURRENCY}. Your bank or card shows today’s rate for your currency. Websites start from {} and basic AI chatbots from {}.", from("website"), from("basic-chatbot")),
                vec![pricing_link(), link("Get a written quote", "/contact")],
                &[],
            ),
            learn(keep()),
        );
    }
    if let Some(amount) = amount_in(part) {
        if amount >= 10 && !has(&text, r"\b(why|per month|monthly|users?|pages?|includes?|included|domains?|hosting)\b") {
            return found("budget", budget_reply(amount, &stated), Memory { budget: Some(amount), ..learn(keep()) });
        }
    }

    if let Some(comparison) = compare_reply(&text) {
        return found("compare", comparison, keep());
    }

    // "Yes", "let's do it": hand over with what they chose.
    if words <= 5 && has(&text, r"^ (?:(?:ok|okay|great|cool) )?(yes|yeah|yep|yup|sure|go ahead|sounds good|let's (do it|go|start)|lets (do it|go|start)|i'm in|deal|do it)\b") {
        let slug = memory.subject;
        let about = slug.map_or_else(String::new, |s| format!(" for {}", name_of(s)));
        return found(
            "go",
            reply(
                format!("Great. The next step is a short brief{about}: it takes about two minutes, and you’ll get a reply with questions or a written quote. Nothing is agreed until you say yes."),
                vec![slug.map_or_else(|| link("Start a project", "/contact"), brief_link)],
                &[],
            ),
            keep(),
        );
    }
    if words <= 3 && has(&text, r"^ (no|nope|nah|not now|not really)\b") && !has(&text, r"thank") {
        return found("no", reply("No problem. Ask me anything else whenever you like.", vec![], &[]), keep());
    }

    // "What's included?", about the thing asked for or the one being discussed.
    let topic = find_topic(&text);
    let topic_id = topic.as_ref().map(|t| t.0);
    let named = if !stated.is_empty() { Some(package_of(&stated)) } else { topic_id.filter(|id| *id != "leads").and_then(subject_of) };
    if let Some(subject) = named.or(memory.subject) {
        if has(&text, r"\b(included|includes?|inside|what do (i|we) get|do (i|we) get|comes? with|features?)\b") && !has(&text, r"\b(maintenance|hosting|domains?|revisions?)\b") {
            return found("included", included_reply(subject), Memory { subject: Some(subject), ..learn(keep()) });
        }
    }

    // Several services in one price question, or adding to an earlier choice.
    if needs.len() > 1 && (has(&text, PRICE) || adding) && !has(&text, r"\b(maintenance|monthly|per month)\b") {
        let memory = Memory { has_site, needs: needs.clone(), subject: Some(package_of(&needs)), ..keep() };
        return found("estimate", estimate_reply(&needs), memory);
    }
    if stated.is_empty()
        && memory.needs.len() > 1
        && has(&text, r"\b(estimate|total|altogether|everything|all (of )?(it|that|this))\b|\bhow much\b")
        && !has(&text, r"\b(maintenance|monthly|revisions?|per)\b")
        && topic_id.is_none_or(|id| id == "pricing")
    {
        return found("estimate", estimate_reply(&memory.needs), keep());
    }

    // Suggestions: a kind of business, several wishes, or "which one should I get?".
    let advice = has(&text, ADVICE);
    // "How long for a shop?" asks about the time, not for a suggestion.
    let specific = topic_id.is_some_and(|id| ASPECTS.contains(&id)) && !want && !advice;
    let introduces = business.is_some()
        && !specific
        && (want
            || advice
            || (!stated.is_empty() && !has(&text, PRICE))
            || has(&text, r"\b(i|we) (have|run|own|am|are|offer|sell|provide)\b|\bi'm\b|\bmy\b|\bour\b|\bdo you (work|build|make|do|help)\b|\bexperience\b")
            || words <= 3);
    if introduces || (advice && (known.is_some() || !stated.is_empty() || !memory.needs.is_empty())) || (want && needs.len() > 1) {
        let who = business.or(known);
        // Asking again about the same business gets its own suggestion, not just the list of parts.
        let asked: &[&'static str] = if needs.is_empty() { &memory.needs } else { &needs };
        let usual = stated.is_empty() && who.is_some_and(|w| asked.join(",") == w.needs.join(","));
        let wishes: &[&'static str] = if (!stated.is_empty() || advice) && !usual { asked } else { &[] };
        let answer = recommend_reply(who, wishes, has_site);
        let chosen: Vec<&'static str> = if wishes.is_empty() {
            who.map_or(Vec::new(), |w| w.needs.iter().copied().filter(|s| !(has_site && *s == "website")).collect())
        } else {
            wishes.to_vec()
        };
        let subject = if chosen.is_empty() { memory.subject } else { Some(package_of(&chosen)) };
        let memory = Memory { has_site, business: who.map(|w| w.name), needs: chosen, subject, ..keep() };
        return found("recommend", answer, memory);
    }
    if advice && topic_id.is_none_or(|id| id == "pricing" || id == "services") {
        return found(
            "ask",
            reply(
                "Happy to suggest something. What kind of business is it, and what should improve: more enquiries, fewer repeated questions, or less manual work?",
                vec![],
                &["I have a restaurant", "I run an online shop", "I offer a local service"],
            ),
            keep(),
        );
    }

    let (id, mut answer) = topic?;

    // "How much is it?" after talking about something specific.
    if id == "pricing" && stated.is_empty() && words <= 7 && !has(&text, r"\b(prices|pricing|services|list|all|packages?|starting)\b") {
        if let Some(subject) = memory.subject {
            if memory.needs.len() > 1 {
                return found("estimate", estimate_reply(&memory.needs), keep());
            }
            let about = match subject {
                "website" => "website",
                "basic-chatbot" => "chatbot",
                "advanced-chatbot" => "advanced chatbot",
                "lead-setup" => "lead collection",
                "automation" => "automation",
                _ => "combo",
            };
            if let Some((id, answer)) = find_topic(about) {
                return found(id, answer, keep());
            }
        }
    }

    let about = subject_of(id);
    if about.is_some() {
        answer.next = PARTS_NEXT.to_vec();
    }
    let mut memory = if want && !stated.is_empty() { learn(keep()) } else { Memory { has_site, ..keep() } };
    if about.is_some() {
        memory.subject = about;
    }
    found(id, answer, memory)
}

/// A WhatsApp link with the visitor's own words summed up. They still press send themselves.
fn handover(memory: &Memory) -> Option<Link> {
    let number = site::brief_targets().whatsapp?;
    if memory.subject.is_none() && memory.budget.is_none() {
        return None;
    }
    let wants = if !memory.needs.is_empty() {
        Some(list(&memory.needs.iter().map(|s| name_of(s)).collect::<Vec<_>>()))
    } else {
        memory.subject.map(|s| name_of(s).to_string())
    };
    let message: Vec<String> = [
        Some(format!("Hi {},", site::NAME)),
        Some(wants.map_or_else(|| "I’d like to talk about a project.".into(), |w| format!("I’m interested in {w}."))),
        memory.business.map(|b| format!("It’s for {b}.")),
        memory.budget.filter(|b| *b > 0).map(|b| format!("My budget is about {}.", usd(b))),
    ]
    .into_iter()
    .flatten()
    .collect();
    Some(Link { label: "WhatsApp this".into(), href: format!("https://wa.me/{number}?text={}", site::encode(&message.join(" "))), external: true })
}

const MAX_ANSWERS: usize = 3;

/// Keeps the first position of each kind of answer, with the latest text.
fn put(answers: &mut Vec<(&'static str, Reply)>, id: &'static str, reply: Reply) {
    match answers.iter_mut().find(|a| a.0 == id) {
        Some(a) => a.1 = reply,
        None => answers.push((id, reply)),
    }
}

/// Answers a whole message and returns what to remember for the next one.
pub fn converse(input: &str, before: &Memory) -> (Reply, Memory) {
    static HELLO: LazyLock<Regex> = LazyLock::new(|| re(r"(?i)^\s*(hi+|hello|hey|hola|namaste|good (morning|afternoon|evening))( there)?[\s,!.]+(\S+\s+\S)"));
    let mut memory = before.clone();
    let mut missed = 0;
    let mut answers: Vec<(&'static str, Reply)> = Vec::new();
    // "Hello, do you...": the greeting isn't the question.
    let question = HELLO.captures(input).and_then(|c| c.get(4)).map_or(input, |m| &input[m.start()..]);
    let parts = questions(question);
    for part in &parts {
        let Some(found) = respond(part, &memory) else {
            missed += 1;
            continue;
        };
        memory = found.memory;
        if !found.reply.text.is_empty() {
            put(&mut answers, found.id, found.reply);
        }
    }
    if answers.is_empty() && missed == 0 && !parts.is_empty() {
        let reply = reply(
            "Got it. What would you like help with: a chatbot, collecting enquiries, automation, or a redesign?",
            vec![pricing_link()],
            &["What would you suggest?", "What services do you offer?"],
        );
        return (reply, memory);
    }
    // Split too eagerly? Try the message as one question.
    if answers.is_empty() && parts.len() > 1 {
        if let Some(whole) = respond(question, &memory) {
            memory = whole.memory;
            missed = 0;
            put(&mut answers, whole.id, whole.reply);
        }
    }
    let has_id = |answers: &[(&str, Reply)], id| answers.iter().any(|a| a.0 == id);
    // A suggestion already carries its price.
    if has_id(&answers, "recommend") {
        answers.retain(|a| !["estimate", "website", "chatbot"].contains(&a.0));
    }
    // Politeness around a real question isn't a question.
    if answers.len() > 1 {
        answers.retain(|a| !["greeting", "thanks"].contains(&a.0));
    }
    if answers.is_empty() {
        return (fallback(), memory);
    }

    let greeted = has_id(&answers, "greeting");
    let left = missed > 0 && parts.len() > 1 && !greeted;
    answers.truncate(MAX_ANSWERS);
    let many = answers.len() > 1;
    let mut texts: Vec<String> = answers.iter().map(|a| a.1.text.clone()).collect();
    if left {
        texts.push("I couldn’t answer every part of that. For the rest, message the studio directly.".into());
    }
    let next = answers.last().map_or(Vec::new(), |a| a.1.next.clone());

    let offer = handover(&memory);
    let mut candidates: Vec<Link> = answers.into_iter().flat_map(|a| a.1.links.into_iter().take(if many { 2 } else { usize::MAX })).collect();
    if left {
        candidates.extend(fallback().links);
    }
    let base = |href: &str| href.split(['?', '#']).next().unwrap_or("").to_string();
    let mut links: Vec<Link> = Vec::new();
    for candidate in candidates {
        if candidate.label == "WhatsApp" && offer.is_some() {
            continue;
        }
        if !links.iter().any(|l| base(&l.href) == base(&candidate.href)) {
            links.push(candidate);
        }
    }
    links.truncate(if offer.is_some() { 3 } else { 4 });
    if let Some(offer) = offer {
        if !greeted {
            links.push(offer);
        }
    }
    (Reply { text: texts.join("\n\n"), links, next }, memory)
}
