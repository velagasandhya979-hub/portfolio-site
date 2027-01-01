//! Sections used on several pages.

use crate::ui::{self, Button, Variant};
use maud::{html, Markup};
use site_core::pricing::combo;
use site_core::services::{Faq, PROCESS_STEPS};

/// How We Work: seven connected stages, filled in as you scroll.
pub fn process(note: Option<&str>, tone: &str) -> Markup {
    ui::section(tone, Some("how-we-work"), Some("process-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8", html! {
                div class="lg:col-span-7" {
                    p class="eyebrow" { "Process" }
                    h2 id="process-title" class="title-lg mt-5" { "How We Work" }
                }
                p class="prose-copy lg:col-span-5" { "Seven stages, from the first conversation to support after launch. You always know what happens next, and nothing is built until you have agreed the plan." }
            }))
            div class="how-diagram relative mt-16 lg:mt-20" data-process {
                // The line runs through the centre of every node.
                div data-track aria-hidden="true" class="absolute bottom-0 left-[1.1875rem] top-5 w-0.5 bg-[var(--rule)] xl:inset-x-0 xl:bottom-auto xl:top-[1.1875rem] xl:h-0.5 xl:w-auto" {
                    span class="how-fill absolute inset-0 bg-[var(--pixel)]" {}
                }
                ol class="relative grid gap-10 sm:gap-12 xl:grid-cols-7 xl:gap-5" {
                    @for (i, (index, title, text)) in PROCESS_STEPS.iter().enumerate() {
                        li class="grid grid-cols-[2.5rem_1fr] content-start gap-x-5 sm:grid-cols-[2.5rem_11rem_1fr] sm:gap-x-8 xl:grid-cols-1 xl:gap-x-0" {
                            span data-node aria-hidden="true" class="how-node grid size-10 place-items-center border-2 border-[var(--fg)] font-mono text-[0.8125rem] font-medium" { (index) }
                            h3 class="title-md self-center sm:self-start sm:pt-1.5 xl:mt-6 xl:pt-0" {
                                span class="sr-only" { "Step " (i + 1) ": " }
                                (title)
                            }
                            p class="muted col-start-2 mt-2 max-w-[32rem] text-[0.975rem] leading-relaxed sm:col-start-3 sm:mt-0 sm:pt-2 xl:col-start-1 xl:mt-3 xl:pt-0 xl:text-[0.9375rem]" { (text) }
                        }
                    }
                }
            }
            @if let Some(note) = note {
                p class="muted mt-14 max-w-2xl text-[0.975rem] leading-relaxed" { (note) }
            }
        }
    })
}

pub fn faq_section(tone: &str, items: &[Faq], title: &str) -> Markup {
    let pairs: Vec<(&str, &str)> = items.iter().map(|f| (f.q, f.a.as_str())).collect();
    ui::section(tone, None, Some("faq-title"), "section-y", html! {
        div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-16" {
            div class="lg:col-span-4" {
                div class="lg:sticky lg:top-28" {
                    (ui::reveal("div", 0.0, "", html! {
                        p class="eyebrow" { "FAQ" }
                        h2 id="faq-title" class="title-lg mt-4" { (title) }
                        p class="prose-copy mt-4" { "What people usually ask before they start a project." }
                    }))
                    (ui::reveal("div", 0.08, "", html! {
                        div data-band="base" class="band mt-8 rounded-xl border border-line p-6" {
                            p class="font-semibold" { "Still have a question?" }
                            p class="muted mt-2 text-[0.95rem] leading-relaxed" { "Get an instant answer from the site assistant, or send me a message and I’ll reply myself." }
                            div class="mt-5 flex flex-wrap gap-3" {
                                (ui::assistant_trigger(Variant::Secondary, "h-11 px-5", "Ask a question"))
                                (Button::new("/contact").class("h-11 px-5").render(html! { "Contact" }))
                            }
                        }
                    }))
                }
            }
            (ui::reveal("div", 0.08, "lg:col-span-8", ui::accordion(&pairs)))
        }
    })
}

pub struct Cta<'a> {
    pub title: &'a str,
    pub text: &'a str,
    pub href: &'a str,
    /// The second button: (address, label).
    pub secondary: (&'a str, &'a str),
}

impl Default for Cta<'_> {
    fn default() -> Self {
        Cta {
            title: "Have a project in mind?",
            text: "Tell me about it in two minutes. You’ll get a reply with questions or a written quote, and nothing is agreed until you say yes.",
            href: "/contact",
            secondary: ("/pricing", "See pricing"),
        }
    }
}

pub fn contact_cta(cta: Cta) -> Markup {
    ui::section("ember", None, Some("cta-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end", html! {
                div {
                    h2 id="cta-title" class="title-lg max-w-2xl" { (cta.title) }
                    p class="lead mt-4" { (cta.text) }
                }
                div class="flex shrink-0 flex-wrap gap-3" {
                    (Button::new(cta.href).arrow().render(html! { "Start a project" }))
                    (Button::new(cta.secondary.0).secondary().render(html! { (cta.secondary.1) }))
                }
            }))
        }
    })
}

/// The special combo offer. No end date, old price or "save X%": none has been set.
pub fn combo_offer() -> Markup {
    let row_list = "mt-5 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-3.5";
    ui::section("alt", Some("combo"), Some("combo-title"), "section-y border-t-4 border-ember", html! {
        div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-16" {
            (ui::reveal("div", 0.0, "lg:col-span-5", html! {
                p class="inline-flex bg-ember px-2.5 py-1.5 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.14em] text-ink" { (combo::LABEL) }
                h2 id="combo-title" class="title-lg mt-6" { "Special combo offer" }
                p class="mt-3 text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-[-0.02em]" { (combo::TITLE) }
                p class="lead mt-5" { (combo::SUMMARY) }
                p class="mt-10 text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] font-semibold leading-none tracking-[-0.04em]" {
                    span class="text-accent" { (combo::price()) }
                }
                p class="muted mt-3 text-[0.95rem]" { "Added to the price agreed for your website." }
                div class="mt-10" { (Button::new(&format!("/contact?package={}#brief", combo::SLUG)).arrow().render(html! { "Ask about the combo" })) }
            }))
            (ui::reveal("div", 0.08, "grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7 lg:pt-14", html! {
                div {
                    h3 class="eyebrow" { "Includes" }
                    (ui::check_list(combo::INCLUDES, row_list, "text-[0.975rem] font-semibold"))
                }
                div {
                    h3 class="eyebrow" { "Not included" }
                    ul class="mt-5 border-t rule" {
                        @for item in combo::EXCLUDES {
                            li class="flex gap-2.5 border-b py-3.5 text-[0.975rem] leading-snug rule" {
                                span aria-hidden="true" class="mt-[0.55em] h-0.5 w-3 shrink-0 bg-[var(--muted)]" {}
                                (item)
                            }
                        }
                    }
                }
            }))
        }
    })
}
