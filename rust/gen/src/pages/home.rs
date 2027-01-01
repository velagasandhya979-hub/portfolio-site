//! The home page: hero, the 3D film, process, work, services, chatbot, questions.

use super::shared::{contact_cta, faq_section, process, Cta};
use crate::pictures::srcset;
use crate::ui::{self, Button};
use maud::{html, Markup};
use site_core::pricing::combo;
use site_core::projects::{project, PROJECTS};
use site_core::services::{faq_items, services};
use site_core::site;

fn hero() -> Markup {
    // "Build. Automate. Grow." with each full stop drawn as an ember pixel.
    let words: Vec<&str> = site::TAGLINE.split(' ').map(|w| w.strip_suffix('.').unwrap_or(w)).collect();
    ui::section("base", None, Some("hero-title"), "overflow-hidden", html! {
        // The canvas that draws the name as flowing pixels (web/src/name.rs).
        canvas data-name aria-hidden="true" class="pointer-events-none absolute inset-0 -z-1 size-full" {}
        div class="wrap flex min-h-[calc(100svh-4.5rem)] flex-col lg:min-h-[min(calc(100svh-4.5rem),62rem)]" {
            div class="flex flex-1 flex-col pb-12 pt-12 min-[60rem]:justify-center min-[60rem]:py-16" {
                h1 id="hero-title" {
                    span class="sr-only" { (site::NAME) }
                    span aria-hidden="true" data-particle-text class="hero-name block" {
                        span class="block w-fit" { "PIXEL" }
                        span class="block w-fit" { "STUDIOS" }
                    }
                }
                div data-film-hero class="mt-8 w-fit max-w-[36rem] sm:mt-10" {
                    p class="title-md rise" style="--d:200ms" {
                        @for (i, word) in words.iter().enumerate() {
                            span {
                                (word)
                                span class="sr-only" { "." }
                                span aria-hidden="true" class="ml-[0.08em] inline-block size-[0.22em] bg-ember" {}
                                @if i + 1 < words.len() { " " }
                            }
                        }
                    }
                    p class="lead rise mt-3" style="--d:280ms" { (site::PITCH) }
                    div class="rise mt-9 flex flex-wrap gap-3" style="--d:360ms" {
                        (Button::new("/contact").arrow().render(html! { "Start a project" }))
                        (Button::new("#work").secondary().render(html! { "See my work" }))
                    }
                    div class="rise mt-7 flex w-fit items-center gap-10 font-mono text-xs uppercase tracking-[0.14em] min-[60rem]:absolute min-[60rem]:bottom-7 min-[60rem]:mt-0" style="--d:480ms" {
                        @if site::AVAILABLE {
                            p class="flex items-center gap-3" {
                                span aria-hidden="true" class="pulse-pixel size-2 bg-ember" {}
                                "Taking new projects"
                            }
                        } @else {
                            p class="muted" { (site::TAGLINE) }
                        }
                        a href="#how-we-work" class="hidden items-center gap-3 rounded-sm sm:flex" {
                            "Scroll"
                            span aria-hidden="true" class="scroll-cue relative block h-5 w-2 overflow-hidden" {
                                span class="absolute left-0 top-0 block size-2 bg-[var(--pixel)]" {}
                            }
                        }
                    }
                }
            }
        }
    })
}

struct Still {
    src: &'static str,
    width: u32,
    height: u32,
}

const SHOP: Still = Still { src: "/work/sandya-silks/home.webp", width: 2000, height: 1250 };
const COLLECTIONS: Still = Still { src: "/work/sandya-silks/collections.webp", width: 2000, height: 1250 };
const SHOP_PHONE: Still = Still { src: "/work/sandya-silks/mobile-home.webp", width: 780, height: 1460 };
const CHAT: Still = Still { src: "/work/chandra-estates/assistant.webp", width: 2000, height: 1250 };

/// One chapter of the film: words beside the 3D object. The words stick while the film plays.
fn chapter(word: &str, title: &str, text: &str, still: Option<&Still>, extra: Option<Markup>) -> Markup {
    html! {
        section data-band="base" data-chapter class="band-section film-chapter" {
            div class="film-words wrap" {
                div class="film-copy" {
                    p class="eyebrow" { (word) }
                    h2 class="film-title mt-5" { (title) }
                    p class="lead mt-5" { (text) }
                    @if let Some(extra) = extra { (extra) }
                }
                @if let Some(still) = still {
                    div data-film-still aria-hidden="true" class="film-still" {
                        img src=(still.src) srcset=(srcset(still.src, still.width, still.height)) sizes="(min-width: 1024px) 50vw, 80vw" alt="" width=(still.width) height=(still.height) loading="lazy" decoding="async"
                            class={"rounded-xl border border-line " (if still.height > still.width { "film-still-tall mx-auto w-auto" } else { "h-auto w-full" })};
                    }
                }
            }
        }
    }
}

/// The film: a 3D scene (web/src/film.rs) drawn behind the hero and six chapters.
fn film() -> Markup {
    html! {
        div data-film class="relative" {
            // Outside the sticky layer: until the scene is ready it scrolls away with the hero.
            div aria-hidden="true" class="film-stage pointer-events-none absolute inset-x-0 top-0 -z-1 overflow-hidden" {
                div data-film-poster class="film-poster" {}
            }
            div data-film-layer aria-hidden="true" class="film-layer pointer-events-none sticky top-0 -z-1 w-full overflow-hidden" {
                div class="film-marks absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex" {
                    @for _ in 0..6 { span data-mark class="film-mark block h-2 w-2 bg-line" {} }
                }
            }
            (hero())
            (chapter("Build", "A website that opens doors.", "Designed and built around your business. On this screen: Sandya Silks, a real client’s store.", Some(&SHOP), None))
            (chapter("Build", "Every part has a job.", "The header, the story, the products, the button that starts a conversation. Each piece is planned, so visitors know where to go next.", Some(&COLLECTIONS), None))
            (chapter("Build", "At home on every phone.", "Your site is shaped for small screens too, so it reads well and loads quickly wherever customers find you.", Some(&SHOP_PHONE), None))
            (chapter("Automate", "Answers while you’re busy.", "An AI chatbot replies from your own business information, and passes people to you when it can’t help. This is a real exchange from a live demo.", Some(&CHAT), None))
            (chapter("Automate", "Enquiries that file themselves.", "Collect the details, save them in one place and let you know. Fewer things to copy, chase or forget.", None, None))
            (chapter("Grow", "One studio. All of it.", "Website, chatbot and automation, planned together and built by one person who knows your business.", None, Some(html! {
                div class="mt-8 flex flex-wrap gap-3" {
                    (Button::new("/contact").arrow().render(html! { "Start a project" }))
                    (Button::new("/pricing").secondary().render(html! { "See pricing" }))
                }
            })))
        }
    }
}

const UNDERLINE: &str = "underline decoration-2 decoration-[var(--pixel)] underline-offset-[0.35em] hover:decoration-[var(--fg)]";

fn selected_work() -> Markup {
    ui::section("alt", Some("work"), Some("work-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "flex flex-col items-start gap-6", html! {
                div {
                    p class="eyebrow" { "Selected work" }
                    h2 id="work-title" class="title-lg mt-5 max-w-2xl" { "Designed, built and launched." }
                }
                a href="/work" class={"shrink-0 text-[0.95rem] font-semibold " (UNDERLINE)} { "All work →" }
            }))
            div class="mt-14 flex flex-col gap-20 sm:gap-24" {
                @for (i, project) in PROJECTS.iter().enumerate() { (ui::project_row(project, i % 2 == 1, 3)) }
            }
        }
    })
}

/// "I can help you with": every service and the combo. No prices on the home page.
fn offerings() -> Markup {
    struct Row {
        slug: &'static str,
        name: &'static str,
        tag: Option<&'static str>,
        summary: &'static str,
        list_title: &'static str,
        items: &'static [&'static str],
        best_for: &'static str,
    }
    let mut rows: Vec<Row> = services()
        .iter()
        .map(|s| Row {
            slug: s.slug,
            name: s.title,
            tag: None,
            summary: s.summary,
            list_title: s.lists.first().map_or("", |l| l.title),
            items: s.lists.first().map_or(&[], |l| l.items),
            best_for: s.best_for,
        })
        .collect();
    rows.push(Row {
        slug: combo::SLUG,
        name: combo::TITLE,
        tag: Some(combo::LABEL),
        summary: combo::SUMMARY,
        list_title: "Includes",
        items: combo::INCLUDES,
        best_for: "A complete online presence: a website with an AI chatbot built in.",
    });
    ui::section("base", Some("services"), Some("offer-title"), "section-y", html! {
        div class="wrap" {
            (ui::reveal("div", 0.0, "flex flex-col items-start gap-6", html! {
                h2 id="offer-title" class="title-xl max-w-3xl" { "I can help you with" }
                a href="/services" class={"shrink-0 text-[0.95rem] font-semibold " (UNDERLINE)} { "All services →" }
            }))
            ul class="mt-14 border-t-2 border-[var(--fg)] lg:mt-20" {
                @for (i, row) in rows.iter().enumerate() {
                    (ui::reveal("li", (i % 2) as f64 * 0.05, "group grid gap-6 border-b py-10 rule lg:grid-cols-12 lg:gap-8 lg:py-12", html! {
                        div class="flex items-center gap-3 lg:col-span-1 lg:items-start lg:pt-2" {
                            span aria-hidden="true" class="size-2.5 shrink-0 bg-[var(--rule)] transition-colors duration-300 group-hover:bg-[var(--pixel)]" {}
                            p aria-hidden="true" class="muted font-mono text-xs tracking-[0.14em]" { (format!("{:02}", i + 1)) }
                        }
                        div class="lg:col-span-4" {
                            h3 class="text-[clamp(1.625rem,1.3rem+1.2vw,2.375rem)] font-semibold leading-[1.08] tracking-[-0.03em]" { (row.name) }
                            @if let Some(tag) = row.tag {
                                p class="mt-4 inline-flex bg-ember px-2.5 py-1.5 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.14em] text-ink" { (tag) }
                            }
                            p class="prose-copy mt-4" { (row.summary) }
                        }
                        div class="lg:col-span-5" {
                            @if row.items.is_empty() {
                                p class="muted font-mono text-xs uppercase tracking-[0.14em]" { "Scoped for each project" }
                            } @else {
                                p class="muted font-mono text-xs uppercase tracking-[0.14em]" { (row.list_title) }
                                ul class="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2" {
                                    @for line in row.items {
                                        li class="flex gap-3 text-[0.975rem] leading-snug" {
                                            span aria-hidden="true" class="mt-[0.45em] size-1.5 shrink-0 bg-[var(--fg)]" {}
                                            (line)
                                        }
                                    }
                                }
                            }
                            p class="muted mt-6 text-[0.975rem] leading-relaxed" {
                                span class="font-semibold text-[var(--fg)]" { "Best for: " }
                                (row.best_for)
                            }
                        }
                        div class="lg:col-span-2 lg:flex lg:items-start lg:justify-end lg:pt-2" {
                            a href=(format!("/contact?package={}#brief", row.slug)) class={"inline-flex items-center gap-2 text-[0.975rem] font-semibold " (UNDERLINE)} {
                                "Get started" span class="sr-only" { ": " (row.name) }
                                (ui::arrow(false))
                            }
                        }
                    }))
                }
            }
        }
    })
}

const POINTS: &[&str] = &[
    "Set up with your own FAQs, services and policies",
    "Connected to your website, and honest when it can’t help",
    "Lead collection, WhatsApp or Instagram when you need more",
];

/// The chatbot offer, shown with a real answer from a live site.
fn spotlight() -> Markup {
    let example = project("chandra-estates");
    let name = example.map_or("Chandra Estates", |p| p.name);
    ui::section("alt", None, Some("chatbot-title"), "section-y overflow-hidden", html! {
        div class="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-16" {
            (ui::reveal("div", 0.0, "lg:col-span-6", html! {
                p class="eyebrow" { "AI chatbots" }
                h2 id="chatbot-title" class="title-lg mt-5 max-w-lg" { "Answer customer questions, even when you’re busy." }
                p class="lead mt-5" { "A chatbot on your website that answers the questions you hear every day, using the information you give it, and passes the visitor to you when it can’t help." }
                (ui::check_list(POINTS, "mt-8 flex flex-col gap-3.5", "text-base font-semibold"))
                div class="mt-10 flex flex-wrap gap-3" {
                    (Button::new("/contact?package=basic-chatbot#brief").arrow().render(html! { "Get a chatbot" }))
                    @if let Some(example) = example {
                        (Button::new(example.live_url).secondary().arrow().render(html! { "Try it on " (example.name) }))
                    }
                }
            }))
            (ui::reveal("div", 0.1, "lg:col-span-6", html! {
                figure class="mx-auto w-full max-w-[26rem]" {
                    // Cropped to the conversation: the rest of the real panel is empty space.
                    (ui::depth("right", html! {
                        div class="aspect-square overflow-hidden rounded-[1.1rem] border-4 border-paper bg-paper" {
                            img src="/work/chandra-estates/assistant-panel.webp" width="640" height="1137" loading="lazy" decoding="async"
                                alt="A chat window titled Chandra Estates. The visitor asks: What kinds of properties can I look at? The assistant replies: Hi, I’m Chandra Estates’ AI assistant. You can explore houses, apartments, land, plots, and farmhouses. Are you looking to buy or rent?"
                                class="block size-full object-cover object-top";
                        }
                    }))
                    figcaption class="muted mt-4 text-center text-sm leading-relaxed" { "A real answer from the AI assistant on the " (name) " demo site, built with Botpress." }
                }
            }))
        }
    })
}

pub fn render() -> Markup {
    // On the home page the FAQ opens on timing and the cost question comes last.
    let questions = faq_items(&["time", "provide", "chatbot", "revisions", "international", "ownership", "promises", "cost"]);
    html! {
        main id="main" class="flex-1" {
            (film())
            (process(None, "base"))
            (selected_work())
            (offerings())
            (spotlight())
            (faq_section("alt", &questions, "Questions clients ask"))
            (contact_cta(Cta::default()))
        }
    }
}
