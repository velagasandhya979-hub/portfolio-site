//! Small helpers over the browser's API.
//!
//! Everything that listens or runs belongs to the page it was started on, and stops when
//! the visitor moves to another one (see travel.rs).

use std::cell::{Cell, RefCell};
use std::rc::Rc;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{AddEventListenerOptions, Document, Element, Event, EventTarget, HtmlElement, Window};

thread_local!(static LEAVING: RefCell<Vec<Box<dyn FnOnce()>>> = RefCell::default());

/// Runs when the visitor moves on to another page.
pub fn on_leave(run: impl FnOnce() + 'static) {
    LEAVING.with_borrow_mut(|list| list.push(Box::new(run)));
}

/// Stops what belongs to this page.
pub fn leave() {
    LEAVING.take().into_iter().for_each(|run| run());
}

/// Keeps what was started so far for the whole visit.
pub fn keep() {
    std::mem::forget(LEAVING.take());
}

pub fn window() -> Window {
    web_sys::window().expect("a window")
}

pub fn document() -> Document {
    window().document().expect("a document")
}

pub fn root() -> Element {
    document().document_element().expect("a root element")
}

pub fn body() -> HtmlElement {
    document().body().expect("a body")
}

pub fn find(selector: &str) -> Option<Element> {
    document().query_selector(selector).ok().flatten()
}

fn collect(list: web_sys::NodeList) -> Vec<Element> {
    (0..list.length()).filter_map(|i| list.item(i)?.dyn_into().ok()).collect()
}

pub fn all(selector: &str) -> Vec<Element> {
    document().query_selector_all(selector).map(collect).unwrap_or_default()
}

pub fn within(parent: &Element, selector: &str) -> Option<Element> {
    parent.query_selector(selector).ok().flatten()
}

pub fn all_within(parent: &Element, selector: &str) -> Vec<Element> {
    parent.query_selector_all(selector).map(collect).unwrap_or_default()
}

pub fn html(element: &Element) -> HtmlElement {
    element.clone().unchecked_into()
}

pub fn set_style(element: &Element, name: &str, value: &str) {
    let _ = html(element).style().set_property(name, value);
}

pub fn set_attr(element: &Element, name: &str, value: &str) {
    let _ = element.set_attribute(name, value);
}

pub fn remove_attr(element: &Element, name: &str) {
    let _ = element.remove_attribute(name);
}

pub fn toggle_attr(element: &Element, name: &str, on: bool) {
    let _ = element.toggle_attribute_with_force(name, on);
}

pub fn toggle_class(element: &Element, classes: &str, on: bool) {
    for class in classes.split_whitespace() {
        let _ = element.class_list().toggle_with_force(class, on);
    }
}

pub fn create(tag: &str, class: &str, text: &str) -> Element {
    let element = document().create_element(tag).expect("create element");
    if !class.is_empty() {
        element.set_class_name(class);
    }
    if !text.is_empty() {
        element.set_text_content(Some(text));
    }
    element
}

/// A computed CSS value, including custom properties.
pub fn css(element: &Element, name: &str) -> String {
    window()
        .get_computed_style(element)
        .ok()
        .flatten()
        .and_then(|style| style.get_property_value(name).ok())
        .map(|value| value.trim().to_string())
        .unwrap_or_default()
}

pub fn matches(query: &str) -> bool {
    window().match_media(query).ok().flatten().is_some_and(|m| m.matches())
}

pub fn reduced_motion() -> bool {
    matches("(prefers-reduced-motion: reduce)")
}

pub fn now() -> f64 {
    window().performance().expect("performance").now()
}

pub fn viewport() -> (f64, f64) {
    let size = |v: Result<JsValue, JsValue>| v.ok().and_then(|v| v.as_f64()).unwrap_or(0.0);
    (size(window().inner_width()), size(window().inner_height()))
}

pub fn scroll_y() -> f64 {
    window().scroll_y().unwrap_or(0.0)
}

pub fn pixel_ratio() -> f64 {
    window().device_pixel_ratio().clamp(0.5, 8.0)
}

pub fn visible_tab() -> bool {
    document().visibility_state() == web_sys::VisibilityState::Visible
}

fn listen<E: JsCast + 'static>(target: &EventTarget, name: &str, passive: bool, mut handler: impl FnMut(E) + 'static) {
    let closure = Closure::<dyn FnMut(Event)>::new(move |event: Event| handler(event.unchecked_into()));
    let options = AddEventListenerOptions::new();
    options.set_passive(passive);
    let _ = target.add_event_listener_with_callback_and_add_event_listener_options(name, closure.as_ref().unchecked_ref(), &options);
    let (target, name) = (target.clone(), name.to_string());
    on_leave(move || drop(target.remove_event_listener_with_callback(&name, closure.as_ref().unchecked_ref())));
}

pub fn on<E: JsCast + 'static>(target: &EventTarget, name: &str, handler: impl FnMut(E) + 'static) {
    listen(target, name, false, handler);
}

/// A listener that never calls `preventDefault`, so scrolling doesn't wait for it.
pub fn on_passive<E: JsCast + 'static>(target: &EventTarget, name: &str, handler: impl FnMut(E) + 'static) {
    listen(target, name, true, handler);
}

pub fn timeout(milliseconds: f64, run: impl FnOnce() + 'static) -> i32 {
    let callback = Closure::once_into_js(run);
    window()
        .set_timeout_with_callback_and_timeout_and_arguments_0(callback.unchecked_ref(), milliseconds.max(0.0) as i32)
        .unwrap_or(0)
}

pub fn clear_timeout(id: i32) {
    window().clear_timeout_with_handle(id);
}

/// Runs once the page has loaded, its fonts are ready and the browser is idle.
pub fn when_idle(limit: u32, run: impl FnOnce() + 'static) {
    let idle = move || {
        let callback = Closure::once_into_js(run);
        let request = js_sys::Reflect::get(&window(), &"requestIdleCallback".into()).unwrap_or(JsValue::UNDEFINED);
        match request.dyn_into::<js_sys::Function>() {
            Ok(request) => {
                let options = js_sys::Object::new();
                let _ = js_sys::Reflect::set(&options, &"timeout".into(), &limit.into());
                let _ = request.call2(&window(), &callback, &options);
            }
            // Safari has no requestIdleCallback: a short timeout does the same job there.
            Err(_) => {
                let _ = window().set_timeout_with_callback_and_timeout_and_arguments_0(callback.unchecked_ref(), 250);
            }
        }
    };
    let fonts = move || {
        wasm_bindgen_futures::spawn_local(async move {
            if let Ok(ready) = document().fonts().ready() {
                let _ = wasm_bindgen_futures::JsFuture::from(ready).await;
            }
            idle();
        });
    };
    if document().ready_state() == "complete" {
        fonts();
    } else {
        let callback = Closure::once_into_js(fonts);
        let _ = window().add_event_listener_with_callback("load", callback.unchecked_ref());
    }
}

/// Lets the browser get on with other things for a while.
pub async fn pause(milliseconds: f64) {
    let wait = js_sys::Promise::new(&mut |done, _| {
        let _ = window().set_timeout_with_callback_and_timeout_and_arguments_0(&done, milliseconds as i32);
    });
    let _ = wasm_bindgen_futures::JsFuture::from(wait).await;
}

type Tick = Closure<dyn FnMut(f64)>;

struct Inner {
    id: Cell<i32>,
    tick: RefCell<Option<Tick>>,
}

impl Inner {
    fn request(&self) {
        if let Some(tick) = self.tick.borrow().as_ref() {
            self.id.set(window().request_animation_frame(tick.as_ref().unchecked_ref()).unwrap_or(0));
        }
    }
}

impl Drop for Inner {
    fn drop(&mut self) {
        let _ = window().cancel_animation_frame(self.id.get());
    }
}

/// An animation loop that runs while its step returns true, and can be woken again.
#[derive(Clone)]
pub struct Loop(Rc<Inner>);

impl Loop {
    pub fn new(mut step: impl FnMut(f64) -> bool + 'static) -> Loop {
        let inner = Rc::new(Inner { id: Cell::new(0), tick: RefCell::new(None) });
        let weak = Rc::downgrade(&inner);
        let tick = Tick::new(move |time| {
            if let Some(inner) = weak.upgrade() {
                inner.id.set(0);
                if step(time) && inner.id.get() == 0 {
                    inner.request();
                }
            }
        });
        *inner.tick.borrow_mut() = Some(tick);
        Loop(inner)
    }

    pub fn wake(&self) {
        if self.0.id.get() == 0 {
            self.0.request();
        }
    }

    pub fn running(&self) -> bool {
        self.0.id.get() != 0
    }

    pub fn stop(&self) {
        let id = self.0.id.replace(0);
        if id != 0 {
            let _ = window().cancel_animation_frame(id);
        }
    }
}
