//! The project brief on the contact page, and the reorder list on Experiments.

use crate::dom;
use site_core::brief::{toggle, Brief, MESSAGE_LIMIT, NOT_SURE, NOT_SURE_BUDGET};
use site_core::site::encode;
use std::cell::{Cell, RefCell};
use std::rc::Rc;
use wasm_bindgen::JsCast;
use web_sys::{Element, Event, HtmlButtonElement, HtmlInputElement, HtmlTextAreaElement, PointerEvent, SubmitEvent};

fn value_of(selector: &str) -> String {
    dom::find(selector)
        .map(|e| match e.dyn_ref::<HtmlTextAreaElement>() {
            Some(area) => area.value(),
            None => e.unchecked_ref::<HtmlInputElement>().value(),
        })
        .unwrap_or_default()
}

fn boxes(form: &Element, name: &str) -> Vec<HtmlInputElement> {
    dom::all_within(form, &format!("input[name={name}]")).into_iter().map(|e| e.unchecked_into()).collect()
}

/// Nothing is sent to or stored on this site: the brief is written into a
/// message that opens in the visitor's own email or WhatsApp.
pub fn brief() {
    let Some(form) = dom::find("[data-brief]") else { return };
    let email = form.get_attribute("data-email");
    let whatsapp = form.get_attribute("data-whatsapp");
    let state = Rc::new(RefCell::new(Brief::default()));

    // Anything picked or typed before this script loaded counts too.
    {
        let mut s = state.borrow_mut();
        s.need = boxes(&form, "need").iter().filter(|b| b.checked()).map(|b| b.value()).collect();
        s.budget = boxes(&form, "budget").iter().filter(|b| b.checked()).map(|b| b.value()).collect();
        s.timeline = boxes(&form, "timeline").iter().find(|b| b.checked()).map(|b| b.value()).unwrap_or_default();
    }
    // "Get started" buttons arrive with ?package=<slug>.
    let add_package = {
        let (form, state) = (form.clone(), state.clone());
        move || {
            let query = dom::window().location().search().unwrap_or_default();
            let package = web_sys::UrlSearchParams::new_with_str(&query).ok().and_then(|p| p.get("package"));
            let known = package.filter(|p| p != NOT_SURE && boxes(&form, "need").iter().any(|b| b.value() == *p));
            let need = &mut state.borrow_mut().need;
            if let Some(package) = known.filter(|p| !need.contains(p)) {
                need.retain(|v| v != NOT_SURE);
                need.push(package);
            }
        }
    };
    add_package();
    // Shows the state on the chips.
    let paint = {
        let (form, state) = (form.clone(), state.clone());
        Rc::new(move || {
            let s = state.borrow();
            for input in boxes(&form, "need") {
                input.set_checked(s.need.contains(&input.value()));
            }
            for input in boxes(&form, "budget") {
                input.set_checked(s.budget.contains(&input.value()));
            }
        })
    };
    paint();
    {
        // The chat can also add one while this form is already open.
        let paint = paint.clone();
        dom::on(&dom::window(), crate::travel::MOVED, move |_: Event| {
            add_package();
            paint();
        });
    }

    for (name, not_sure) in [("need", NOT_SURE), ("budget", NOT_SURE_BUDGET), ("timeline", "")] {
        for input in boxes(&form, name) {
            let (state, paint, input_) = (state.clone(), paint.clone(), input.clone());
            dom::on(&input, "change", move |_: Event| {
                let value = input_.value();
                match name {
                    "need" => toggle(&mut state.borrow_mut().need, &value, not_sure),
                    "budget" => toggle(&mut state.borrow_mut().budget, &value, not_sure),
                    _ => state.borrow_mut().timeline = value,
                }
                paint();
            });
        }
    }

    let message = dom::find("#brief-message").map(|e| e.unchecked_into::<HtmlTextAreaElement>());
    let (Some(message), Some(error)) = (message, dom::find("#brief-message-error")) else { return };
    let count = dom::find("[data-count]");
    let spacer = dom::find("[data-spacer]");
    let show_error = {
        let (message, error) = (message.clone(), error.clone());
        Rc::new(move |text: Option<&str>| {
            error.set_text_content(text);
            dom::toggle_attr(&error, "hidden", text.is_none());
            if let Some(spacer) = &spacer {
                dom::toggle_attr(spacer, "hidden", text.is_some());
            }
            dom::toggle_class(&message, "border-2 border-fg", text.is_some());
            if text.is_some() {
                dom::set_attr(&message, "aria-invalid", "true");
                dom::set_attr(&message, "aria-describedby", "brief-message-hint brief-message-error");
            } else {
                dom::remove_attr(&message, "aria-invalid");
                dom::set_attr(&message, "aria-describedby", "brief-message-hint");
            }
        })
    };
    {
        let (message_, show_error) = (message.clone(), show_error.clone());
        dom::on(&message, "input", move |_: Event| {
            if let Some(count) = &count {
                // The browser counts UTF-16 units, as the textarea's limit does.
                let length = message_.value().encode_utf16().count().min(MESSAGE_LIMIT as usize);
                count.set_text_content(Some(&length.to_string()));
            }
            show_error(None);
        });
    }

    // Everything as it stands now, ready to compose.
    let read = {
        let state = state.clone();
        Rc::new(move || {
            let mut s = state.borrow_mut();
            s.name = value_of("#brief-name");
            s.business = value_of("#brief-business");
            s.message = value_of("#brief-message");
            (s.subject(), s.compose())
        })
    };
    let copy = dom::find("[data-copy]");
    {
        let (read, copy, show_error) = (read.clone(), copy.clone(), show_error.clone());
        dom::on(&form, "submit", move |event: SubmitEvent| {
            event.prevent_default();
            let submitter = event.submitter().and_then(|e| e.dyn_into::<HtmlButtonElement>().ok()).map(|b| b.value());
            let on_whatsapp = submitter.as_deref() == Some("whatsapp") || email.is_none();
            if message.value().trim().encode_utf16().count() < 10 {
                show_error(Some("Please describe your project in a sentence or two."));
                let _ = message.focus();
                return;
            }
            show_error(None);
            let (subject, body) = read();
            match (&whatsapp, &email) {
                (Some(number), _) if on_whatsapp => {
                    let url = format!("https://wa.me/{number}?text={}", encode(&body));
                    let _ = dom::window().open_with_url_and_target_and_features(&url, "_blank", "noopener,noreferrer");
                }
                (_, Some(address)) => {
                    let url = format!("mailto:{address}?subject={}&body={}", encode(&subject), encode(&body));
                    let _ = dom::window().location().set_href(&url);
                }
                _ => return,
            }
            if let Some(title) = dom::find("[data-sent-title]") {
                title.set_text_content(Some(if on_whatsapp {
                    "WhatsApp should now be open in a new tab with the brief ready to send."
                } else {
                    "Your email app should now be open with the brief ready to send."
                }));
            }
            if let Some(copy) = &copy {
                copy.set_text_content(Some("Copy the brief"));
            }
            if let Some(sent) = dom::find("[data-sent]") {
                dom::remove_attr(&sent, "hidden");
            }
        });
    }
    if let Some(copy) = copy {
        let copy_ = copy.clone();
        dom::on(&copy, "click", move |_: Event| {
            let promise = dom::window().navigator().clipboard().write_text(&read().1);
            let copy = copy_.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let ok = wasm_bindgen_futures::JsFuture::from(promise).await.is_ok();
                copy.set_text_content(Some(if ok { "Copied" } else { "Copy the brief" }));
            });
        });
    }
}

const ARROW_DISABLED: &str = "button[data-move]";

/// Renumbers the rows and switches off the arrows that can't move further.
fn renumber(list: &Element) {
    let rows = dom::all_within(list, "li");
    for (i, row) in rows.iter().enumerate() {
        if let Some(number) = dom::within(row, "[data-number]") {
            number.set_text_content(Some(&format!("{:02}", i + 1)));
        }
        for button in dom::all_within(row, ARROW_DISABLED) {
            let up = button.get_attribute("data-move").as_deref() == Some("up");
            let disabled = if up { i == 0 } else { i + 1 == rows.len() };
            button.unchecked_into::<HtmlButtonElement>().set_disabled(disabled);
        }
    }
}

/// Moves a row one place up or down.
fn shift(list: &Element, row: &Element, up: bool) {
    if up {
        if let Some(before) = row.previous_element_sibling() {
            let _ = list.insert_before(row, Some(&before));
        }
    } else if let Some(after) = row.next_element_sibling() {
        let _ = list.insert_before(&after, Some(row));
    }
    renumber(list);
}

pub fn reorder() {
    let Some(list) = dom::find("[data-reorder]") else { return };
    for row in dom::all_within(&list, "li") {
        for button in dom::all_within(&row, ARROW_DISABLED) {
            let (list, row, button_) = (list.clone(), row.clone(), button.clone());
            dom::on(&button, "click", move |_: Event| {
                shift(&list, &row, button_.get_attribute("data-move").as_deref() == Some("up"));
            });
        }

        // Dragging: the row follows the pointer and swaps with a neighbour once it passes its middle.
        let from: Rc<Cell<Option<f64>>> = Rc::default();
        {
            let (from, row_) = (from.clone(), row.clone());
            dom::on(&row, "pointerdown", move |event: PointerEvent| {
                let on_button = event.target().and_then(|t| t.dyn_into::<Element>().ok()).and_then(|t| t.closest("button").ok().flatten()).is_some();
                if event.button() != 0 || on_button {
                    return;
                }
                let _ = row_.set_pointer_capture(event.pointer_id());
                dom::set_style(&row_, "position", "relative");
                dom::set_style(&row_, "z-index", "1");
                from.set(Some(event.client_y() as f64));
            });
        }
        {
            let (from, list, row_) = (from.clone(), list.clone(), row.clone());
            dom::on(&row, "pointermove", move |event: PointerEvent| {
                let Some(start) = from.get() else { return };
                let y = event.client_y() as f64;
                let moved = y - start;
                let element = dom::html(&row_);
                let height = element.offset_height() as f64;
                let neighbour = if moved < 0.0 { row_.previous_element_sibling() } else { row_.next_element_sibling() };
                if let Some(other) = neighbour {
                    let step = (dom::html(&other).offset_top() - element.offset_top()).abs() as f64;
                    if moved.abs() > step - height / 2.0 {
                        shift(&list, &row_, moved < 0.0);
                        // Moving a node drops the capture: take it again.
                        let _ = row_.set_pointer_capture(event.pointer_id());
                        from.set(Some(start + step * moved.signum()));
                    }
                }
                let offset = y - from.get().unwrap_or(y);
                dom::set_style(&row_, "transform", &format!("translateY({offset:.1}px) scale(1.02)"));
            });
        }
        for end in ["pointerup", "pointercancel"] {
            let (from, row_) = (from.clone(), row.clone());
            dom::on(&row, end, move |_: PointerEvent| {
                from.set(None);
                for name in ["transform", "position", "z-index"] {
                    dom::set_style(&row_, name, "");
                }
            });
        }
    }
}
