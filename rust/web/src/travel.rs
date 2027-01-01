//! Moves between pages without loading everything again, so the chat keeps its
//! conversation. Only the part between the top bar and the footer changes.
//! Anything out of the ordinary is left to the browser.

use crate::dom;
use js_sys::Promise;
use std::cell::RefCell;
use std::collections::HashMap;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use wasm_bindgen_futures::{future_to_promise, spawn_local, JsFuture};
use web_sys::{
    DomParser, Element, Event, FocusOptions, History, HtmlAnchorElement, MouseEvent, PopStateEvent, Response, ScrollBehavior, ScrollIntoViewOptions,
    ScrollRestoration, ScrollToOptions, SupportedType, Url,
};

/// Sent to the window after the address changed.
pub const MOVED: &str = "site:moved";

#[derive(Default)]
struct Visit {
    /// The page on screen, and its entry in the browser's history.
    path: String,
    entry: u64,
    /// How far each entry was scrolled.
    spots: HashMap<u64, f64>,
    /// The HTML of the pages opened or pointed at so far.
    pages: HashMap<String, Promise>,
    /// Counts the moves, so that a slow one never replaces a newer one.
    moves: u32,
}

thread_local!(static VISIT: RefCell<Visit> = RefCell::default());

fn history() -> History {
    dom::window().history().expect("a history")
}

pub fn start() {
    let path = dom::window().location().pathname().unwrap_or_default();
    VISIT.with_borrow_mut(|visit| visit.path = path);
    number();

    let document = dom::document();
    // Start fetching as soon as a link is pointed at.
    dom::on_passive(&document, "pointerover", |event: Event| {
        if let Some(url) = destination(&event).filter(|url| !shown(url)) {
            let _ = page(&url);
        }
    });
    dom::on(&document, "click", |event: MouseEvent| {
        let new_tab = event.meta_key() || event.ctrl_key() || event.shift_key() || event.alt_key();
        if event.default_prevented() || event.button() != 0 || new_tab {
            return;
        }
        let Some(url) = destination(&event) else { return };
        leave_spot();
        let same_query = dom::window().location().search().is_ok_and(|search| search == url.search());
        if shown(&url) && same_query && !url.hash().is_empty() {
            return; // A jump within the page: the browser does that itself.
        }
        event.prevent_default();
        go(url, None);
    });
    dom::on(&dom::window(), "popstate", |event: PopStateEvent| {
        let Some(entry) = event.state().as_f64() else { return number() }; // That jump, just made.
        leave_spot();
        if let Ok(url) = dom::window().location().href().and_then(|href| Url::new(&href)) {
            go(url, Some(entry as u64));
        }
    });
    // After a reload, or coming back from another site, the browser restores the scrolling.
    dom::on(&dom::window(), "pagehide", |_: Event| drop(history().set_scroll_restoration(ScrollRestoration::Auto)));
}

/// Where a link leads, if that is a page of this site.
fn destination(event: &Event) -> Option<Url> {
    let link = event.target()?.dyn_into::<Element>().ok()?.closest("a[href]").ok()??;
    if link.has_attribute("target") || link.has_attribute("download") {
        return None;
    }
    let url = Url::new(&link.dyn_into::<HtmlAnchorElement>().ok()?.href()).ok()?;
    (url.origin() == dom::window().location().origin().ok()?).then_some(url)
}

fn shown(url: &Url) -> bool {
    VISIT.with_borrow(|visit| visit.path == url.pathname())
}

fn leave_spot() {
    VISIT.with_borrow_mut(|visit| visit.spots.insert(visit.entry, dom::scroll_y()));
}

/// Gives the current history entry a number, to remember how far it was scrolled.
fn number() {
    let known = history().state().ok().and_then(|state| state.as_f64());
    let entry = known.unwrap_or_else(|| {
        let new = js_sys::Date::now();
        let _ = history().replace_state(&new.into(), "");
        new
    });
    VISIT.with_borrow_mut(|visit| visit.entry = entry as u64);
}

/// A page's HTML, fetched once. Undefined if it isn't an ordinary page.
fn page(url: &Url) -> Promise {
    async fn fetch(path: &str) -> Option<JsValue> {
        let response: Response = JsFuture::from(dom::window().fetch_with_str(path)).await.ok()?.dyn_into().ok()?;
        let kind = response.headers().get("content-type").ok()??;
        if !response.ok() || !kind.starts_with("text/html") {
            return None;
        }
        JsFuture::from(response.text().ok()?).await.ok()
    }
    let path = url.pathname();
    VISIT.with_borrow_mut(|visit| {
        let fetched = visit.pages.entry(path.clone());
        fetched.or_insert_with(|| future_to_promise(async move { Ok(fetch(&path).await.unwrap_or_default()) })).clone()
    })
}

/// Opens an address, as a new history entry (None) or as one that is already there.
fn go(url: Url, entry: Option<u64>) {
    let moves = VISIT.with_borrow_mut(|visit| {
        visit.moves += 1;
        visit.moves
    });
    if shown(&url) {
        arrive(&url, entry);
        return;
    }
    let html = page(&url);
    spawn_local(async move {
        let html = JsFuture::from(html).await.ok().and_then(|html| html.as_string());
        if VISIT.with_borrow(|visit| visit.moves != moves) {
            return;
        }
        if html.and_then(|html| show(&html, &url, entry)).is_none() {
            let location = dom::window().location();
            let _ = if entry.is_none() { location.assign(&url.href()) } else { location.reload() };
        }
    });
}

/// Puts another page on screen. None, with nothing changed, if it has to be loaded in full.
fn show(html: &str, url: &Url, entry: Option<u64>) -> Option<()> {
    const PAGE: &str = ".page-enter";
    const STYLES: &str = "link[rel=stylesheet]";
    let next = DomParser::new().ok()?.parse_from_string(html, SupportedType::TextHtml).ok()?;
    let find = |selector: &str| next.query_selector(selector).ok().flatten();
    // The site was published again since this visit began: this program may not fit the new pages.
    if find(STYLES)?.get_attribute("href") != dom::find(STYLES)?.get_attribute("href") {
        return None;
    }
    let (old, new) = (dom::find(PAGE)?, find(PAGE)?);
    dom::document().adopt_node(&new).ok()?;

    if entry.is_none() {
        push(url); // Before anything moves, so that the browser files the right scroll position.
    }
    dom::leave();
    let _ = old.replace_with_with_node_1(&new);
    // The top bar and the menu mark the current page.
    for part in ["[data-nav] nav", "#site-menu"] {
        if let (Some(old), Some(new)) = (dom::find(part), find(part)) {
            old.set_inner_html(&new.inner_html());
        }
    }
    dom::document().set_title(&next.title());
    VISIT.with_borrow_mut(|visit| visit.path = url.pathname());
    arrive(url, Some(entry.unwrap_or_else(|| VISIT.with_borrow(|visit| visit.entry))));
    crate::page();
    // Screen readers and the Tab key go on from the new page's heading.
    if let Some(heading) = dom::find("#main h1") {
        dom::set_attr(&heading, "tabindex", "-1");
        dom::set_style(&heading, "outline", "none");
        let options = FocusOptions::new();
        options.set_prevent_scroll(true);
        let _ = dom::html(&heading).focus_with_options(&options);
    }
    Some(())
}

/// Adds a history entry. From now on the scroll positions are put back here, not by the browser.
fn push(url: &Url) {
    let entry = js_sys::Date::now();
    let _ = history().set_scroll_restoration(ScrollRestoration::Manual);
    let _ = history().push_state_with_url(&entry.into(), "", Some(&url.href()));
    VISIT.with_borrow_mut(|visit| visit.entry = entry as u64);
}

/// Scrolls to where the visitor was, else to the part after "#", else to the top.
fn arrive(url: &Url, entry: Option<u64>) {
    match entry {
        Some(entry) => VISIT.with_borrow_mut(|visit| visit.entry = entry),
        None if dom::window().location().href().is_ok_and(|href| href != url.href()) => push(url),
        None => {}
    }
    let _ = Event::new(MOVED).and_then(|event| dom::window().dispatch_event(&event));
    let spot = entry.and_then(|entry| VISIT.with_borrow(|visit| visit.spots.get(&entry).copied()));
    let part = dom::document().get_element_by_id(url.hash().trim_start_matches('#'));
    match (spot, part) {
        (None, Some(part)) => {
            let options = ScrollIntoViewOptions::new();
            options.set_behavior(ScrollBehavior::Instant);
            part.scroll_into_view_with_scroll_into_view_options(&options);
        }
        (spot, _) => {
            let options = ScrollToOptions::new();
            options.set_behavior(ScrollBehavior::Instant);
            options.set_top(spot.unwrap_or(0.0));
            dom::window().scroll_to_with_scroll_to_options(&options);
        }
    }
}
