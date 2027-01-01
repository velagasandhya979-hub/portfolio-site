//! The studio's name in the hero, rebuilt from fine square pixels sampled from
//! the real letters. The pixels flow out and settle back in a wave, drift
//! gently, flow around the pointer and burst where you click or tap.
//!
//! The real heading stays in the page; its letters are only hidden (data-live)
//! once the pixels are drawn, so if anything fails the plain name shows. Starts
//! once the page is idle, pauses off screen, and with reduced motion is still.

use crate::dom::{self, Loop};
use std::cell::RefCell;
use std::f64::consts::TAU;
use std::rc::Rc;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{
    CanvasRenderingContext2d, Element, Event, HtmlCanvasElement, IntersectionObserver, IntersectionObserverEntry, MutationObserver,
    MutationObserverInit, Path2d, PointerEvent, ResizeObserver,
};

// Clay is an illustration colour only, the same in both themes.
const CLAY: &str = "#CC7240";

fn random() -> f64 {
    js_sys::Math::random()
}

#[derive(Clone, Copy)]
struct Pixel {
    // Home, position and velocity.
    hx: f32,
    hy: f32,
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    phase: f32,
    size: f32,
    accent: bool,
    loose: bool,
    kicked: bool,
}

struct Wave {
    start: f64,
    strength: f64,
}

struct Name {
    canvas: HtmlCanvasElement,
    ctx: CanvasRenderingContext2d,
    host: Element,
    text: Element,
    pixels: Vec<Pixel>,
    dpr: f64,
    drift: f64,
    span: (f64, f64),
    fg: String,
    ember: String,
    pointer: Option<(f64, f64)>,
    wave: Wave,
    next_wave: f64,
    last: f64,
    wake_timer: i32,
    on_screen: bool,
    coarse: bool,
}

impl Name {
    fn read_colours(&mut self) {
        for (slot, name, fallback) in [(&mut self.fg, "--fg", "#15181C"), (&mut self.ember, "--pixel", "#FF5024")] {
            let value = dom::css(&self.host, name);
            *slot = if value.is_empty() { fallback.into() } else { value };
        }
    }

    /// Samples the name's real letters (same font, size and spacing) into fine pixels.
    fn sample(&mut self) -> Option<()> {
        let frame = self.host.get_bounding_client_rect();
        let text = &self.text;
        let size: f64 = dom::css(text, "font-size").trim_end_matches("px").parse().ok()?;
        let font = format!("{} {}px {}", dom::css(text, "font-weight"), size, dom::css(text, "font-family"));
        // About 48 pixels to the letter height; never so fine that phones work hard.
        let step = (size / 48.0).max(if self.coarse { 2.6 } else { 2.4 });
        let pixel = step * 0.8;
        let jitter = step * 0.1;
        self.drift = step * 0.18;
        let mut points: Vec<(f64, f64, bool)> = Vec::new();

        let scratch: HtmlCanvasElement = dom::create("canvas", "", "").unchecked_into();
        let options = js_sys::Object::new();
        js_sys::Reflect::set(&options, &"willReadFrequently".into(), &true.into()).ok()?;
        let s: CanvasRenderingContext2d = scratch.get_context_with_context_options("2d", &options).ok()??.unchecked_into();

        let lines = self.text.children();
        for i in 0..lines.length() {
            let line = lines.item(i)?;
            let words = line.text_content().unwrap_or_default();
            let r = line.get_bounding_client_rect();
            if words.is_empty() || r.width() == 0.0 {
                continue;
            }
            let pad = (step * 2.0).ceil();
            let width = r.width().ceil() + pad * 2.0;
            let height = r.height().ceil() + pad * 2.0;
            scratch.set_width(width as u32);
            scratch.set_height(height as u32);
            s.set_font(&font);
            let _ = js_sys::Reflect::set(&s, &"letterSpacing".into(), &dom::css(&self.text, "letter-spacing").into());
            s.set_text_baseline("alphabetic");
            s.set_fill_style_str("#000");
            let m = s.measure_text(&words).ok()?;
            let or = |v: f64, fallback: f64| if v.is_finite() && v != 0.0 { v } else { fallback };
            let ascent = or(m.font_bounding_box_ascent(), size * 0.8);
            let descent = or(m.font_bounding_box_descent(), size * 0.2);
            // Where CSS puts the baseline in this line box.
            let baseline = (r.height() - (ascent + descent)) / 2.0 + ascent;
            s.fill_text(&words, pad, pad + baseline).ok()?;
            let data = s.get_image_data(0.0, 0.0, width, height).ok()?.data();
            let (left, top) = (r.left() - frame.left() - pad, r.top() - frame.top() - pad);
            let mut py = step / 2.0;
            while py < height {
                let mut px = step / 2.0;
                while px < width {
                    if data[(py as usize * width as usize + px as usize) * 4 + 3] > 140 {
                        points.push((left + px + (random() * 2.0 - 1.0) * jitter, top + py + (random() * 2.0 - 1.0) * jitter, false));
                    }
                    px += step;
                }
                py += step;
            }
        }
        let letters = points.len();
        if letters == 0 {
            return None;
        }
        // A few loose pixels just off the letters, drifting more freely.
        for _ in 0..(letters as f64 * 0.03).round() as usize {
            let (x, y, _) = points[(random() * letters as f64) as usize];
            let angle = random() * TAU;
            let distance = step * 2.0 + random().powf(1.6) * step * 14.0;
            points.push((x + angle.cos() * distance, y + angle.sin() * distance, true));
        }
        self.span = points.iter().fold((f64::MAX, f64::MIN), |(a, b), p| (a.min(p.0), b.max(p.0)));
        self.pixels = points
            .into_iter()
            .map(|(x, y, loose)| {
                let (x, y) = (x as f32, y as f32);
                Pixel {
                    hx: x,
                    hy: y,
                    x,
                    y,
                    vx: 0.0,
                    vy: 0.0,
                    phase: (random() * TAU) as f32,
                    size: (pixel * (1.0 - random() * 0.2) * if loose { 0.75 } else { 1.0 }) as f32,
                    accent: random() < if loose { 0.25 } else { 0.03 },
                    loose,
                    kicked: false,
                }
            })
            .collect();
        Some(())
    }

    /// Starts a wave that runs through the name from left to right.
    fn start_wave(&mut self, now: f64, strength: f64) {
        self.wave = Wave { start: now, strength };
        self.pixels.iter_mut().for_each(|p| p.kicked = false);
        self.next_wave = now + 7000.0 + random() * 3000.0;
    }

    fn update(&mut self, now: f64, dt: f64) {
        let k = dt / 16.7;
        let t = (now / 1000.0) as f32;
        // The wave front kicks each pixel once as it passes, along a flowing current.
        if self.wave.strength > 0.0 {
            let progress = (now - self.wave.start) / 1500.0;
            let front = (self.span.0 - 40.0 + progress * (self.span.1 - self.span.0 + 80.0)) as f32;
            let strength = self.wave.strength;
            if progress > 1.15 {
                self.wave.strength = 0.0;
            }
            for p in self.pixels.iter_mut().filter(|p| !p.kicked && p.hx <= front) {
                p.kicked = true;
                let angle = -0.5 + (p.hy * 0.045 + p.hx * 0.006 + p.phase * 0.3).sin() * 0.9;
                let speed = (strength * (0.55 + random() * 0.75)) as f32;
                p.vx += angle.cos() * speed;
                p.vy += angle.sin() * speed;
            }
        } else if now > self.next_wave {
            self.start_wave(now, 2.6);
        }

        let radius: f32 = if self.coarse { 70.0 } else { 110.0 };
        let spring = (0.055 * k) as f32;
        let damping = 0.87f64.powf(k) as f32;
        let k = k as f32;
        // On touch screens the idle drift would be under a pixel: skip it, so the loop can sleep.
        let sway = if self.coarse { 0.0 } else { self.drift as f32 };
        let pointer = self.pointer.map(|(x, y)| (x as f32, y as f32));
        for p in &mut self.pixels {
            let reach = if p.loose { sway * 6.0 } else { sway };
            let pace = if p.loose { 0.45 } else { 1.0 };
            let tx = p.hx + (p.hy * 0.05 + t * 1.3 * pace + p.phase).sin() * reach;
            let ty = p.hy + (p.hx * 0.04 + t * 1.1 * pace + p.phase).cos() * reach;
            let mut ax = (tx - p.x) * spring;
            let mut ay = (ty - p.y) * spring;
            if let Some((px, py)) = pointer {
                let (dx, dy) = (p.x - px, p.y - py);
                let d2 = dx * dx + dy * dy;
                if d2 < radius * radius {
                    let d = d2.sqrt() + 0.01;
                    let f = (1.0 - d / radius).powi(2) * 2.4 * k;
                    // Push away, with a swirl so the pixels flow round the pointer.
                    ax += (dx / d) * f - (dy / d) * f * 0.7;
                    ay += (dy / d) * f + (dx / d) * f * 0.7;
                }
            }
            p.vx = (p.vx + ax) * damping;
            p.vy = (p.vy + ay) * damping;
            p.x += p.vx * k;
            p.y += p.vy * k;
        }
    }

    fn draw(&self) {
        let ctx = &self.ctx;
        let _ = ctx.set_transform(1.0, 0.0, 0.0, 1.0, 0.0, 0.0);
        ctx.clear_rect(0.0, 0.0, self.canvas.width() as f64, self.canvas.height() as f64);
        let _ = ctx.set_transform(self.dpr, 0.0, 0.0, self.dpr, 0.0, 0.0);
        // Sorted in one pass: the text colour, then clay and ember where the pixels are pushed.
        let Ok(tones) = (0..3).map(|_| Path2d::new()).collect::<Result<Vec<_>, _>>() else { return };
        for p in &self.pixels {
            let moved = (p.x - p.hx).abs() + (p.y - p.hy).abs();
            let s = p.size as f64;
            let tone = if p.accent || moved > 16.0 { 2 } else if moved > 6.0 { 1 } else { 0 };
            tones[tone].rect(p.x as f64 - s / 2.0, p.y as f64 - s / 2.0, s, s);
        }
        for (path, colour) in tones.iter().zip([self.fg.as_str(), CLAY, self.ember.as_str()]) {
            ctx.set_fill_style_str(colour);
            ctx.fill_with_path_2d(path);
        }
    }

    /// Nothing is moving: no wave, no pointer, every pixel at rest.
    fn settled(&self) -> bool {
        self.wave.strength <= 0.0
            && self.pointer.is_none()
            && self.pixels.iter().all(|p| p.vx.abs() + p.vy.abs() <= 0.01 && (p.x - p.hx).abs() + (p.y - p.hy).abs() <= 0.5)
    }

    fn still_frame(&mut self) {
        for p in &mut self.pixels {
            (p.x, p.y, p.vx, p.vy) = (p.hx, p.hy, 0.0, 0.0);
        }
        self.draw();
    }

    /// Takes the canvas size from the hero and draws the name afresh.
    fn layout(&mut self) -> bool {
        let frame = self.host.get_bounding_client_rect();
        self.dpr = dom::pixel_ratio().min(2.0);
        self.read_colours();
        if self.sample().is_none() {
            return false;
        }
        self.canvas.set_width((frame.width() * self.dpr).round() as u32);
        self.canvas.set_height((frame.height() * self.dpr).round() as u32);
        self.draw();
        dom::set_attr(&self.text, "data-live", "");
        true
    }

    fn burst(&mut self, px: f64, py: f64) {
        for p in &mut self.pixels {
            let (dx, dy) = (p.x as f64 - px, p.y as f64 - py);
            let d = dx.hypot(dy) + 0.01;
            if d <= 160.0 {
                let f = (1.0 - d / 160.0) * 9.0;
                p.vx += (dx / d * f) as f32;
                p.vy += (dy / d * f) as f32;
            }
        }
    }
}

type Shared = Rc<RefCell<Name>>;

fn run(name: &Shared, frames: &Loop) {
    frames.stop();
    let mut n = name.borrow_mut();
    dom::clear_timeout(n.wake_timer);
    if n.pixels.is_empty() {
        return;
    }
    if dom::reduced_motion() {
        n.still_frame();
    } else if n.on_screen && dom::visible_tab() {
        n.last = dom::now();
        frames.wake();
    }
}

pub fn start() {
    let Some(canvas) = dom::find("canvas[data-name]") else { return };
    let (Some(host), Some(text)) = (canvas.parent_element(), dom::find("[data-particle-text]")) else { return };
    let canvas: HtmlCanvasElement = canvas.unchecked_into();
    let Ok(Some(ctx)) = canvas.get_context("2d") else { return };
    let name: Shared = Rc::new(RefCell::new(Name {
        canvas,
        ctx: ctx.unchecked_into(),
        host: host.clone(),
        text: text.clone(),
        pixels: Vec::new(),
        dpr: 1.0,
        drift: 1.0,
        span: (0.0, 0.0),
        fg: String::new(),
        ember: String::new(),
        pointer: None,
        wave: Wave { start: 0.0, strength: 0.0 },
        next_wave: 0.0,
        last: 0.0,
        wake_timer: 0,
        on_screen: true,
        coarse: dom::matches("(pointer: coarse)"),
    }));

    // The loop wakes itself again through `frames`, so it is created in two steps.
    let holder: Rc<RefCell<Option<Loop>>> = Rc::default();
    let frames = Loop::new({
        let (name, holder) = (name.clone(), holder.clone());
        move |now| {
            let mut n = name.borrow_mut();
            // Touch screens run at 30 frames a second.
            let gap = if n.coarse { 1000.0 / 30.0 - 2.0 } else { 0.0 };
            if now - n.last < gap {
                return true;
            }
            let dt = (now - n.last).clamp(0.0, 64.0);
            n.last = now;
            n.update(now, dt);
            n.draw();
            // Sleep until the next wave once everything has settled.
            if n.coarse && n.settled() {
                let (name_, holder) = (name.clone(), holder.clone());
                n.wake_timer = dom::timeout(n.next_wave - dom::now(), move || {
                    if let Some(frames) = holder.borrow().as_ref() {
                        run(&name_, frames);
                    }
                });
                return false;
            }
            true
        }
    });
    *holder.borrow_mut() = Some(frames.clone());

    let (name_, frames_) = (name.clone(), frames.clone());
    dom::on_leave(move || {
        frames.stop();
        holder.take();
    });
    dom::when_idle(2000, move || {
        let (name, frames) = (name_, frames_);
        if !name.borrow().canvas.is_connected() {
            return; // The visitor has already moved on.
        }
        if name.borrow_mut().layout() {
            if !dom::reduced_motion() {
                name.borrow_mut().start_wave(dom::now() + 120.0, 7.0);
            }
            run(&name, &frames);
        }
        observe(&name, &frames);
    });
}

fn observe(name: &Shared, frames: &Loop) {
    let (host, text) = (name.borrow().host.clone(), name.borrow().text.clone());

    // Redraw when the hero or the name changes size (not for the first, automatic call).
    let redraw = Loop::new({
        let (name, frames) = (name.clone(), frames.clone());
        move |_| {
            if name.borrow_mut().layout() {
                run(&name, &frames);
            }
            false
        }
    });
    let mut first = true;
    let resized = Closure::<dyn FnMut()>::new(move || {
        if !std::mem::replace(&mut first, false) {
            redraw.wake();
        }
    });
    if let Ok(observer) = ResizeObserver::new(resized.as_ref().unchecked_ref()) {
        observer.observe(&host);
        observer.observe(&text);
        dom::on_leave(move || {
            observer.disconnect();
            drop(resized);
        });
    }

    // The theme switch changes the colours: repaint with the new ones.
    let repaint = Closure::<dyn FnMut()>::new({
        let name = name.clone();
        move || {
            let mut n = name.borrow_mut();
            n.read_colours();
            if dom::reduced_motion() {
                n.still_frame();
            } else {
                n.draw();
            }
        }
    });
    if let Ok(observer) = MutationObserver::new(repaint.as_ref().unchecked_ref()) {
        let options = MutationObserverInit::new();
        options.set_attributes(true);
        let _ = observer.observe_with_options(&dom::root(), &options);
        dom::on_leave(move || {
            observer.disconnect();
            drop(repaint);
        });
    }

    let seen = Closure::<dyn FnMut(js_sys::Array)>::new({
        let (name, frames) = (name.clone(), frames.clone());
        move |entries: js_sys::Array| {
            let last: IntersectionObserverEntry = entries.get(entries.length().saturating_sub(1)).unchecked_into();
            name.borrow_mut().on_screen = last.is_intersecting();
            run(&name, &frames);
        }
    });
    if let Ok(observer) = IntersectionObserver::new(seen.as_ref().unchecked_ref()) {
        observer.observe(&host);
        dom::on_leave(move || {
            observer.disconnect();
            drop(seen);
        });
    }

    {
        let (name, frames) = (name.clone(), frames.clone());
        dom::on(&dom::document(), "visibilitychange", move |_: Event| run(&name, &frames));
    }
    {
        let (name, frames, host_) = (name.clone(), frames.clone(), host.clone());
        dom::on_passive(&host, "pointermove", move |event: PointerEvent| {
            let r = host_.get_bounding_client_rect();
            let was_inside = name.borrow().pointer.is_some();
            name.borrow_mut().pointer = Some((event.client_x() as f64 - r.left(), event.client_y() as f64 - r.top()));
            if !was_inside && !frames.running() {
                run(&name, &frames);
            }
        });
    }
    {
        let name = name.clone();
        dom::on_passive(&host, "pointerleave", move |_: PointerEvent| name.borrow_mut().pointer = None);
    }
    // A click or tap: the nearby pixels burst outwards and flow back.
    let (name, frames, host_) = (name.clone(), frames.clone(), host.clone());
    dom::on_passive(&host, "pointerdown", move |event: PointerEvent| {
        if dom::reduced_motion() {
            return;
        }
        let r = host_.get_bounding_client_rect();
        name.borrow_mut().burst(event.client_x() as f64 - r.left(), event.client_y() as f64 - r.top());
        if !frames.running() {
            run(&name, &frames);
        }
    });
}
