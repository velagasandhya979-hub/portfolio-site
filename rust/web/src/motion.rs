//! Scroll reveals, the process line, screenshots with depth and the pointer experiments.

use crate::dom::{self, Loop};
use std::cell::{Cell, RefCell};
use std::rc::Rc;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{Element, Event, IntersectionObserver, IntersectionObserverEntry, IntersectionObserverInit, PointerEvent};

/// Fades blocks in once they scroll into view. Anything already on screen is left alone.
pub fn reveal() {
    if dom::reduced_motion() {
        return;
    }
    let shown = Closure::<dyn FnMut(js_sys::Array, IntersectionObserver)>::new(|entries: js_sys::Array, observer: IntersectionObserver| {
        for entry in entries.iter() {
            let entry: IntersectionObserverEntry = entry.unchecked_into();
            if entry.is_intersecting() {
                dom::set_attr(&entry.target(), "data-reveal", "shown");
                observer.unobserve(&entry.target());
            }
        }
    });
    let options = IntersectionObserverInit::new();
    options.set_root_margin("0px 0px -10% 0px");
    let Ok(observer) = IntersectionObserver::new_with_options(shown.as_ref().unchecked_ref(), &options) else { return };
    let height = dom::viewport().1;
    for element in dom::all("[data-rv]") {
        if element.get_bounding_client_rect().top() < height {
            continue;
        }
        dom::set_attr(&element, "data-reveal", "hidden");
        observer.observe(&element);
        // Keyboard users can tab into a block that is only just on screen: show it at once.
        let element_ = element.clone();
        dom::on(&element, "focusin", move |_: Event| {
            if element_.get_attribute("data-reveal").as_deref() == Some("hidden") {
                dom::set_attr(&element_, "data-reveal", "shown");
            }
        });
    }
    dom::on_leave(move || {
        observer.disconnect();
        drop(shown);
    });
}

/// A damped spring, the same numbers as Motion's.
#[derive(Clone, Copy)]
struct Spring {
    at: f64,
    speed: f64,
    goal: f64,
    stiffness: f64,
    damping: f64,
    mass: f64,
}

impl Spring {
    fn new(at: f64, stiffness: f64, damping: f64, mass: f64) -> Spring {
        Spring { at, speed: 0.0, goal: at, stiffness, damping, mass }
    }

    /// Advances by `seconds`; true while it is still moving.
    fn step(&mut self, seconds: f64) -> bool {
        let steps = (seconds / 0.004).ceil().max(1.0);
        let dt = seconds / steps;
        for _ in 0..steps as u32 {
            let force = self.stiffness * (self.goal - self.at) - self.damping * self.speed;
            self.speed += force / self.mass * dt;
            self.at += self.speed * dt;
        }
        let moving = (self.goal - self.at).abs() > 0.001 || self.speed.abs() > 0.01;
        if !moving {
            self.at = self.goal;
            self.speed = 0.0;
        }
        moving
    }
}

/// A pair of springs that draws itself while they move.
fn springs(from: f64, stiffness: f64, damping: f64, mass: f64, draw: impl Fn(f64, f64) + 'static) -> (Rc<RefCell<[Spring; 2]>>, Loop) {
    let pair = Rc::new(RefCell::new([Spring::new(from, stiffness, damping, mass); 2]));
    let state = pair.clone();
    let mut last = 0.0;
    let run = Loop::new(move |now| {
        let seconds = if last > 0.0 && now - last < 100.0 { (now - last) / 1000.0 } else { 1.0 / 60.0 };
        last = now;
        let mut pair = state.borrow_mut();
        let [a, b] = &mut *pair;
        let moving = a.step(seconds) | b.step(seconds);
        draw(a.at, b.at);
        moving
    });
    (pair, run)
}

fn aim(pair: &Rc<RefCell<[Spring; 2]>>, run: &Loop, a: f64, b: f64) {
    {
        let mut pair = pair.borrow_mut();
        pair[0].goal = a;
        pair[1].goal = b;
    }
    run.wake();
}

/// Where the pointer is inside an element, 0 to 1 each way (mouse only).
fn inside(element: &Element, event: &PointerEvent) -> Option<(f64, f64)> {
    if event.pointer_type() != "mouse" {
        return None;
    }
    let r = element.get_bounding_client_rect();
    Some(((event.client_x() as f64 - r.left()) / r.width(), (event.client_y() as f64 - r.top()) / r.height()))
}

fn interpolate(p: f64, stops: &[(f64, f64)]) -> f64 {
    let first = stops[0];
    if p <= first.0 {
        return first.1;
    }
    for pair in stops.windows(2) {
        let ((a, x), (b, y)) = (pair[0], pair[1]);
        if p <= b {
            return x + (y - x) * (p - a) / (b - a);
        }
    }
    stops[stops.len() - 1].1
}

/// A screenshot leans back as it enters the screen, stands up in the middle,
/// tips away as it leaves, and turns towards the mouse.
pub fn depth() {
    if dom::reduced_motion() {
        return;
    }
    let mut frames: Vec<Rc<dyn Fn()>> = Vec::new();
    for holder in dom::all("[data-depth]") {
        let Some(card) = dom::within(&holder, "[data-parallax]") else { continue };
        let turn = match holder.get_attribute("data-depth").as_deref() {
            Some("left") => 1.0,
            Some("right") => -1.0,
            _ => 0.0,
        };
        let lean = Rc::new(Cell::new((0.0, 0.0)));
        let draw: Rc<dyn Fn()> = {
            let (holder, lean) = (holder.clone(), lean.clone());
            Rc::new(move || {
                let r = holder.get_bounding_client_rect();
                let height = dom::viewport().1;
                // Far off screen there is nothing to see.
                if r.bottom() < -height || r.top() > height * 2.0 {
                    return;
                }
                let p = ((height - r.top()) / (height + r.height())).clamp(0.0, 1.0);
                let (lx, ly) = lean.get();
                let x = interpolate(p, &[(0.0, 22.0), (0.45, 0.0), (0.6, 0.0), (1.0, -14.0)]) + lx;
                let y = interpolate(p, &[(0.0, 16.0 * turn), (0.5, 7.0 * turn), (1.0, 2.0 * turn)]) + ly;
                let scale = interpolate(p, &[(0.0, 0.9), (0.45, 1.0)]);
                dom::set_style(&card, "transform", &format!("scale({scale:.4}) rotateX({x:.3}deg) rotateY({y:.3}deg)"));
            })
        };
        let (pair, run) = springs(0.0, 140.0, 22.0, 0.6, {
            let draw = draw.clone();
            move |x, y| {
                lean.set((x, y));
                draw();
            }
        });
        {
            let (pair, run, holder_) = (pair.clone(), run.clone(), holder.clone());
            dom::on(&holder, "pointermove", move |event: PointerEvent| {
                if let Some((x, y)) = inside(&holder_, &event) {
                    aim(&pair, &run, (0.5 - y) * 10.0, (x - 0.5) * 14.0);
                }
            });
        }
        dom::on(&holder, "pointerleave", move |_: PointerEvent| aim(&pair, &run, 0.0, 0.0));
        draw();
        frames.push(draw);
    }
    on_scroll(move || frames.iter().for_each(|draw| draw()));
}

/// Runs `step` once a frame while the page is scrolling or resizing.
fn on_scroll(step: impl Fn() + 'static) {
    let run = Loop::new(move |_| {
        step();
        false
    });
    for event in ["scroll", "resize"] {
        let run = run.clone();
        dom::on_passive(&dom::window(), event, move |_: Event| run.wake());
    }
    run.wake();
}

/// "How We Work": the line fills as you scroll, and each stage lights up.
pub fn process() {
    if dom::reduced_motion() {
        return;
    }
    let Some(diagram) = dom::find("[data-process]") else { return };
    let Some(line) = dom::within(&diagram, "[data-track]") else { return };
    let nodes = dom::all_within(&diagram, "[data-node]");
    dom::set_attr(&diagram, "data-live", "");
    on_scroll(move || {
        let r = line.get_bounding_client_rect();
        let height = dom::viewport().1;
        let across = r.width() > r.height();
        // The line fills from when its top nears the bottom of the screen until its end passes the middle.
        let progress = ((0.85 * height - r.top()) / (if across { 0.0 } else { r.height() } + 0.3 * height)).clamp(0.0, 1.0);
        dom::set_style(&diagram, "--p", &format!("{progress:.4}"));
        for node in &nodes {
            let b = node.get_bounding_client_rect();
            let at = if across { (b.left() + b.width() / 2.0 - r.left()) / r.width() } else { (b.top() + b.height() / 2.0 - r.top()) / r.height() };
            dom::toggle_attr(node, "data-on", progress >= at - 0.001);
        }
    });
}

/// Magnetic button, tilt card and hover mask (the Experiments page).
pub fn experiments() {
    magnetic();
    tilt();
    spotlight();
}

fn magnetic() {
    if dom::reduced_motion() {
        return;
    }
    for holder in dom::all("[data-magnetic]") {
        let Some(child) = dom::within(&holder, "[data-parallax]") else { continue };
        let (pair, run) = springs(0.0, 220.0, 18.0, 0.4, move |x, y| {
            dom::set_style(&child, "transform", &format!("translate({x:.2}px, {y:.2}px)"));
        });
        {
            let (pair, run, holder_) = (pair.clone(), run.clone(), holder.clone());
            dom::on(&holder, "pointermove", move |event: PointerEvent| {
                if event.pointer_type() != "mouse" {
                    return;
                }
                let r = holder_.get_bounding_client_rect();
                let x = event.client_x() as f64 - (r.left() + r.width() / 2.0);
                let y = event.client_y() as f64 - (r.top() + r.height() / 2.0);
                aim(&pair, &run, x * 0.35, y * 0.35);
            });
        }
        dom::on(&holder, "pointerleave", move |_: PointerEvent| aim(&pair, &run, 0.0, 0.0));
    }
}

fn tilt() {
    if dom::reduced_motion() {
        return;
    }
    for holder in dom::all("[data-tilt]") {
        let layers = dom::all_within(&holder, "[data-parallax]");
        let [card, mark] = layers.as_slice() else { continue };
        let (card, mark) = (card.clone(), mark.clone());
        let (pair, run) = springs(0.5, 180.0, 18.0, 0.5, move |px, py| {
            let turn = format!("rotateX({:.3}deg) rotateY({:.3}deg)", 10.0 - 20.0 * py, -12.0 + 24.0 * px);
            dom::set_style(&card, "transform", &turn);
            dom::set_style(&mark, "transform", &format!("translate({:.2}px, {:.2}px)", 14.0 - 28.0 * px, 14.0 - 28.0 * py));
        });
        {
            let (pair, run, holder_) = (pair.clone(), run.clone(), holder.clone());
            dom::on(&holder, "pointermove", move |event: PointerEvent| {
                if let Some((x, y)) = inside(&holder_, &event) {
                    aim(&pair, &run, x, y);
                }
            });
        }
        dom::on(&holder, "pointerleave", move |_: PointerEvent| aim(&pair, &run, 0.5, 0.5));
    }
}

fn spotlight() {
    for holder in dom::all("[data-spotlight]") {
        let Some(top) = dom::within(&holder, "p[aria-hidden]") else { continue };
        let show = move |x: f64, y: f64| dom::set_style(&top, "clip-path", &format!("circle(140px at {x:.0}px {y:.0}px)"));
        let show = Rc::new(show);
        {
            let (show, holder_) = (show.clone(), holder.clone());
            dom::on(&holder, "pointermove", move |event: PointerEvent| {
                if event.pointer_type() == "mouse" {
                    let r = holder_.get_bounding_client_rect();
                    show(event.client_x() as f64 - r.left(), event.client_y() as f64 - r.top());
                }
            });
        }
        dom::on(&holder, "pointerleave", move |_: PointerEvent| show(-300.0, -300.0));
    }
}
