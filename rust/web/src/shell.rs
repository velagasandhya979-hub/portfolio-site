//! The header, theme switch and questions list.

use crate::dom;
use std::cell::Cell;
use std::rc::Rc;
use web_sys::{Element, Event, KeyboardEvent};

pub fn theme() {
    let Some(button) = dom::find("[data-theme-toggle]") else { return };
    let label = {
        let button = button.clone();
        move || {
            let next = if dom::root().get_attribute("data-theme").as_deref() == Some("dark") { "light" } else { "dark" };
            let text = format!("Switch to {next} theme");
            dom::set_attr(&button, "aria-label", &text);
            dom::set_attr(&button, "title", &text);
        }
    };
    label();
    dom::on(&button, "click", move |_: Event| {
        let dark = dom::root().get_attribute("data-theme").as_deref() == Some("dark");
        let next = if dark { "light" } else { "dark" };
        dom::set_attr(&dom::root(), "data-theme", next);
        if let Ok(Some(storage)) = dom::window().local_storage() {
            let _ = storage.set_item("theme", next);
        }
        label();
    });
}

/// The menu on small screens: a full-screen dialog that keeps the focus inside.
pub fn menu() {
    let (Some(header), Some(button), Some(menu)) = (dom::find("[data-nav]"), dom::find("[data-menu-toggle]"), dom::find("#site-menu")) else {
        return;
    };
    let open = Rc::new(Cell::new(false));
    let set = {
        let (open, button, menu) = (open.clone(), button.clone(), menu.clone());
        Rc::new(move |next: bool| {
            if open.replace(next) == next {
                return;
            }
            dom::toggle_attr(&menu, "hidden", !next);
            dom::set_attr(&button, "aria-expanded", if next { "true" } else { "false" });
            if let Some(label) = dom::within(&button, "[data-menu-label]") {
                label.set_text_content(Some(if next { "Close" } else { "Menu" }));
            }
            if let Some(bar) = dom::within(&button, "[data-bar=top]") {
                dom::toggle_class(&bar, "translate-y-[3px] rotate-45", next);
            }
            if let Some(bar) = dom::within(&button, "[data-bar=bottom]") {
                dom::toggle_class(&bar, "-translate-y-[3px] -rotate-45", next);
            }
            dom::set_style(&dom::root(), "overflow", if next { "hidden" } else { "" });
            for id in ["#page-content", "#skip-link"] {
                if let Some(element) = dom::find(id) {
                    dom::toggle_attr(&element, "inert", next);
                }
            }
            if next {
                if let Some(first) = dom::within(&menu, "a") {
                    let _ = dom::html(&first).focus();
                }
            }
        })
    };
    {
        let (set, open) = (set.clone(), open.clone());
        dom::on(&button, "click", move |_: Event| set(!open.get()));
    }
    {
        let set = set.clone();
        dom::on(&header, "click", move |event: Event| {
            let link = event.target().and_then(|t| wasm_bindgen::JsCast::dyn_into::<Element>(t).ok()).and_then(|t| t.closest("a").ok().flatten());
            if link.is_some() {
                set(false);
            }
        });
    }
    {
        let (set, open) = (set.clone(), open.clone());
        dom::on(&dom::window(), "keydown", move |event: KeyboardEvent| {
            if !open.get() {
                return;
            }
            if event.key() == "Escape" {
                set(false);
                let _ = dom::html(&button).focus();
            } else if event.key() == "Tab" {
                // Keep the focus in the header and menu while it is open.
                let inside: Vec<Element> = dom::all_within(&header, "a[href], button").into_iter().filter(|e| e.get_client_rects().length() > 0).collect();
                let (Some(first), Some(last)) = (inside.first(), inside.last()) else { return };
                let active = dom::document().active_element();
                let is = |e: &Element| active.as_ref() == Some(e);
                let next = if event.shift_key() && is(first) {
                    last
                } else if !event.shift_key() && is(last) {
                    first
                } else {
                    return;
                };
                event.prevent_default();
                let _ = dom::html(next).focus();
            }
        });
    }
    {
        let set = set.clone();
        dom::on(&dom::window(), crate::travel::MOVED, move |_: Event| set(false));
    }
    dom::on(&dom::window(), "resize", move |_: Event| {
        if dom::matches("(min-width: 1024px)") {
            set(false);
        }
    });
}

pub fn accordion() {
    for group in dom::all("[data-accordion]") {
        for button in dom::all_within(&group, "button") {
            let button_ = button.clone();
            let group = group.clone();
            dom::on(&button, "click", move |_: Event| {
                let was_open = button_.get_attribute("aria-expanded").as_deref() == Some("true");
                // One answer at a time: opening one closes the others.
                for other in dom::all_within(&group, "button") {
                    let open = other == button_ && !was_open;
                    dom::set_attr(&other, "aria-expanded", if open { "true" } else { "false" });
                    if let Some(icon) = dom::within(&other, "svg") {
                        dom::toggle_class(&icon, "rotate-45", open);
                    }
                    if let Some(panel) = other.get_attribute("aria-controls").and_then(|id| dom::find(&format!("#{id}"))) {
                        dom::set_attr(&panel, "data-open", if open { "true" } else { "false" });
                    }
                }
            });
        }
    }
}
