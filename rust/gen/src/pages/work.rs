//! The work list and one case study per project.

use super::shared::{contact_cta, Cta};
use crate::ui::{self, Button};
use maud::{html, Markup};
use site_core::projects::{Project, Shot, PROJECTS};

pub fn index() -> Markup {
    html! {
        main id="main" class="flex-1" {
            (ui::page_header("Work", "Selected work.", "Websites designed and built end to end, all live today: one for a client, and demos that show what’s possible for other businesses. Each case study shows real screens and describes only what was actually built.", None))
            section data-band="base" aria-label="Projects" class="band-section section-y" {
                div class="wrap flex flex-col gap-20 sm:gap-24" {
                    @for (i, project) in PROJECTS.iter().enumerate() { (ui::project_row(project, i % 2 == 1, 2)) }
                }
            }
            (contact_cta(Cta::default()))
        }
    }
}

fn is_phone(shot: &Shot) -> bool {
    shot.height > shot.width
}

fn figure(shot: &Shot, sizes: &str) -> Markup {
    let phone = is_phone(shot);
    html! {
        figure {
            @if phone {
                (ui::phone_frame("mx-auto w-full max-w-[17rem]", ui::shot(shot, sizes, false)))
            } @else {
                (ui::browser_frame("", ui::shot(shot, sizes, false)))
            }
            figcaption class={"mt-4 font-mono text-xs font-medium uppercase tracking-[0.1em] muted " (if phone { "text-center" } else { "" })} { (shot.caption) }
        }
    }
}

pub fn case_study(project: &Project, next: &Project) -> Markup {
    let desktops: Vec<&Shot> = project.gallery.iter().filter(|s| !is_phone(s)).collect();
    let phones: Vec<&Shot> = project.gallery.iter().filter(|s| is_phone(s)).collect();
    let meta = [("Type", project.kind), ("Category", project.category), ("Status", project.status), ("Role", project.role), ("Year", project.year)];
    let similar = format!("/contact?package={}#brief", project.similar);
    let cta_text = format!("Tell me about your business and I’ll come back with a written quote for a site like {}.", project.name);
    html! {
        main id="main" class="flex-1" {
            (ui::section("alt", None, None, "border-b rule", html! {
                header class="wrap pb-14 pt-14 sm:pb-16 sm:pt-20" {
                    p class="eyebrow rise flex items-center gap-3" {
                        a href="/work" class="underline-offset-4 hover:underline" { "Work" }
                        span aria-hidden="true" { "/" }
                        span { (project.index) }
                    }
                    h1 class="title-xl rise mt-5" style="--d:80ms" { (project.name) }
                    p class="lead rise mt-6" style="--d:160ms" { (project.line) }
                    div class="rise mt-9 flex flex-wrap gap-3" style="--d:220ms" {
                        (Button::new(project.live_url).arrow().render(html! { "Visit the live site" }))
                        (Button::new(&similar).secondary().render(html! { "Start a similar project" }))
                    }
                    dl class="rise mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t rule pt-8 sm:grid-cols-3 lg:grid-cols-5" style="--d:280ms" {
                        @for (label, value) in meta {
                            div {
                                dt class="eyebrow" { (label) }
                                dd class="mt-2 text-[0.95rem] font-bold leading-snug" { (value) }
                            }
                        }
                    }
                }
            }))
            (ui::section("base", None, None, "pt-14 sm:pt-20", html! {
                div class="wrap" {
                    (ui::reveal("div", 0.0, "", ui::depth("centre", html! {
                        div class="relative [transform-style:preserve-3d] sm:pb-16 sm:pr-16" {
                            (ui::browser_frame(project.domain, ui::shot(&project.cover, "(min-width: 1280px) 1100px, 92vw", true)))
                            div class="absolute bottom-0 right-0 hidden w-[20%] sm:block [transform:translateZ(70px)]" {
                                (ui::phone_frame("", ui::shot(&project.phone, "230px", false)))
                            }
                        }
                    })))
                }
                div class="wrap grid gap-8 section-y lg:grid-cols-12 lg:gap-16" {
                    div class="lg:col-span-4" { p class="eyebrow" { "Overview" } }
                    div class="flex flex-col gap-6 lg:col-span-8" {
                        @for (i, paragraph) in project.overview.iter().enumerate() {
                            (ui::reveal("p", i as f64 * 0.08, "text-[clamp(1.125rem,1rem+0.5vw,1.375rem)] leading-[1.55]", html! { (paragraph) }))
                        }
                    }
                }
            }))
            (ui::section("alt", None, Some("screens-title"), "section-y", html! {
                div class="wrap" {
                    (ui::reveal("div", 0.0, "", html! {
                        p class="eyebrow" { "Screens" }
                        h2 id="screens-title" class="title-lg mt-4" { "From the live site" }
                    }))
                    div class="mt-12 grid items-center gap-x-10 gap-y-14 lg:grid-cols-12" {
                        @if let Some(shot) = desktops.first() { (ui::reveal("div", 0.0, "lg:col-span-8", figure(shot, "(min-width: 1024px) 760px, 92vw"))) }
                        @if let Some(shot) = phones.first() { (ui::reveal("div", 0.08, "lg:col-span-4", figure(shot, "272px"))) }
                    }
                    @if desktops.len() > 1 {
                        div class="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2" {
                            @for (i, shot) in desktops.iter().skip(1).enumerate() { (ui::reveal("div", i as f64 * 0.08, "", figure(shot, "(min-width: 768px) 560px, 92vw"))) }
                        }
                    }
                }
            }))
            (ui::section("base", None, Some("built-title"), "section-y", html! {
                div class="wrap grid gap-12 lg:grid-cols-12 lg:gap-16" {
                    div class="lg:col-span-6" {
                        h2 id="built-title" class="eyebrow" { "What was built" }
                        (ui::check_list(project.features, "mt-6 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-4", "text-base font-medium"))
                    }
                    div class="lg:col-span-5 lg:col-start-8" {
                        h2 class="eyebrow" { "Built with" }
                        ul class="mt-6 flex flex-wrap gap-2.5" {
                            @for tech in project.stack { li class="rounded-md border border-line px-3.5 py-2 text-sm font-semibold" { (tech) } }
                        }
                    }
                }
            }))
            (contact_cta(Cta { title: "Want something similar?", text: &cta_text, href: &similar, ..Cta::default() }))
            nav aria-label="Next project" {
                (ui::section("alt", None, None, "", html! {
                    a href=(format!("/work/{}", next.slug)) class="group wrap flex items-center justify-between gap-6 py-14 sm:py-20" {
                        span {
                            span class="eyebrow block" { "Next project" }
                            span class="title-lg mt-3 block" { (next.name) }
                        }
                        svg aria-hidden="true" viewBox="0 0 16 16" class="size-8 shrink-0 transition-transform duration-200 group-hover:translate-x-1 sm:size-10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" {
                            path d="M2.5 8h10.5M9 4l4 4-4 4" {}
                        }
                    }
                }))
            }
        }
    }
}
