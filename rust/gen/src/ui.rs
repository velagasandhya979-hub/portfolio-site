//! Pieces used on more than one page.

use crate::pictures::srcset;
use maud::{html, Markup, PreEscaped};
use site_core::pricing::{Price, CURRENCY};
use site_core::projects::{Project, Shot};
use site_core::site;

#[derive(Clone, Copy)]
pub enum Variant {
    Primary,
    Secondary,
}

pub fn button_classes(variant: Variant, extra: &str) -> String {
    let colours = match variant {
        Variant::Primary => "bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:bg-[var(--btn-hover-bg)] hover:text-[var(--btn-hover-fg)]",
        Variant::Secondary => "border-2 border-[var(--fg)] text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]",
    };
    format!("group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-[0.95rem] font-bold transition-colors duration-200 {colours} {extra}")
}

pub fn arrow(external: bool) -> Markup {
    let hover = if external { "group-hover:-translate-y-0.5 group-hover:translate-x-0.5" } else { "group-hover:translate-x-0.5" };
    html! {
        svg aria-hidden="true" viewBox="0 0 16 16" class={"size-4 shrink-0 transition-transform duration-200 " (hover)} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" {
            path d=(if external { "M4.5 11.5l7-7M6 4.5h5.5V10" } else { "M2.5 8h10.5M9 4l4 4-4 4" }) {}
        }
    }
}

pub struct Button<'a> {
    pub href: &'a str,
    pub variant: Variant,
    pub arrow: bool,
    pub class: &'a str,
}

impl<'a> Button<'a> {
    pub fn new(href: &'a str) -> Self {
        Button { href, variant: Variant::Primary, arrow: false, class: "" }
    }
    pub fn secondary(mut self) -> Self {
        self.variant = Variant::Secondary;
        self
    }
    pub fn arrow(mut self) -> Self {
        self.arrow = true;
        self
    }
    pub fn class(mut self, class: &'a str) -> Self {
        self.class = class;
        self
    }
    pub fn render(self, label: Markup) -> Markup {
        let external = self.href.starts_with("http:") || self.href.starts_with("https:");
        html! {
            a href=(self.href) class=(button_classes(self.variant, self.class)) target=[external.then_some("_blank")] rel=[external.then_some("noopener noreferrer")] {
                (label)
                @if self.arrow { (arrow(external)) }
                @if external { span class="sr-only" { " (opens in a new tab)" } }
            }
        }
    }
}

/// A section on one of the three bands: "base", "alt" or "ember".
pub fn section(tone: &str, id: Option<&str>, labelledby: Option<&str>, class: &str, children: Markup) -> Markup {
    html! {
        section data-band=(tone) class={"band-section " (class)} id=[id] aria-labelledby=[labelledby] { (children) }
    }
}

/// A block that swings up into view when scrolled to (see web/src/motion.rs).
pub fn reveal(tag: &str, delay: f64, class: &str, children: Markup) -> Markup {
    let style = (delay > 0.0).then(|| format!("--reveal-delay:{}s", (delay * 1000.0).round() / 1000.0));
    html! {
        @match tag {
            "li" => li data-rv class=(class) style=[style] { (children) },
            "p" => p data-rv class=(class) style=[style] { (children) },
            _ => div data-rv class=[(!class.is_empty()).then_some(class)] style=[style] { (children) },
        }
    }
}

/// A screenshot that leans with the scroll and the mouse. `side` is "left", "right" or "centre".
pub fn depth(side: &str, children: Markup) -> Markup {
    html! {
        div class="[perspective:1300px]" data-depth=(side) {
            div data-parallax style="transform-style:preserve-3d" { (children) }
        }
    }
}

pub fn page_header(label: &str, title: &str, intro: &str, children: Option<Markup>) -> Markup {
    section("alt", None, None, "border-b rule", html! {
        div class="wrap pb-14 pt-14 sm:pb-20 sm:pt-20" {
            p class="eyebrow rise" { (label) }
            h1 class="title-xl rise mt-5 max-w-3xl" style="--d:80ms" { (title) }
            p class="lead rise mt-6" style="--d:160ms" { (intro) }
            @if let Some(children) = children {
                div class="rise mt-8 flex flex-wrap gap-3" style="--d:240ms" { (children) }
            }
        }
    })
}

pub fn check(class: &str) -> Markup {
    html! {
        svg aria-hidden="true" viewBox="0 0 16 16" class={"size-4 shrink-0 accent " (class)} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" {
            path d="M3 8.5l3.2 3.2L13 4.8" {}
        }
    }
}

pub fn check_list<S: AsRef<str>>(items: &[S], class: &str, item_class: &str) -> Markup {
    html! {
        ul class=(class) {
            @for item in items {
                li class={"flex gap-2.5 leading-snug " (item_class)} { (check("mt-[0.2rem]")) (item.as_ref()) }
            }
        }
    }
}

pub fn browser_frame(label: &str, children: Markup) -> Markup {
    html! {
        div class="overflow-hidden rounded-xl border border-line bg-surface " {
            div aria-hidden="true" class="flex items-center gap-2 border-b border-line bg-raised px-4 py-2.5" {
                span class="size-2.5 rounded-full bg-line" {}
                span class="size-2.5 rounded-full bg-line" {}
                span class="size-2.5 rounded-full bg-line" {}
                @if label.is_empty() {
                    span class="h-6" {}
                } @else {
                    span class="relative ml-3 h-6 min-w-0 max-w-64 flex-1 rounded bg-surface" {
                        span class="absolute inset-0 truncate px-2.5 font-mono text-[0.68rem] leading-6 text-muted" { (label) }
                    }
                }
            }
            div class="relative aspect-[16/10] bg-raised" { (children) }
        }
    }
}

pub fn phone_frame(class: &str, children: Markup) -> Markup {
    html! {
        div class={"rounded-[1.6rem] border-[5px] border-ink bg-ink outline outline-1 outline-line " (class)} {
            div class="relative aspect-[780/1460] overflow-hidden rounded-[1.25rem] bg-raised" { (children) }
        }
    }
}

/// A screenshot that fills its frame. `sizes` says how wide that is.
pub fn shot(shot: &Shot, sizes: &str, eager: bool) -> Markup {
    html! {
        img src=(shot.src) srcset=(srcset(shot.src, shot.width, shot.height)) sizes=(sizes) alt=(shot.alt) width=(shot.width) height=(shot.height)
            loading=[(!eager).then_some("lazy")] fetchpriority=[eager.then_some("high")] decoding="async"
            class="absolute inset-0 size-full object-cover object-top";
    }
}

pub fn accordion(items: &[(&str, &str)]) -> Markup {
    html! {
        div class="border-t rule" data-accordion {
            @for (i, (q, a)) in items.iter().enumerate() {
                div class="border-b rule" {
                    h3 {
                        button id={"faq-b" (i)} type="button" aria-expanded=(if i == 0 { "true" } else { "false" }) aria-controls={"faq-p" (i)}
                            class="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left" {
                            span class="text-lg font-semibold leading-snug tracking-tight transition-colors duration-200 group-hover:text-[var(--accent)]" { (q) }
                            svg aria-hidden="true" viewBox="0 0 16 16" class={"size-5 shrink-0 text-[var(--accent)] transition-transform duration-300 " (if i == 0 { "rotate-45" } else { "" })} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" {
                                path d="M8 2.5v11M2.5 8h11" {}
                            }
                        }
                    }
                    div id={"faq-p" (i)} role="region" aria-labelledby={"faq-b" (i)} data-open=(if i == 0 { "true" } else { "false" }) class="acc-panel" {
                        div class="overflow-hidden" { p class="prose-copy pb-6" { (a) } }
                    }
                }
            }
        }
    }
}

pub fn assistant_trigger(variant: Variant, class: &str, label: &str) -> Markup {
    html! {
        button type="button" data-requires-js data-open-assistant class=(button_classes(variant, class)) { (label) }
    }
}

pub fn price_tag(price: Price, large: bool, align_right: bool) -> Markup {
    let Some(min) = price.min() else {
        let size = if large { "text-2xl font-semibold tracking-tight" } else { "text-lg font-semibold" };
        return html! { p class={(size) (if align_right { " sm:text-right" } else { "" })} { "Quoted per project" } };
    };
    let amount = site_core::pricing::usd(min.into());
    let monthly = matches!(price, Price::Monthly { .. });
    html! {
        div class=[align_right.then_some("sm:text-right")] {
            @if matches!(price, Price::Custom { .. }) {
                p class="muted mb-1.5 text-sm font-semibold" { "Custom pricing · starting from" }
            } @else if price.starts_at() {
                p class="muted mb-1.5 text-sm font-semibold" { "Starting from" }
            }
            p class={"flex flex-wrap items-baseline gap-x-1.5" (if align_right { " sm:justify-end" } else { "" })} {
                span class=(if large { "text-[2.125rem] font-semibold leading-none tracking-[-0.04em]" } else { "text-2xl font-semibold tracking-tight" }) { (amount) }
                span class="muted text-sm font-semibold" { (if monthly { "/month" } else { CURRENCY }) }
            }
        }
    }
}


/// The mark beside "PIXEL" over "STUDIOS". Decorative: the link around it carries the name.
pub fn logo() -> Markup {
    html! {
        span aria-hidden="true" class="inline-flex items-center gap-3 " {
            svg viewBox="0 0 167.98 100" aria-hidden="true" focusable="false" class="h-8 w-auto shrink-0 text-fg" {
                path d=(PreEscaped(site::MARK_LETTER)) fill="currentColor" {}
                path d=(PreEscaped(site::MARK_PIXELS)) class="fill-ember" {}
            }
            span class="flex flex-col gap-[0.35rem] leading-none" {
                span data-logo-line="top" class="mr-[-0.16em] text-[1.375rem] font-bold tracking-[0.16em] text-fg" { "PIXEL" }
                " "
                span data-logo-line="bottom" class="mr-[-0.438em] pl-px text-[0.6875rem] font-medium tracking-[0.438em] text-muted" { "STUDIOS" }
            }
        }
    }
}

/// An outside link opens in a new tab; mailto: stays in place.
pub fn channel_link(href: &str, class: &str, children: Markup) -> Markup {
    html! {
        a href=(href) target=[href.starts_with("https://").then_some("_blank")] rel="noopener noreferrer" class=(class) { (children) }
    }
}

pub fn home_label() -> String {
    format!("{} — home", site::NAME)
}

/// One project: the real screenshots beside the facts. `flip` swaps the sides on wide screens.
pub fn project_row(project: &Project, flip: bool, heading_level: u8) -> Markup {
    let case_study = format!("/work/{}", project.slug);
    let name_link = html! { a href=(case_study) class="underline-offset-[6px] hover:underline" { (project.name) } };
    html! {
        article class="grid items-center gap-10 lg:grid-cols-12 lg:gap-14" {
            (reveal("div", 0.0, &format!("lg:col-span-7 {}", if flip { "lg:order-2" } else { "" }), html! {
                a href=(case_study) tabindex="-1" aria-hidden="true" class="group block" {
                    (depth(if flip { "right" } else { "left" }, html! {
                        div class="relative [transform-style:preserve-3d] sm:pb-12 sm:pr-12" {
                            div class="transition-transform duration-300 ease-out-soft group-hover:-translate-y-1" {
                                (browser_frame(project.domain, shot(&project.cover, "(min-width: 1024px) 55vw, 100vw", false)))
                            }
                            div class="absolute bottom-0 right-0 hidden w-[23%] sm:block [transform:translateZ(70px)]" {
                                (phone_frame("", shot(&project.phone, "180px", false)))
                            }
                        }
                    }))
                }
            }))
            (reveal("div", 0.08, &format!("lg:col-span-5 {}", if flip { "lg:order-1" } else { "" }), html! {
                p class="font-mono text-xs font-medium uppercase tracking-[0.12em] accent" { (project.index) " · " (project.kind) }
                @if heading_level == 2 { h2 class="title-lg mt-4" { (name_link) } }
                @else { h3 class="title-lg mt-4" { (name_link) } }
                p class="prose-copy mt-4" { (project.summary) }
                ul class="mt-7 border-t rule" {
                    @for item in project.highlights {
                        li class="flex gap-3 border-b py-3 text-[0.95rem] font-semibold rule" { (check("mt-[0.2rem]")) (item) }
                    }
                }
                div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" {
                    (Button::new(&format!("/work/{}", project.slug)).secondary().arrow().render(html! { "Read the case study" span class="sr-only" { ": " (project.name) } }))
                    a href=(project.live_url) target="_blank" rel="noopener noreferrer" class="group inline-flex items-center gap-1.5 text-[0.95rem] font-bold accent underline-offset-4 hover:underline" {
                        "Visit the live site" span class="sr-only" { " of " (project.name) " (opens in a new tab)" }
                        (arrow(true))
                    }
                }
            }))
        }
    }
}

