//! The frame around every page: head, top bar, footer and the chat window.

use crate::ui::{self, Button};
use maud::{html, Markup, PreEscaped, DOCTYPE};
use serde_json::json;
use site_core::assistant::{greeting, SUGGESTIONS};
use site_core::services::services;
use site_core::site;

/// What every page needs to know about the site as a whole.
pub struct Site {
    /// The public address, used in link previews and the sitemap.
    pub url: String,
    /// Changes whenever the styles or the program do, so that browsers can keep them for good.
    pub version: String,
}

pub struct Meta {
    /// None = the home page's own title.
    pub title: Option<String>,
    pub description: String,
    /// None for the 404 page (no canonical address).
    pub path: Option<String>,
}

fn full_title() -> String {
    format!("{} — {}", site::NAME, site::TAGLINE)
}

// Runs before the first paint, so it has to be a line of JavaScript.
const THEME_SCRIPT: &str = r#"(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()"#;

fn structured_data(site_url: &str) -> String {
    let profiles: Vec<String> = site::contact_channels()
        .into_iter()
        .filter(|c| ["linkedin", "github", "instagram"].contains(&c.id))
        .map(|c| c.href)
        .collect();
    let mut organization = json!({
        "@type": "Organization",
        "@id": format!("{site_url}/#organization"),
        "name": site::NAME,
        "url": format!("{site_url}/"),
        "logo": format!("{site_url}/icon-512.png"),
        "slogan": site::TAGLINE,
        "description": site::DESCRIPTION,
    });
    if !profiles.is_empty() {
        organization["sameAs"] = json!(profiles);
    }
    json!({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": format!("{site_url}/#website"),
                "name": site::NAME,
                "url": format!("{site_url}/"),
                "publisher": { "@id": format!("{site_url}/#organization") },
            },
            organization,
        ],
    })
    .to_string()
    // "<" is escaped so the data can never close the script tag early.
    .replace('<', "\\u003c")
}

fn head(meta: &Meta, site: &Site) -> Markup {
    let site_url = &site.url;
    let title = meta.title.as_ref().map_or_else(full_title, |t| format!("{t} — {}", site::NAME));
    let url = meta.path.as_ref().map(|p| format!("{site_url}{}", if p == "/" { "" } else { p }));
    let image = format!("{site_url}/share-image.png");
    let alt = format!("{} — {} {}.", site::NAME, site::TAGLINE, site::OFFER);
    html! {
        head {
            meta charset="utf-8";
            meta name="viewport" content="width=device-width, initial-scale=1";
            @if meta.path.is_none() { meta name="robots" content="noindex"; }
            meta name="theme-color" media="(prefers-color-scheme: light)" content="#e1e5ea";
            meta name="theme-color" media="(prefers-color-scheme: dark)" content="#15181c";
            meta name="color-scheme" content="light dark";
            title { (title) }
            meta name="description" content=(meta.description);
            meta name="application-name" content=(site::NAME);
            meta name="author" content=(site::NAME);
            meta name="creator" content=(site::NAME);
            meta name="publisher" content=(site::NAME);
            meta name="mobile-web-app-capable" content="yes";
            meta name="apple-mobile-web-app-title" content=(site::NAME);
            meta name="apple-mobile-web-app-status-bar-style" content="default";
            @if let Some(url) = &url {
                link rel="canonical" href=(url);
                meta property="og:url" content=(url);
            }
            meta property="og:title" content=(title);
            meta property="og:description" content=(meta.description);
            meta property="og:site_name" content=(site::NAME);
            meta property="og:locale" content="en_US";
            meta property="og:type" content="website";
            meta property="og:image" content=(image);
            meta property="og:image:type" content="image/png";
            meta property="og:image:width" content="1200";
            meta property="og:image:height" content="630";
            meta property="og:image:alt" content=(alt);
            meta name="twitter:card" content="summary_large_image";
            meta name="twitter:title" content=(title);
            meta name="twitter:description" content=(meta.description);
            meta name="twitter:image" content=(image);
            meta name="twitter:image:type" content="image/png";
            meta name="twitter:image:width" content="1200";
            meta name="twitter:image:height" content="630";
            meta name="twitter:image:alt" content=(alt);
            link rel="icon" href="/favicon.ico" sizes="48x48" type="image/x-icon";
            link rel="icon" href="/icon.svg" sizes="any" type="image/svg+xml";
            link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" type="image/png";
            link rel="manifest" href="/manifest.webmanifest";
            @for font in ["instrument-sans", "jetbrains-mono"] {
                link rel="preload" href={"/fonts/" (font) ".woff2"} as="font" type="font/woff2" crossorigin;
            }
            link rel="stylesheet" href={"/site.css?v=" (site.version)};
            script { (PreEscaped(THEME_SCRIPT)) }
            noscript { style { "[data-requires-js]{display:none!important}" } }
            script type="application/ld+json" { (PreEscaped(structured_data(site_url))) }
            // The Rust program that runs the page. WebAssembly can't start itself: this line of JavaScript does.
            link rel="modulepreload" href={"/pkg/site.js?v=" (site.version)} fetchpriority="low";
            link rel="preload" href={"/pkg/site_bg.wasm?v=" (site.version)} as="fetch" type="application/wasm" crossorigin fetchpriority="low";
            script type="module" { (PreEscaped(format!(r#"import start from"/pkg/site.js?v={0}";start({{module_or_path:"/pkg/site_bg.wasm?v={0}"}})"#, site.version))) }
        }
    }
}

const NAV_LINK: &str = "border-b-2 py-1 text-[0.95rem] font-medium transition-colors duration-200";

fn nav(current: &str) -> Markup {
    let channels = site::contact_channels();
    let bar = "absolute left-0 block h-0.5 w-full bg-current transition-[translate,rotate] duration-[250ms] ease-out-soft";
    html! {
        header data-band="base" class="sticky top-0 z-50" data-nav {
            div class="band relative z-10 border-b rule" {
                div class="wrap flex h-[4.5rem] items-center justify-between gap-6" {
                    a href="/" aria-label=(ui::home_label()) class="flex items-center rounded-lg" { (ui::logo()) }
                    nav aria-label="Primary" class="hidden lg:block" {
                        ul class="flex items-center gap-7" {
                            @for (label, href, _) in site::NAV.iter().filter(|(_, h, _)| *h != "/" && *h != "/contact") {
                                @let active = current == *href || current.starts_with(&format!("{href}/"));
                                li {
                                    a href=(href) aria-current=[active.then_some("page")]
                                        class={(NAV_LINK) (if active { " border-ember text-accent" } else { " border-transparent hover:border-line hover:text-accent" })} { (label) }
                                }
                            }
                        }
                    }
                    div class="flex items-center gap-3" {
                        (theme_toggle())
                        div class="hidden lg:block" { (Button::new("/contact").class("h-11").render(html! { "Start a project" })) }
                        button type="button" data-menu-toggle data-requires-js aria-expanded="false" aria-controls="site-menu"
                            class="inline-flex h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-[var(--fg)] px-4 text-sm font-semibold text-[var(--fg)] transition-colors duration-200 hover:bg-[var(--fg)] hover:text-[var(--bg)] lg:hidden" {
                            span class="max-[379px]:sr-only" data-menu-label { "Menu" }
                            span aria-hidden="true" class="relative block h-[8px] w-4" {
                                span data-bar="top" class={(bar) " top-0"} {}
                                span data-bar="bottom" class={(bar) " bottom-0"} {}
                            }
                        }
                    }
                }
            }
            div id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" data-band="base" hidden
                class="band menu-fade fixed inset-0 z-0 overflow-y-auto lg:hidden" {
                div class="wrap flex min-h-full flex-col gap-10 pb-10 pt-[6.5rem]" {
                    nav aria-label="Menu" {
                        ul class="flex flex-col" {
                            @for (label, href, index) in site::NAV {
                                @let active = current == *href;
                                li class="border-b rule first:border-t" {
                                    a href=(href) aria-current=[active.then_some("page")]
                                        class={"flex items-baseline gap-4 py-4 text-3xl font-semibold tracking-[-0.03em] " (if active { "text-accent" } else { "" })} {
                                        span class="muted font-mono text-xs font-medium tracking-normal" { (index) }
                                        (label)
                                    }
                                }
                            }
                        }
                    }
                    div class="mt-auto flex flex-col gap-5" {
                        (Button::new("/contact").arrow().render(html! { "Start a project" }))
                        p class="muted max-w-xs text-sm leading-relaxed" { (site::TAGLINE) }
                        @if !channels.is_empty() {
                            ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm" {
                                @for c in &channels {
                                    li { (ui::channel_link(&c.href, "font-semibold underline underline-offset-4", html! { (c.label) })) }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

fn theme_toggle() -> Markup {
    html! {
        button type="button" data-theme-toggle aria-label="Switch theme" title="Switch theme" data-requires-js
            class="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-fg text-fg transition-colors duration-200 hover:bg-fg hover:text-surface " {
            svg aria-hidden="true" viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" {
                // Sun in dark mode, moon in light mode.
                g class="hidden [[data-theme=dark]_&]:block" {
                    circle cx="10" cy="10" r="3.4" {}
                    path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" {}
                }
                path class="[[data-theme=dark]_&]:hidden" d="M16.6 12.4A7 7 0 0 1 7.6 3.4a7 7 0 1 0 9 9Z" {}
            }
        }
    }
}

const FOOTER_LINK: &str = "text-[0.95rem] font-medium underline-offset-4 hover:underline";

fn footer() -> Markup {
    let channels = site::contact_channels();
    let column = |title: &str, links: Vec<(String, String)>| {
        html! {
            p class="eyebrow" { (title) }
            ul class="mt-5 flex flex-col gap-3" {
                @for (label, href) in &links { li { a href=(href) class=(FOOTER_LINK) { (label) } } }
            }
        }
    };
    html! {
        footer data-band="alt" class="band" {
            div class="wrap grid gap-12 pb-12 pt-16 sm:grid-cols-2 sm:pt-20 lg:grid-cols-12" {
                div class="sm:col-span-2 lg:col-span-4" {
                    a href="/" aria-label=(ui::home_label()) class="inline-flex rounded-lg" { (ui::logo()) }
                    p class="mt-6 max-w-xs text-xl font-semibold leading-snug tracking-tight" { (site::PITCH) }
                    p class="eyebrow mt-4" { (site::TAGLINE) }
                }
                nav aria-label="Footer" class="lg:col-span-2 lg:col-start-5" {
                    (column("Pages", site::NAV.iter().map(|(l, h, _)| (l.to_string(), h.to_string())).collect()))
                }
                div class="lg:col-span-2" {
                    (column("Services", services().iter().map(|s| (s.title.to_string(), format!("/services#{}", s.slug))).collect()))
                }
                div class="lg:col-span-2" {
                    (column("Legal", site::LEGAL.iter().map(|(l, h)| (l.to_string(), h.to_string())).collect()))
                }
                div class="lg:col-span-2" {
                    p class="eyebrow" { "Contact" }
                    @if channels.is_empty() {
                        p class="muted mt-5 text-[0.95rem] leading-relaxed" { "Contact details are being set up." }
                    } @else {
                        ul class="mt-5 flex flex-col gap-3" {
                            @for c in &channels { li { (ui::channel_link(&c.href, FOOTER_LINK, html! { (c.label) })) } }
                        }
                    }
                    a href="/contact" class="mt-3 inline-block text-[0.95rem] font-bold accent underline-offset-4 hover:underline" { "Start a project →" }
                }
            }
            div class="wrap" {
                // Kept to the left: the floating "Questions?" button sits bottom-right.
                div class="flex flex-wrap items-center gap-x-10 gap-y-3 border-t rule py-6 text-sm" {
                    p class="muted" { "© 2026 " (site::NAME) }
                    a href="#main" class="font-semibold underline-offset-4 hover:underline" { "Back to top" }
                }
            }
        }
    }
}

fn assistant() -> Markup {
    html! {
        // On short screens the chat covers the whole screen, top bar included.
        div id="site-assistant" tabindex="-1" role="dialog" aria-modal="false" aria-labelledby="assistant-title" data-band="base" hidden
            class="band panel-rise fixed inset-x-3 bottom-[5.25rem] z-40 flex outline-none max-h-[clamp(17rem,100dvh-11rem,38rem)] flex-col overflow-hidden rounded-xl border border-fg sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[24rem] short:inset-2 short:z-[60] short:max-h-none short:w-auto" {
            div data-band="alt" class="band flex items-start justify-between gap-4 px-5 py-4" {
                div {
                    h2 id="assistant-title" class="text-base font-semibold" { "Quick answers" }
                    p class="muted mt-0.5 text-[0.8rem]" { "About services, prices and how projects work" }
                }
                button type="button" data-assistant-close aria-label="Close quick answers" class="-mr-1.5 -mt-0.5 grid size-9 shrink-0 place-items-center rounded-md transition-colors hover:bg-raised" { (close_icon("size-5")) }
            }
            div role="log" aria-live="polite" aria-label="Conversation" data-log class="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-5" {
                div class="max-w-[92%] self-start" {
                    p class="rounded-lg rounded-bl-sm whitespace-pre-line bg-raised px-3.5 py-2.5 text-[0.925rem] leading-relaxed text-fg [overflow-wrap:anywhere]" { (greeting().text) }
                }
            }
            div class="border-t border-line px-4 pt-3" data-suggestions-box {
                p id="assistant-suggestions" class="sr-only" { "Suggested questions" }
                ul aria-labelledby="assistant-suggestions" data-suggestions class="flex gap-2 overflow-x-auto pb-3" {
                    @for item in SUGGESTIONS {
                        li class="shrink-0" { button type="button" data-suggestion class="h-8 rounded-full border border-line px-3 text-[0.8rem] font-semibold transition-colors hover:border-fg" { (item) } }
                    }
                }
            }
            form data-assistant-form class="flex items-center gap-2 border-t border-line p-3" {
                label for="assistant-input" class="sr-only" { "Ask a question" }
                input id="assistant-input" type="text" autocomplete="off" maxlength="400" placeholder="Ask anything, or describe your business…"
                    class="h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3.5 text-[0.95rem] text-fg placeholder:text-muted focus-visible:border-fg";
                button type="submit" disabled class="grid size-11 shrink-0 place-items-center rounded-lg bg-ember text-ink transition-colors hover:bg-fg hover:text-surface disabled:bg-raised disabled:text-muted" {
                    span class="sr-only" { "Send" }
                    svg aria-hidden="true" viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" { path d="M2.5 8h10.5M9 4l4 4-4 4" {} }
                }
            }
            p class="px-4 pb-3 text-[0.72rem] leading-snug text-muted" { "Answers come from this site. Nothing is sent unless you open WhatsApp or email." }
        }
        button type="button" data-assistant-launcher data-requires-js aria-expanded="false" aria-controls="site-assistant" aria-label="Questions? Open quick answers"
            class="fixed bottom-4 right-3 z-40 inline-flex h-13 items-center gap-2 rounded-full border-2 border-surface bg-fg px-4 text-[0.95rem] font-bold text-surface transition-colors hover:bg-ember hover:text-ink sm:bottom-6 sm:right-6 sm:pr-5" {
            span data-icon="open" class="contents" {
                svg aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" {
                    path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" {}
                    path d="M8.5 9.5h7M8.5 12.5h4" {}
                }
            }
            span data-icon="close" class="contents" hidden { (close_icon("size-5")) }
            span aria-hidden="true" class="hidden sm:inline" data-launcher-label { "Questions?" }
        }
    }
}

fn close_icon(class: &str) -> Markup {
    html! {
        svg aria-hidden="true" viewBox="0 0 24 24" class=(class) fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" { path d="M6 6l12 12M18 6L6 18" {} }
    }
}

/// A whole HTML document around one page's `main`.
pub fn page(meta: &Meta, current: &str, site: &Site, main: Markup) -> String {
    html! {
        (DOCTYPE)
        html lang="en" data-theme="light" class="h-full" {
            (head(meta, site))
            body class="flex min-h-full flex-col" {
                a id="skip-link" href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-fg focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-surface" { "Skip to content" }
                (nav(current))
                // Inert while the menu is open. Isolated, so nothing in it (the chat) covers the menu.
                div id="page-content" class="flex flex-1 flex-col inert:isolate" {
                    div class="page-enter flex flex-1 flex-col" { (main) }
                    (footer())
                    (assistant())
                }
            }
        }
    }
    .into_string()
}
