//! Services, pricing, about, contact, experiments and "page not found".

use super::shared::{combo_offer, contact_cta, faq_section, process, Cta};
use crate::ui::{self, price_tag, Button, Variant};
use maud::{html, Markup};
use site_core::brief;
use site_core::pricing::{self, plans, Price, ADD_ONS, CHATBOT_PLAN_NOTE, EXTERNAL_COSTS};
use site_core::services::{faq, faq_items, services, Service, CAPABILITIES};
use site_core::site;

const LIST: &str = "mt-5 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-3.5";

fn quote_label(price: Price) -> &'static str {
    if matches!(price, Price::Range { .. }) { "Get started" } else { "Ask for a quote" }
}

pub fn services_page() -> Markup {
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("Services", "What I can build for you.", "AI website development, AI chatbots and automation. Each one is planned around what your business actually needs, with a written quote before anything starts.", Some(html! {
                (Button::new("/contact").arrow().render(html! { "Start a project" }))
                (Button::new("/pricing").secondary().render(html! { "See pricing" }))
            })))
            @for (i, service) in services().iter().enumerate() {
                (ui::section(if i % 2 == 0 { "base" } else { "alt" }, Some(service.slug), Some(&format!("{}-title", service.slug)), "section-y", html! {
                    div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-16" {
                        (ui::reveal("div", 0.0, "lg:col-span-6", html! {
                            p class="eyebrow" { (service.index) " · Service" }
                            h2 id=(format!("{}-title", service.slug)) class="title-lg mt-4" { (service.title) }
                            p class="prose-copy mt-5" { (service.description) }
                            p class="mt-6 border-l-2 border-ember pl-4 text-[0.975rem] leading-relaxed" {
                                span class="font-semibold" { "Best for: " }
                                span class="muted" { (service.best_for) }
                            }
                            @if let Some((slug, label)) = service.example {
                                a href=(format!("/work/{slug}")) class="mt-6 inline-block text-[0.95rem] font-semibold accent underline-offset-4 hover:underline" { (label) " →" }
                            }
                        }))
                        (ui::reveal("div", 0.08, "lg:col-span-5 lg:col-start-8", html! {
                            div class="flex flex-col gap-8" {
                                @for list in service.lists {
                                    div {
                                        h3 class="eyebrow" { (list.title) }
                                        (ui::check_list(list.items, LIST, "text-[0.975rem] font-medium"))
                                    }
                                }
                            }
                            div class="mt-8 flex flex-wrap items-center justify-between gap-5" {
                                (price_tag(service.price(), false, false))
                                (Button::new(&format!("/contact?package={}#brief", service.slug)).class("h-11 px-5").render(html! {
                                    (quote_label(service.price())) span class="sr-only" { ": " (service.title) }
                                }))
                            }
                            ul class="muted mt-6 flex flex-col gap-2 text-sm leading-relaxed" {
                                @for note in &service.notes { li { (note) } }
                            }
                        }))
                    }
                }))
            }
            (combo_offer())
            (process(Some("No promises of guaranteed sales or rankings: a website can’t honestly offer that. What you get is careful design, clean code and a clear description of what has been built."), "base"))
            (faq_section("alt", &faq(), "Questions clients ask"))
            (contact_cta(Cta::default()))
        }
    }
}

fn service_card(service: &Service) -> Markup {
    let id = format!("price-{}", service.slug);
    html! {
        article aria-labelledby=(id) class="flex h-full flex-col rounded-xl border border-line p-6 sm:p-7 xl:row-span-5 xl:grid xl:grid-rows-subgrid xl:gap-0" {
            div {
                p aria-hidden="true" class="muted font-mono text-xs tracking-[0.14em]" { (service.index) }
                h3 id=(id) class="mt-3 text-lg font-semibold tracking-tight" { (service.name) }
                p class="muted mt-2 text-[0.95rem] leading-relaxed" { (service.summary) }
            }
            div class="mt-6 flex items-end" { (price_tag(service.price(), true, false)) }
            (Button::new(&format!("/contact?package={}#brief", service.slug)).secondary().class("mt-6 w-full").render(html! {
                (quote_label(service.price())) span class="sr-only" { ": " (service.name) }
            }))
            div class="mt-7 flex flex-col gap-6 border-t pt-6 rule" {
                @for list in service.lists {
                    div {
                        h4 class="text-sm font-semibold" { (list.title) }
                        (ui::check_list(list.items, "mt-3 flex flex-col gap-2.5", "text-[0.925rem]"))
                    }
                }
                @if service.lists.is_empty() { p class="text-[0.925rem] leading-relaxed" { (service.description) } }
            }
            ul class="muted mt-7 flex flex-col gap-2 text-sm leading-relaxed" {
                @for note in &service.notes { li { (note) } }
            }
        }
    }
}

fn maintenance_plans() -> Markup {
    ui::section("alt", Some("maintenance"), Some("plans-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8", html! {
                div class="lg:col-span-7" {
                    p class="eyebrow" { "After launch" }
                    h2 id="plans-title" class="title-lg mt-5" { "Maintenance plans" }
                }
                p class="prose-copy lg:col-span-5" { "Every website includes 1 free month of maintenance after completion. After that, a plan is optional. Plans cover small, ongoing work, never unlimited development." }
            }))
            ul class="mt-14 grid gap-5 md:grid-cols-3 lg:mt-16" {
                @for (i, plan) in plans().iter().enumerate() {
                    (ui::reveal("li", i as f64 * 0.06, "flex flex-col rounded-xl border border-line bg-raised p-6 sm:p-7", html! {
                        p class="muted font-mono text-xs uppercase tracking-[0.14em]" { "For " (plan.for_) }
                        h3 class="mt-3 text-lg font-semibold tracking-tight" { (plan.name) }
                        div class="mt-5" { (price_tag(plan.price, true, false)) }
                        h4 class="mt-7 border-t pt-6 text-sm font-semibold rule" { "May include" }
                        (ui::check_list(plan.coverage, "mt-3 flex flex-col gap-2.5", "text-[0.925rem]"))
                        ul class="muted mt-auto flex flex-col gap-2 pt-7 text-sm leading-relaxed" {
                            @for note in &plan.notes { li { (note) } }
                        }
                    }))
                }
            }
            (ui::reveal("div", 0.0, "mt-8", html! {
                p class="max-w-3xl border-l-2 border-ember pl-4 text-[0.975rem] leading-relaxed" { (CHATBOT_PLAN_NOTE) }
            }))
        }
    })
}

pub fn pricing_description() -> String {
    format!(
        "Starting prices for AI website development ({}), basic AI chatbots ({}), advanced chatbots and automation, plus maintenance plans and add-ons.",
        pricing::format_price(pricing::WEBSITE),
        pricing::format_price(pricing::BASIC_CHATBOT)
    )
}

pub fn pricing_page() -> Markup {
    let questions = faq_items(&["cost", "revisions", "external", "maintenance", "combo", "ownership", "time"]);
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("Pricing", "Simple pricing, agreed up front.", pricing::PROMISE, Some(html! {
                (Button::new("/contact").arrow().render(html! { "Ask for a quote" }))
            })))
            (ui::section("base", None, Some("services-title"), "section-y", html! {
                div class="wrap" {
                    h2 id="services-title" class="sr-only" { "Services" }
                    ul class="grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-y-0" {
                        // Row gaps would open up inside the subgrid cards, so the second row uses a margin.
                        @for (i, service) in services().iter().enumerate() {
                            (ui::reveal("li", (i % 3) as f64 * 0.06, &format!("xl:row-span-5 xl:grid xl:grid-rows-subgrid {}", if i >= 3 { "xl:mt-5" } else { "" }), service_card(service)))
                        }
                    }
                }
            }))
            (combo_offer())
            (maintenance_plans())
            (ui::section("base", None, Some("extras-title"), "section-y", html! {
                div class="wrap grid gap-16 lg:grid-cols-12 lg:gap-16" {
                    div class="lg:col-span-7" {
                        (ui::reveal("div", 0.0, "", html! {
                            p class="eyebrow" { "Add-ons" }
                            h2 id="extras-title" class="title-lg mt-5" { "Optional extras" }
                            p class="prose-copy mt-4" { "Added only when you ask for them, and never included in a service automatically." }
                        }))
                        ul class="mt-10 border-t-2 border-fg" {
                            @for (i, add_on) in ADD_ONS.iter().enumerate() {
                                (ui::reveal("li", i as f64 * 0.05, "grid gap-3 border-b py-6 rule sm:grid-cols-[1fr_auto] sm:gap-x-10", html! {
                                    h3 class="text-lg font-semibold tracking-tight" { (add_on.name) }
                                    div class="sm:row-span-2" { (price_tag(add_on.price, false, true)) }
                                    p class="muted max-w-xl text-[0.975rem] leading-relaxed" { (add_on.text) }
                                }))
                            }
                        }
                    }
                    (ui::reveal("div", 0.08, "lg:col-span-4 lg:col-start-9", html! {
                        div class="rounded-xl border border-line bg-raised p-6 sm:p-7" {
                            h2 class="text-lg font-semibold tracking-tight" { "Paid separately" }
                            p class="muted mt-2 text-[0.95rem] leading-relaxed" { "Not part of any development fee, unless your quote expressly includes them. I tell you which ones apply before we start." }
                            ul class="mt-5 flex flex-col gap-2.5 border-t pt-5 rule" {
                                @for cost in EXTERNAL_COSTS {
                                    li class="flex gap-2.5 text-[0.925rem] leading-snug" {
                                        span aria-hidden="true" class="mt-[0.55em] h-0.5 w-3 shrink-0 bg-[var(--muted)]" {}
                                        (cost)
                                    }
                                }
                            }
                        }
                    }))
                }
            }))
            (faq_section("alt", &questions, "Pricing questions"))
            (contact_cta(Cta {
                title: "Not sure what you need?",
                text: "Describe your project and I’ll suggest the right starting point, with a written quote. No obligation.",
                secondary: ("/services", "See services"),
                ..Cta::default()
            }))
        }
    }
}

pub fn about_description() -> String {
    format!("{} is a one-person studio that designs and builds websites, AI chatbots and automations for small businesses.", site::NAME)
}

const PRINCIPLES: &[(&str, &str, &str)] = &[
    ("01", "Clarity before decoration", "Every page needs a reason: who it is for, what it says, and what the visitor should do next. Visual ambition supports that — it never obscures it."),
    ("02", "Design and engineering together", "Layout, typography, motion and code are decided as one piece of work, so the finished site holds together under real content and real devices."),
    ("03", "Say only what is true", "Case studies describe what was actually built, with real screenshots. No invented numbers, no inflated claims, no fake reviews."),
];

fn capabilities() -> Markup {
    ui::section("alt", None, Some("capabilities-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "", html! {
                p class="eyebrow" { "Capabilities" }
                h2 id="capabilities-title" class="title-lg mt-4 max-w-xl" { "Tools I work with" }
            }))
            div class="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3" {
                @for (i, (title, items)) in CAPABILITIES.iter().enumerate() {
                    (ui::reveal("div", i as f64 * 0.08, "border-t-2 border-fg pt-6", html! {
                        h3 class="title-md" { (title) }
                        ul class="mt-5 flex flex-col gap-2.5" {
                            @for item in items.iter() {
                                li class="flex items-center gap-3 text-[0.975rem] font-medium" {
                                    span aria-hidden="true" class="size-1.5 shrink-0 bg-ember" {}
                                    (item)
                                }
                            }
                        }
                    }))
                }
            }
            (ui::reveal("div", 0.0, "mt-10 flex items-center gap-3 border-t rule pt-6 text-[0.975rem] font-semibold", html! {
                span aria-hidden="true" class="size-1.5 shrink-0 bg-ember" {}
                "And more"
            }))
        }
    })
}

pub fn about_page() -> Markup {
    let intro = format!("{} designs and builds websites, AI chatbots and automations for small businesses. One person handles every project, from the first conversation to launch day and the support after it, so you always talk to the one who builds it.", site::NAME);
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("About", "A one-person studio.", &intro, Some(html! {
                (Button::new("/contact").arrow().render(html! { "Start a project" }))
                (Button::new("/work").secondary().render(html! { "See my work" }))
            })))
            (ui::section("base", None, Some("approach-title"), "section-y", html! {
                div class="wrap grid gap-10 lg:grid-cols-12 lg:gap-16" {
                    (ui::reveal("div", 0.0, "lg:col-span-4", html! {
                        p class="eyebrow" { "Approach" }
                        h2 id="approach-title" class="title-lg mt-4" { "How I think about the work" }
                    }))
                    ol class="lg:col-span-8" {
                        @for (i, (index, title, text)) in PRINCIPLES.iter().enumerate() {
                            (ui::reveal("li", i as f64 * 0.06, "grid gap-4 border-t rule py-8 first:pt-0 first:border-t-0 sm:grid-cols-[4rem_1fr] sm:gap-6", html! {
                                p class="font-mono text-sm font-medium accent" { (index) }
                                div {
                                    h3 class="title-md" { (title) }
                                    p class="prose-copy mt-3" { (text) }
                                }
                            }))
                        }
                    }
                }
            }))
            (capabilities())
            (contact_cta(Cta::default()))
        }
    }
}

const CHIP: &str = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-[0.925rem] font-semibold transition-colors hover:border-fg peer-checked:border-fg peer-checked:bg-fg peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember";
const FIELD: &str = "w-full rounded-lg border border-line bg-surface px-4 text-base text-fg placeholder:text-muted focus-visible:border-fg";

/// A group of chips: several can be picked (checkboxes) or one (radios).
fn choices(legend: &str, name: &str, options: &[(&str, &str, &str)], multiple: bool) -> Markup {
    html! {
        fieldset {
            legend class="text-[0.95rem] font-bold" {
                (legend)
                @if multiple { span class="muted font-medium" { " · choose all that apply" } }
            }
            div class="mt-3 flex flex-wrap gap-2.5" {
                @for (value, label, note) in options {
                    label {
                        input type=(if multiple { "checkbox" } else { "radio" }) name=(name) value=(value) class="peer sr-only";
                        span class=(CHIP) {
                            (label)
                            @if !note.is_empty() { span class="font-medium" { "· " (note) } }
                        }
                    }
                }
            }
        }
    }
}

/// The project brief. It opens in the visitor's own email or WhatsApp (web/src/brief.rs).
fn brief_form() -> Markup {
    let targets = site::brief_targets();
    let needs = brief::needs();
    let need_options: Vec<(&str, &str, &str)> = needs.iter().map(|n| (n.value, n.label, n.note.as_str())).collect();
    let plain = |values: &'static [&'static str]| values.iter().map(|v| (*v, *v, "")).collect::<Vec<_>>();
    let label = |id: &str, text: &str| html! { label for=(id) class="text-[0.95rem] font-bold" { (text) } };
    html! {
        form novalidate data-brief data-email=[targets.email] data-whatsapp=[targets.whatsapp.as_deref()] class="flex flex-col gap-9" {
            (choices("What do you need?", "need", &need_options, true))
            (choices("Budget (USD)", "budget", &plain(brief::BUDGETS), true))
            (choices("Timeline", "timeline", &plain(brief::TIMELINES), false))
            div class="grid gap-6 sm:grid-cols-2" {
                div {
                    (label("brief-name", "Your name"))
                    div class="mt-2.5" { input id="brief-name" type="text" autocomplete="name" maxlength=(brief::NAME_LIMIT) class={(FIELD) " h-12"}; }
                }
                div {
                    (label("brief-business", "Business or website"))
                    div class="mt-2.5" { input id="brief-business" type="text" autocomplete="organization" maxlength=(brief::BUSINESS_LIMIT) placeholder="Optional" class={(FIELD) " h-12"}; }
                }
            }
            div {
                (label("brief-message", "About your project"))
                p id="brief-message-hint" class="mt-1 text-sm text-muted" { "What does your business do, who are your customers, and what should the site help with?" }
                div class="mt-2.5" {
                    textarea id="brief-message" required rows="6" maxlength=(brief::MESSAGE_LIMIT) aria-describedby="brief-message-hint" class={(FIELD) " min-h-40 resize-y py-3 leading-relaxed "} {}
                    div class="mt-2 flex items-start justify-between gap-4" {
                        p id="brief-message-error" hidden class="border-l-4 border-ember pl-3 text-sm font-semibold text-fg" {}
                        span data-spacer {}
                        p class="shrink-0 text-xs text-muted" aria-hidden="true" { span data-count { "0" } " / " (brief::MESSAGE_LIMIT) }
                    }
                }
            }
            @if targets.email.is_some() || targets.whatsapp.is_some() {
                div class="flex flex-col gap-4" {
                    noscript {
                        p class="border-l-4 border-ember bg-raised px-4 py-3 text-[0.95rem] leading-relaxed" { "This form needs JavaScript to open your email or WhatsApp. You can also use the contact details on this page." }
                    }
                    div data-requires-js class="flex flex-wrap gap-3" {
                        @if targets.email.is_some() {
                            button type="submit" name="channel" value="email" class=(ui::button_classes(Variant::Primary, "")) { "Send by email" }
                        }
                        @if targets.whatsapp.is_some() {
                            button type="submit" name="channel" value="whatsapp" class=(ui::button_classes(if targets.email.is_some() { Variant::Secondary } else { Variant::Primary }, "")) { "Send on WhatsApp" }
                        }
                    }
                    p class="text-sm leading-relaxed text-muted" { "Nothing is stored on this site. Your brief opens in your own email or WhatsApp, ready to send." }
                }
            } @else {
                p class="border-l-4 border-ember bg-raised px-4 py-3 text-[0.95rem] leading-relaxed" { "The contact details for this form are being set up. Please check back soon." }
            }
            div role="status" aria-live="polite" {
                div data-sent hidden class="rounded-lg border border-line bg-raised p-5" {
                    p data-sent-title class="font-bold" {}
                    p class="mt-2 text-[0.95rem] leading-relaxed text-muted" {
                        "Nothing opened? Copy the brief and send it"
                        @if let Some(email) = targets.email { " to " (email) }
                        @if targets.email.is_some() && targets.whatsapp.is_some() { " or" }
                        @if let Some(number) = &targets.whatsapp_display { " on WhatsApp to " (number) }
                        "."
                    }
                    button type="button" data-copy class=(ui::button_classes(Variant::Secondary, "mt-4 h-11 px-5")) { "Copy the brief" }
                }
            }
        }
    }
}

const NEXT_STEPS: &[(&str, &str)] = &[
    ("I read your brief", "And reply personally, usually with a few questions about your business."),
    ("You get a written quote", "Scope, price and an estimated timeline in writing, so you know exactly what you’re agreeing to."),
    ("Work starts when you say yes", "Not before. If the quote isn’t right for you, there’s no obligation."),
];

pub fn contact_page() -> Markup {
    let channels = site::contact_channels();
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("Contact", "Start a project.", "Tell me what you need. It takes about two minutes, and your brief opens in your own email or WhatsApp, ready to send.", None))
            (ui::section("base", None, Some("brief-title"), "section-y", html! {
                div class="wrap grid gap-16 lg:grid-cols-12 lg:gap-16" {
                    div id="brief" class="lg:col-span-7" {
                        h2 id="brief-title" class="title-md" { "Your project brief" }
                        p class="muted mt-2 text-[0.975rem]" { "Only the description is required. Everything else helps me reply with a useful answer." }
                        div class="mt-9" { (brief_form()) }
                    }
                    aside aria-label="What happens next" class="lg:col-span-4 lg:col-start-9" {
                        div class="lg:sticky lg:top-28" {
                            p class="eyebrow" { "What happens next" }
                            ol class="mt-6 border-t rule" {
                                @for (i, (title, text)) in NEXT_STEPS.iter().enumerate() {
                                    li class="grid grid-cols-[2.5rem_1fr] gap-2 border-b py-5 rule" {
                                        span class="font-mono text-sm font-medium accent" { "0" (i + 1) }
                                        span {
                                            span class="block font-bold" { (title) }
                                            span class="muted mt-1 block text-[0.95rem] leading-relaxed" { (text) }
                                        }
                                    }
                                }
                            }
                            @if !channels.is_empty() {
                                div class="mt-10" {
                                    p class="eyebrow" { "Prefer to message directly?" }
                                    ul class="mt-4 flex flex-col gap-2" {
                                        @for c in &channels {
                                            li {
                                                (ui::channel_link(&c.href, "group flex items-baseline justify-between gap-4 border-b py-3 rule", html! {
                                                    span class="font-mono text-xs font-medium uppercase tracking-[0.12em] muted" { (c.label) }
                                                    span class="font-bold underline-offset-4 decoration-2 decoration-ember [overflow-wrap:anywhere] group-hover:underline" { (c.display) }
                                                }))
                                            }
                                        }
                                    }
                                }
                            }
                            div data-requires-js class="mt-10 rounded-xl border border-line bg-raised p-6" {
                                p class="font-bold" { "A quick question first?" }
                                p class="muted mt-2 text-[0.95rem] leading-relaxed" { "Prices, timelines and how projects work, answered instantly." }
                                (ui::assistant_trigger(Variant::Secondary, "mt-5 h-11 px-5", "Ask the site assistant"))
                            }
                        }
                    }
                }
            }))
        }
    }
}

fn lab(tone: &str, index: &str, category: &str, title: &str, note: &str, demo: Markup) -> Markup {
    let id = format!("lab-{index}");
    ui::section(tone, None, Some(&id), "section-y", html! {
        div class="wrap grid gap-10 lg:grid-cols-12 lg:gap-16" {
            (ui::reveal("div", 0.0, "lg:col-span-4", html! {
                p class="eyebrow" { (index) " · " (category) }
                h2 id=(id) class="title-lg mt-4" { (title) }
                p class="prose-copy mt-4" { (note) }
            }))
            (ui::reveal("div", 0.08, "lg:col-span-8", demo))
        }
    })
}

const MOVE: &str = "grid size-9 cursor-pointer place-items-center rounded-md bg-fg text-surface transition-colors duration-200 hover:bg-ember hover:text-ink disabled:cursor-not-allowed disabled:bg-line disabled:text-muted";

fn reorder_list() -> Markup {
    let items = ["Brief", "Design", "Build", "Launch"];
    html! {
        ol aria-label="Reorderable list" data-reorder class="flex flex-col gap-3" {
            @for (i, item) in items.iter().enumerate() {
                li data-item=(item) class="flex cursor-grab touch-none select-none items-center justify-between gap-4 rounded-lg border border-line bg-raised px-5 py-4 text-fg active:cursor-grabbing" {
                    span class="text-lg font-semibold tracking-tight" {
                        span data-number class="mr-3 font-mono text-xs font-medium text-muted" { (format!("{:02}", i + 1)) }
                        (item)
                    }
                    span class="flex gap-2" {
                        @for (direction, turn, disabled) in [("up", "-rotate-90", i == 0), ("down", "rotate-90", i + 1 == items.len())] {
                            button type="button" data-move=(direction) disabled[disabled] aria-label=(format!("Move {item} {direction}")) class=(MOVE) {
                                svg viewBox="0 0 16 16" class={"size-4 " (turn)} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" { path d="M2.5 8h10.5M9 4l4 4-4 4" {} }
                            }
                        }
                    }
                }
            }
        }
    }
}

pub fn experiments_page() -> Markup {
    let words = "Move your mouse across me.";
    let spot = "absolute inset-0 grid place-items-center p-8 text-center text-[clamp(1.75rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight";
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("Experiments", "Interface experiments.", "Small interface ideas, built and kept honest: every one works with a keyboard, respects reduced motion, and never hides content behind an effect.", None))
            (lab("base", "01", "Buttons", "Magnetic button", "The button drifts toward your mouse and springs back. Keyboard and touch use it as a normal link.", html! {
                div class="flex min-h-56 items-center justify-center rounded-xl border border-line bg-raised" {
                    div class="inline-block p-8" data-magnetic {
                        div data-parallax { (Button::new("/contact").arrow().render(html! { "Start a project" })) }
                    }
                }
            }))
            (lab("alt", "02", "Text", "Rolling labels", "Hover or focus a link and its label rolls up while a copy slides in. Screen readers hear it once.", html! {
                ul class="flex flex-col border-t rule" {
                    @for label in ["Websites", "AI chatbots", "Automation", "Say hello"] {
                        li class="border-b rule" {
                            a href="/contact" class="roll-host flex items-center justify-between py-5 text-[clamp(1.5rem,3.5vw,2.5rem)] font-semibold leading-none tracking-tight transition-colors duration-200 hover:text-muted" {
                                span class="roll" { span { (label) } span aria-hidden="true" { (label) } }
                                span aria-hidden="true" class="text-2xl" { "→" }
                            }
                        }
                    }
                }
            }))
            (lab("base", "03", "Cards", "Tilt card", "A card that leans toward the pointer, with a marker that slides the other way.", html! {
                div class="[perspective:1000px]" data-tilt {
                    div data-parallax data-band="alt" style="transform-style:preserve-3d" class="band relative overflow-hidden rounded-xl p-8 sm:p-10" {
                        span aria-hidden="true" data-parallax class="absolute right-8 top-8 size-14 bg-ember" {}
                        p class="eyebrow relative" { "Hover me" }
                        p class="relative mt-16 max-w-xs text-3xl font-semibold leading-tight tracking-tight sm:text-4xl" { "Cards that lean toward you." }
                    }
                }
            }))
            (lab("alt", "04", "Effects", "Hover mask reveal", "A second layer shows through a circle that follows your mouse. Touch and keyboard users just read the text.", html! {
                div data-spotlight class="relative min-h-64 overflow-hidden rounded-xl border border-line bg-raised text-fg sm:min-h-80" {
                    p class=(spot) { (words) }
                    p aria-hidden="true" class={(spot) " bg-ember text-ink"} style="clip-path:circle(140px at -300px -300px)" { (words) }
                }
            }))
            (lab("base", "05", "Interactive", "Drag to reorder", "Drag a row, or use its arrow buttons. The starting order is my usual process.", reorder_list()))
        }
    }
}

pub fn not_found() -> Markup {
    html! {
        main id="main" class="flex flex-1 flex-col" {
            (ui::section("alt", None, None, "flex flex-1 items-center", html! {
                div class="wrap py-24 sm:py-32" {
                    p class="eyebrow" { "404 — Page not found" }
                    h1 class="title-xl mt-5 max-w-2xl" { "This page doesn’t exist." }
                    p class="lead mt-6" { "The link may be broken or the page may have moved. Head back to the start, or browse the work." }
                    div class="mt-9 flex flex-wrap items-center gap-3" {
                        (Button::new("/").arrow().render(html! { "Back to home" }))
                        (Button::new("/work").secondary().render(html! { "View work" }))
                    }
                }
            }))
        }
    }
}
