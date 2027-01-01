//! The home page's 3D film. A canvas sticks to the screen while the hero and
//! the chapters scroll over it, and the scroll position is the film's timeline:
//! scroll down and it plays, stop and it holds, scroll up and it runs back.
//! Nothing takes over the scrolling itself, and the words are ordinary page text.
//!
//! The opening shot shows at once as a picture, and the 3D scene takes over
//! once the page is idle. Without a graphics chip, where starting is slow, it
//! waits until the visitor first moves or scrolls. Without WebGL, or with
//! reduced motion, each chapter shows a still picture (data-film-still).

mod gpu;
mod scene;
mod shapes;

use crate::dom::{self, Loop};
use scene::{Look, Room, Scene};
use std::cell::{Cell, RefCell};
use std::rc::Rc;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{Element, Event, HtmlCanvasElement, MutationObserver, MutationObserverInit, PointerEvent, ResizeObserver};

struct Stage {
    root: Element,
    layer: Element,
    hero: Element,
    marks: Vec<Element>,
    chapters: Vec<Element>,
    words: Vec<Element>,
    /// Whether there is a graphics chip. Without one it only draws when something changed.
    fast: bool,
    film: Option<(Scene, HtmlCanvasElement)>,
    /// Counts the times the scene was built, so that an outdated one is never shown.
    builds: u32,
    gave_up: bool,
    at: f64,
    drawn: bool,
    last: f64,
    quality: f64,
    slow: f64,
    struggling: f64,
    seconds: f64,
    pointer: (f64, f64),
    pointer_goal: (f64, f64),
}

fn height(element: &Element) -> f64 {
    dom::html(element).offset_height() as f64
}

impl Stage {
    /// Scroll position in chapters: 0 at the top, n when chapter n is centred.
    fn scrolled(&self) -> f64 {
        let (screen, y) = (dom::viewport().1, dom::scroll_y());
        let (mut from, mut y0) = (0.0, 0.0);
        for chapter in &self.chapters {
            let r = chapter.get_bounding_client_rect();
            let y1 = r.top() + y + r.height() / 2.0 - screen / 2.0;
            if y < y1 {
                return from + (y - y0) / (y1 - y0);
            }
            (from, y0) = (from + 1.0, y1);
        }
        from + ((y - y0) / screen).min(0.3)
    }

    /// The words arrive and leave with the camera, so they never slide across an object.
    fn speak(&self, now: f64) {
        let screen = dom::viewport().1;
        for (i, (copy, chapter)) in self.words.iter().zip(&self.chapters).enumerate() {
            let away = now - (i as f64 + 1.0);
            let seen = ((0.34 - away.abs()) / 0.1).clamp(0.0, 1.0);
            let last = i == self.words.len() - 1 && away > 0.0;
            // Hold still while fading: undo the scroll that would carry them off, plus a small drift.
            let tall = height(chapter);
            let over = (away.abs() * tall - (tall - screen) / 2.0).max(0.0) * away.signum();
            let still = last || seen == 0.0;
            dom::set_style(copy, "opacity", &if last { "1".to_string() } else { format!("{seen:.3}") });
            dom::set_style(copy, "transform", &if still { "none".to_string() } else { format!("translate3d(0, {:.1}px, 0)", over - away * 60.0) });
            dom::set_style(copy, "pointer-events", if seen > 0.0 || last { "" } else { "none" });
        }
    }

    fn visible(&self) -> bool {
        self.root.get_bounding_client_rect().bottom() > 0.0 && dom::visible_tab()
    }

    fn size(&mut self) {
        let Some((scene, _)) = &mut self.film else { return };
        let screen = dom::viewport().1;
        let space = |copy: &Element| {
            let under = copy.parent_element().map(|parent| dom::css(&parent, "padding-bottom")).unwrap_or_default();
            height(copy) + under.trim_end_matches("px").parse().unwrap_or(0.0)
        };
        let below = self.words.iter().map(space).fold(0.0, f64::max);
        let hero = self.hero.get_bounding_client_rect().bottom() + dom::scroll_y() + 20.0;
        let room = Room {
            // Under the hero's text the laptop may run off the bottom of a short screen.
            hero: (hero as f32, (screen - 12.0).max(hero + 230.0) as f32),
            words: (84.0, (screen - below - 48.0) as f32),
        };
        let area = self.layer.get_bounding_client_rect();
        scene.resize(area.width(), area.height(), dom::pixel_ratio().min(2.0) * self.quality, room);
        self.drawn = false;
    }

    /// One frame. Returns whether another should follow.
    fn tick(&mut self, now: f64) -> bool {
        if self.film.is_none() {
            return false;
        }
        let took = (now - self.last).clamp(0.0, 400.0);
        let gap = took.min(100.0);
        self.last = now;
        // Too slow (30 a second is fine: phones saving power stop there): draw fewer
        // pixels. Still far too slow with the fewest: stop, and show the still pictures.
        self.slow = self.slow * 0.94 + took * 0.06;
        let (limit, least) = if self.fast { (38.0, 0.55) } else { (45.0, 0.4) };
        if self.slow > limit && self.quality > least {
            self.quality *= 0.82;
            self.slow = 16.0;
            self.size();
        }
        // Two seconds without a break, so that a short stall doesn't end the film.
        self.struggling = if self.slow > 65.0 && self.quality <= 0.55 { self.struggling + took } else { 0.0 };
        if self.struggling > 2000.0 {
            self.gave_up = true;
            self.put_away();
            return false;
        }
        let k = 1.0 - (-gap / 130.0).exp();
        let goal = self.scrolled();
        self.speak(goal);
        self.at += (goal - self.at) * k;
        let (to, at) = (self.pointer_goal, &mut self.pointer);
        at.0 += (to.0 - at.0) * k * 0.6;
        at.1 += (to.1 - at.1) * k * 0.6;
        let moving = (goal - self.at).abs() > 0.0006 || (to.0 - at.0).abs() + (to.1 - at.1).abs() > 0.004;
        if self.fast {
            self.seconds += gap / 1000.0;
        }
        if let Some((scene, _)) = self.film.as_ref().filter(|_| self.fast || moving || !self.drawn) {
            scene.render(self.at as f32, self.seconds as f32, (self.pointer.0 as f32, self.pointer.1 as f32));
        }
        self.drawn = true;
        dom::toggle_attr(&self.layer, "data-started", self.at > 0.55);
        for (i, mark) in self.marks.iter().enumerate() {
            dom::toggle_attr(mark, "data-on", self.at.round() == i as f64 + 1.0);
        }
        (self.fast || moving) && self.visible()
    }

    fn put_away(&mut self) {
        if let Some((_, canvas)) = self.film.take() {
            canvas.remove();
        }
        dom::remove_attr(&self.root, "data-live");
        for copy in &self.words {
            dom::remove_attr(copy, "style");
        }
    }
}

#[derive(Clone)]
struct Film {
    stage: Rc<RefCell<Stage>>,
    frames: Loop,
}

impl Film {
    fn wake(&self) {
        let mut stage = self.stage.borrow_mut();
        if stage.film.is_some() && !self.frames.running() && stage.visible() {
            stage.last = dom::now();
            self.frames.wake();
        }
    }

    fn build(&self) {
        let film = self.clone();
        wasm_bindgen_futures::spawn_local(async move {
            let (run, fast, look) = {
                let mut stage = film.stage.borrow_mut();
                if stage.gave_up {
                    return;
                }
                stage.builds += 1;
                let token = |name| dom::css(&stage.root, name);
                let look = Look {
                    ink: token("--color-ink"),
                    paper: token("--color-paper"),
                    ember: token("--color-ember"),
                    muted: token("--muted"),
                    font: dom::css(&dom::body(), "font-family"),
                    dark: dom::root().get_attribute("data-theme").as_deref() == Some("dark"),
                };
                (stage.builds, stage.fast, look)
            };
            let canvas: HtmlCanvasElement = dom::create("canvas", "film-canvas absolute inset-0 block size-full", "").unchecked_into();
            let Some(scene) = Scene::new(canvas.clone(), fast, &look).await else { return };
            {
                let mut stage = film.stage.borrow_mut();
                if run != stage.builds {
                    return;
                }
                // The phone or browser may take the graphics memory back: show the stills, and start over.
                let lost = film.clone();
                dom::on(&canvas, "webglcontextlost", move |_: Event| {
                    let current = lost.stage.borrow().film.is_some() && lost.stage.borrow().builds == run;
                    if current {
                        lost.stage.borrow_mut().put_away();
                        lost.build();
                    }
                });
                let _ = stage.layer.append_child(&canvas);
                if let Some((_, old)) = stage.film.replace((scene, canvas)) {
                    old.remove();
                }
                if !fast {
                    stage.quality = 0.6 / dom::pixel_ratio().min(2.0);
                }
                stage.at = stage.scrolled();
                (stage.slow, stage.struggling) = (16.0, 0.0);
                stage.size();
                dom::set_attr(&stage.root, "data-live", "");
            }
            film.wake();
        });
    }
}

pub fn start() {
    let (Some(root), Some(layer), Some(hero)) = (dom::find("[data-film]"), dom::find("[data-film-layer]"), dom::find("[data-film-hero]")) else { return };
    if dom::reduced_motion() {
        return;
    }
    let stage = Rc::new(RefCell::new(Stage {
        marks: dom::all_within(&layer, "[data-mark]"),
        chapters: dom::all_within(&root, "[data-chapter]"),
        words: dom::all_within(&root, "[data-chapter] .film-copy"),
        root,
        layer,
        hero,
        fast: false,
        film: None,
        builds: 0,
        gave_up: false,
        at: 0.0,
        drawn: false,
        last: 0.0,
        quality: 1.0,
        slow: 16.0,
        struggling: 0.0,
        seconds: 0.0,
        pointer: (0.0, 0.0),
        pointer_goal: (0.0, 0.0),
    }));
    let frames = Loop::new({
        let stage = stage.clone();
        move |now| stage.borrow_mut().tick(now)
    });
    let film = Film { stage, frames };
    let over = film.clone();
    dom::on_leave(move || {
        over.frames.stop();
        let mut stage = over.stage.borrow_mut();
        stage.film = None;
        stage.builds += 1;
    });
    dom::when_idle(2500, move || ready(film));
}

fn ready(film: Film) {
    if !film.stage.borrow().root.is_connected() {
        return; // The visitor has already moved on.
    }
    let fast = gpu::has_graphics_chip();
    film.stage.borrow_mut().fast = fast;
    if fast || dom::scroll_y() > 40.0 {
        film.build();
    } else {
        // The first sign of a visitor.
        let waiting = Rc::new(Cell::new(true));
        for sign in ["scroll", "pointermove", "pointerdown", "keydown"] {
            let (film, waiting) = (film.clone(), waiting.clone());
            dom::on_passive(&dom::window(), sign, move |_: Event| {
                if waiting.replace(false) {
                    film.build();
                }
            });
        }
    }
    let woken = film.clone();
    dom::on_passive(&dom::window(), "scroll", move |_: Event| woken.wake());
    let woken = film.clone();
    dom::on(&dom::document(), "visibilitychange", move |_: Event| woken.wake());
    let pointed = film.clone();
    dom::on_passive(&dom::window(), "pointermove", move |event: PointerEvent| {
        if event.pointer_type() == "mouse" {
            let (w, h) = dom::viewport();
            let place = |at: i32, size: f64| (at as f64 / size - 0.5) * 2.0;
            pointed.stage.borrow_mut().pointer_goal = (place(event.client_x(), w), place(event.client_y(), h));
            pointed.wake();
        }
    });
    let sized = film.clone();
    let resized = Closure::<dyn FnMut()>::new(move || {
        sized.stage.borrow_mut().size();
        sized.wake();
    });
    if let Ok(observer) = ResizeObserver::new(resized.as_ref().unchecked_ref()) {
        observer.observe(&film.stage.borrow().layer);
        dom::on_leave(move || {
            observer.disconnect();
            drop(resized);
        });
    }
    // The theme changes the materials and the drawn cards: build the scene again.
    let changed = Closure::<dyn FnMut()>::new(move || {
        let started = film.stage.borrow().builds > 0;
        if started {
            film.build();
        }
    });
    if let Ok(observer) = MutationObserver::new(changed.as_ref().unchecked_ref()) {
        let what = MutationObserverInit::new();
        what.set_attributes(true);
        what.set_attribute_filter(&js_sys::Array::of1(&"data-theme".into()));
        let _ = observer.observe_with_options(&dom::root(), &what);
        dom::on_leave(move || {
            observer.disconnect();
            drop(changed);
        });
    }
}
