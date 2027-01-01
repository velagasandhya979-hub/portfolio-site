//! The film itself: what is on stage, and where everything is at any point of
//! its timeline. Whole numbers are the chapters: 0 the hero, 1 websites, 2 the
//! page's layers, 3 phones, 4 the chatbot, 5 automation, 6 everything together.
//! Each chapter holds for a moment (n − 0.2 to n + 0.2) so its text can be read.

use super::gpu::{Gpu, Item, Light, Material, Model};
use super::shapes::{ball, face, keyboard, slab, Route, WHOLE};
use crate::dom;
use glam::{vec2, vec3, vec4, Mat4, Vec3, Vec4};
use site_core::projects::small;
use site_core::site::{MARK_LETTER, MARK_PIXELS, MARK_SIZE};
use std::f32::consts::PI;
use wasm_bindgen::JsCast;
use wasm_bindgen_futures::JsFuture;
use web_sys::{CanvasRenderingContext2d, HtmlCanvasElement, HtmlImageElement, Path2d, WebGlTexture};

fn clamp01(v: f32) -> f32 {
    v.clamp(0.0, 1.0)
}

fn mix(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}

/// Slow in, slow out: nothing in the film starts or stops abruptly.
fn ease(t: f32) -> f32 {
    t * t * t * (t * (6.0 * t - 15.0) + 10.0)
}

/// 0 before `from`, 1 after `to`, eased between.
fn during(p: f32, from: f32, to: f32) -> f32 {
    ease(clamp01((p - from) / (to - from)))
}

/// A little past the end and back, for things that pop out.
fn pop(t: f32) -> f32 {
    match t {
        t if t <= 0.0 => 0.0,
        t if t >= 1.0 => 1.0,
        t => 1.0 + 2.2 * (t - 1.0).powi(3) + 1.2 * (t - 1.0).powi(2),
    }
}

/// Values that move from key to key: a time, then the values. Two equal keys make a hold.
type Keys<const N: usize> = [(f32, [f32; N])];

fn track<const N: usize>(keys: &Keys<N>, p: f32) -> [f32; N] {
    let next = keys[1..].iter().position(|k| p <= k.0).map_or(keys.len() - 1, |i| i + 1);
    let ((from, a), (to, b)) = (keys[next - 1], keys[next]);
    let t = ease(clamp01((p - from) / (to - from)));
    std::array::from_fn(|i| mix(a[i], b[i], t))
}

/// Distance, angle around, angle above, height looked at.
const CAMERA: &Keys<4> = &[
    (0.0, [11.1, 0.0, 0.26, 0.55]),
    (0.8, [7.9, 0.14, 0.13, 0.98]),
    (1.15, [7.6, 0.03, 0.1, 1.0]),
    (1.8, [8.9, -0.74, 0.17, 1.12]),
    (2.2, [9.1, -0.9, 0.2, 1.12]),
    (2.85, [7.6, 0.1, 0.05, 1.05]),
    (3.2, [7.3, 0.2, 0.05, 1.05]),
    (3.8, [8.3, -0.12, 0.04, 1.05]),
    (4.25, [8.1, -0.02, 0.04, 1.05]),
    (4.85, [8.0, 0.18, 0.1, 0.98]),
    (5.2, [7.9, 0.02, 0.1, 0.98]),
    (5.9, [11.6, -0.16, 0.14, 1.0]),
    (6.3, [11.1, 0.04, 0.12, 1.0]),
];
/// How far everything on stage reaches to the sides, so that it always fits.
const REACH: &Keys<1> = &[(0.0, [2.15]), (1.0, [1.85]), (1.6, [2.2]), (2.0, [2.5]), (3.0, [1.75]), (4.0, [1.98]), (5.0, [1.95]), (6.0, [2.6])];
/// x, y, z, turn, lean, lid opening.
const LAPTOP: &Keys<6> = &[
    (0.0, [0.25, -0.2, 0.0, 3.62, 0.08, 1.2]),
    (0.3, [0.15, 0.0, 0.0, 3.3, 0.05, 1.35]),
    (0.8, [0.0, 0.0, 0.0, 0.0, 0.0, 1.86]),
    (1.2, [0.0, 0.0, 0.0, 0.0, 0.0, 1.86]),
    (2.3, [0.0, 0.0, 0.0, 0.0, 0.0, 1.86]),
    (2.85, [-0.75, -0.2, -2.6, 0.45, 0.0, 1.86]),
    (3.25, [-0.8, -0.25, -2.8, 0.5, 0.0, 1.86]),
    (3.6, [-0.3, 0.9, 0.2, 1.3, 0.0, 0.7]),
    (5.3, [-0.2, 0.3, -1.0, -0.7, 0.0, 0.9]),
    (5.9, [-0.1, 0.0, -0.5, 0.2, 0.0, 1.86]),
    (6.3, [-0.1, 0.0, -0.5, 0.2, 0.0, 1.86]),
];
/// x, y, z, turn, lean, size.
const PHONE: &Keys<6> = &[
    (2.36, [0.0, 1.0, -0.9, 0.0, 0.0, 0.0]),
    (2.9, [0.62, 1.05, 1.0, -0.46, 0.04, 1.2]),
    (3.2, [0.62, 1.05, 1.0, 0.3, 0.02, 1.2]),
    (3.8, [-1.22, 1.05, 0.6, 0.5, 0.02, 1.26]),
    (4.3, [-1.22, 1.05, 0.6, 0.34, 0.02, 1.26]),
    (4.85, [-1.42, 1.5, -0.2, 0.55, 0.0, 0.74]),
    (5.3, [-1.42, 1.5, -0.2, 0.45, 0.0, 0.74]),
    (5.9, [1.62, 0.74, 0.9, -0.42, 0.0, 0.84]),
    (6.3, [1.62, 0.74, 0.9, -0.3, 0.0, 0.84]),
];

const SCREEN: (f32, f32) = (3.12, 1.95);
/// The long page: the shop's home page with its collections under it, in units of a 1000 wide page.
const HEADER: f64 = 78.0;
const PAGE: f64 = 625.0 + (625.0 - HEADER);

/// A part of the page: its crop, how far it lifts off, and how it drifts outwards.
struct Part {
    from_home: bool,
    crop: [f32; 4],
    round: f32,
    lift: f32,
    drift: (f32, f32),
    size: f32,
    /// Comes out from behind, instead of lying in its place on the page.
    hidden: bool,
}

const PARTS: [Part; 5] = [
    Part { from_home: true, crop: [0.0, 0.0, 1000.0, 78.0], round: 0.01, lift: 0.8, drift: (0.0, 0.36), size: 1.0, hidden: false },
    Part { from_home: true, crop: [90.0, 190.0, 910.0, 467.0], round: 0.012, lift: 1.45, drift: (0.0, 0.12), size: 1.0, hidden: false },
    Part { from_home: true, crop: [300.0, 484.0, 700.0, 614.0], round: 0.02, lift: 2.1, drift: (-0.05, -0.02), size: 1.0, hidden: false },
    Part { from_home: false, crop: [60.0, 206.0, 522.0, 624.0], round: 0.06, lift: 2.3, drift: (0.98, 0.5), size: 0.8, hidden: true },
    Part { from_home: false, crop: [538.0, 206.0, 940.0, 413.0], round: 0.06, lift: 2.75, drift: (0.72, -0.62), size: 0.86, hidden: true },
];

/// The shop's home and collections pages, and the shop and the property site on a phone.
const PICTURES: [&str; 4] = [
    "/work/sandya-silks/home.webp",
    "/work/sandya-silks/collections.webp",
    "/work/sandya-silks/mobile-home.webp",
    "/work/chandra-estates/mobile-home.webp",
];
/// The light all around, worked out when the site is built (gen/src/room.rs).
const ROOM: &str = "/film-room.bin";

/// Colours and the font the film takes from the page.
pub struct Look {
    pub ink: String,
    pub paper: String,
    pub ember: String,
    pub muted: String,
    pub font: String,
    pub dark: bool,
}

/// `#rrggbb` as light: three amounts from 0 to 1.
fn light_of(hex: &str) -> Vec3 {
    let n = u32::from_str_radix(hex.trim_start_matches('#'), 16).unwrap_or(0);
    tint(n)
}

fn tint(hex: u32) -> Vec3 {
    let part = |shift: u32| {
        let c = (hex >> shift & 255) as f32 / 255.0;
        if c <= 0.04045 { c / 12.92 } else { ((c + 0.055) / 1.055).powf(2.4) }
    };
    vec3(part(16), part(8), part(0))
}

fn solid(colour: Vec3, metal: f32, rough: f32) -> Material {
    Material::Solid { colour, metal, rough, curved: true, back: false }
}

const ALL: Vec4 = vec4(1.0, 1.0, 0.0, 0.0);

fn plain(colour: Vec3) -> Material {
    Material::Picture { colour, picture: None, opacity: 1.0, window: ALL }
}

fn shown(picture: &WebGlTexture) -> Material {
    Material::Picture { colour: Vec3::ONE, picture: Some(picture.clone()), opacity: 1.0, window: ALL }
}

fn moved(x: f32, y: f32, z: f32) -> Mat4 {
    Mat4::from_translation(vec3(x, y, z))
}

/// Somewhere, leaning then turned, at some size.
fn placed(at: Vec3, lean: f32, turn: f32, size: f32) -> Mat4 {
    Mat4::from_translation(at) * Mat4::from_rotation_x(lean) * Mat4::from_rotation_y(turn) * Mat4::from_scale(Vec3::splat(size))
}

/// Things this small are left out.
fn seen(size: f32) -> bool {
    size > 0.002
}

type Ctx = CanvasRenderingContext2d;

/// A canvas `w` × `h` units large, at `scale` pixels to the unit, for drawing a texture on.
fn canvas(w: f64, h: f64, scale: f64) -> Option<(HtmlCanvasElement, Ctx)> {
    let canvas: HtmlCanvasElement = dom::create("canvas", "", "").unchecked_into();
    canvas.set_width((w * scale) as u32);
    canvas.set_height((h * scale) as u32);
    let c: Ctx = canvas.get_context("2d").ok()??.unchecked_into();
    c.scale(scale, scale).ok()?;
    Some((canvas, c))
}

fn circle(c: &Ctx, x: f64, y: f64, r: f64, colour: &str) {
    c.set_fill_style_str(colour);
    c.begin_path();
    let _ = c.arc(x, y, r, 0.0, std::f64::consts::TAU);
    c.fill();
}

/// A thick card with something drawn on its front.
struct Card {
    body: Model,
    front: Model,
    colour: Vec3,
    drawing: WebGlTexture,
}

impl Card {
    fn new(gpu: &Gpu, w: f32, h: f32, r: f32, colour: &str, paint: impl FnOnce(&Ctx, f64, f64)) -> Option<Card> {
        let (width, height) = (w as f64 * 100.0, h as f64 * 100.0);
        let (canvas, c) = canvas(width, height, 5.0)?;
        paint(&c, width, height);
        Some(Card {
            body: gpu.model(&slab(w, h, r, 0.09, 0.03))?,
            front: gpu.model(&face(w, h, 0.0, WHOLE))?,
            colour: light_of(colour) * 0.6,
            drawing: gpu.drawing(&canvas)?,
        })
    }

    fn draw<'a>(&'a self, items: &mut Vec<Item<'a>>, place: Mat4) {
        let material = Material::Solid { colour: self.colour, metal: 0.0, rough: 0.6, curved: false, back: false };
        items.push(Item { model: &self.body, place, material, casts: true, shaded: false, count: None });
        items.push(item(&self.front, place * moved(0.0, 0.0, 0.0465), shown(&self.drawing)));
    }
}

fn item(model: &Model, place: Mat4, material: Material) -> Item<'_> {
    Item { model, place, material, casts: false, shaded: false, count: None }
}

/// Lines of text, in the middle of a speech bubble.
fn write(c: &Ctx, w: f64, h: f64, lines: &[&str], colour: &str, font: &str) {
    c.set_fill_style_str(colour);
    c.set_font(&format!("600 15px {font}"));
    c.set_text_baseline("middle");
    for (i, line) in lines.iter().enumerate() {
        let y = h / 2.0 + (i as f64 - (lines.len() as f64 - 1.0) / 2.0) * 15.0 * 1.38;
        let _ = c.fill_text_with_max_width(line, 16.0, y, w - 32.0);
    }
}

/// An automation step: an icon on an ember square, a title and a note.
fn step_card(gpu: &Gpu, look: &Look, title: &str, text: &str, icon: impl FnOnce(&Ctx)) -> Option<Card> {
    let (surface, words) = look.answer();
    Card::new(gpu, 1.62, 0.66, 0.12, surface, |c, w, h| {
        c.set_fill_style_str(&look.ember);
        c.begin_path();
        let _ = c.round_rect_with_f64(12.0, h / 2.0 - 19.0, 38.0, 38.0, 8.0);
        c.fill();
        c.set_stroke_style_str(&look.ink);
        c.set_line_width(3.0);
        c.set_line_cap("round");
        c.set_line_join("round");
        c.save();
        let _ = c.translate(31.0, h / 2.0);
        c.begin_path();
        icon(c);
        c.stroke();
        c.restore();
        c.set_text_baseline("alphabetic");
        c.set_fill_style_str(words);
        c.set_font(&format!("700 14px {}", look.font));
        let _ = c.fill_text_with_max_width(title, 60.0, h / 2.0 - 2.0, w - 68.0);
        c.set_fill_style_str(&look.muted);
        c.set_font(&format!("500 11px {}", look.font));
        let _ = c.fill_text_with_max_width(text, 60.0, h / 2.0 + 14.0, w - 68.0);
    })
}

impl Look {
    /// The assistant's bubbles and the steps: surface and words.
    fn answer(&self) -> (&str, &str) {
        if self.dark { ("#2b323b", &self.paper) } else { ("#f0f2f5", &self.ink) }
    }
}

async fn numbers(address: &str) -> Option<Vec<u16>> {
    let answer: web_sys::Response = JsFuture::from(dom::window().fetch_with_str(address)).await.ok()?.dyn_into().ok()?;
    if !answer.ok() {
        return None;
    }
    let bytes = JsFuture::from(answer.array_buffer().ok()?).await.ok()?;
    Some(js_sys::Uint16Array::new(&bytes).to_vec())
}

/// The shapes that make up the laptop, apart from what is on its screen.
struct Laptop {
    base: Model,
    well: Model,
    keys: Model,
    pad: Model,
    lid: Model,
    glass: Model,
    mark: Model,
    mark_drawing: WebGlTexture,
}

/// Space for the picture on narrow screens, as top and bottom in pixels: under
/// the hero's text, and above a chapter's.
#[derive(Clone, Copy, Default)]
pub struct Room {
    pub hero: (f32, f32),
    pub words: (f32, f32),
}

struct Bubble {
    card: Card,
    at: Vec3,
    turn: f32,
    /// When it pops out.
    from: f32,
}

pub struct Scene {
    gpu: Gpu,
    dark: bool,
    ember: Vec3,
    laptop: Laptop,
    page: Model,
    page_drawing: WebGlTexture,
    empty_drawing: WebGlTexture,
    parts: Vec<(Model, Model)>,
    home: WebGlTexture,
    collections: WebGlTexture,
    phone_body: Model,
    phone_glass: Model,
    phone_screen: Model,
    phone_pictures: [WebGlTexture; 2],
    bubbles: Vec<Bubble>,
    steps: Vec<(Card, Vec3, f32)>,
    route: Route,
    wire: Model,
    pulse: Model,
    floor: Model,
    size: (f32, f32),
    room: Room,
}

impl Scene {
    /// Loads and builds everything, with pauses so the page stays responsive.
    pub async fn new(screen: HtmlCanvasElement, fast: bool, look: &Look) -> Option<Scene> {
        // All of them load at once; only then are they waited for.
        // The small versions are enough unless the laptop covers more pixels than they have.
        let enough = dom::viewport().0 / 2.0 * dom::pixel_ratio().min(2.0) <= 1200.0;
        let mut images = Vec::new();
        for address in PICTURES {
            let image = HtmlImageElement::new().ok()?;
            image.set_src(&if enough { small(address) } else { address.to_string() });
            images.push(image);
        }
        let room = numbers(ROOM).await?;
        for image in &images {
            JsFuture::from(image.decode()).await.ok()?;
        }
        let [home, collections, shop, estates] = images.try_into().ok()?;
        let gpu = Gpu::new(screen, fast, &room).await?;
        dom::pause(0.0).await;

        let (long, c) = canvas(1000.0, PAGE, 1.9)?;
        c.draw_image_with_html_image_element_and_dw_and_dh(&home, 0.0, 0.0, 1000.0, 625.0).ok()?;
        let scale = f64::from(collections.natural_width()) / 1000.0;
        c.draw_image_with_html_image_element_and_sw_and_sh_and_dx_and_dy_and_dw_and_dh(
            &collections, 0.0, HEADER * scale, 1000.0 * scale, (625.0 - HEADER) * scale, 0.0, 625.0, 1000.0, 625.0 - HEADER,
        )
        .ok()?;
        let page_drawing = gpu.drawing(&long)?;
        dom::pause(0.0).await;

        // The shop's home page without its movable parts, so the layers can lift off it.
        let (empty, c) = canvas(1000.0, 625.0, 1.6)?;
        c.draw_image_with_html_image_element_and_dw_and_dh(&home, 0.0, 0.0, 1000.0, 625.0).ok()?;
        let cream = c.get_image_data(240.0, 200.0, 1.0, 1.0).ok()?.data(); // a plain spot under the header
        c.set_fill_style_str(&format!("rgb({} {} {})", cream[0], cream[1], cream[2]));
        c.fill_rect(0.0, 0.0, 1000.0, 625.0);
        circle(&c, 930.0, 296.0, 168.0, "#a7b78f");
        circle(&c, 38.0, 587.0, 86.0, "#a85a12");
        let empty_drawing = gpu.drawing(&empty)?;
        dom::pause(0.0).await;

        let (mark, c) = canvas(MARK_SIZE.0, MARK_SIZE.1, 5.0)?;
        for (path, colour) in [(MARK_LETTER, if look.dark { &look.paper } else { &look.ink }), (MARK_PIXELS, &look.ember)] {
            c.set_fill_style_str(colour);
            c.fill_with_path_2d(&Path2d::new_with_path_string(path).ok()?);
        }
        let laptop = Laptop {
            base: gpu.model(&slab(3.3, 2.26, 0.12, 0.1, 0.03))?,
            well: gpu.model(&face(2.86, 1.02, 0.05, WHOLE))?,
            keys: gpu.model(&keyboard())?,
            pad: gpu.model(&face(1.16, 0.72, 0.05, WHOLE))?,
            lid: gpu.model(&slab(3.3, 2.16, 0.12, 0.055, 0.018))?,
            glass: gpu.model(&face(3.25, 2.11, 0.1, WHOLE))?,
            mark: gpu.model(&face(0.86, 0.86 * (MARK_SIZE.1 / MARK_SIZE.0) as f32, 0.0, WHOLE))?,
            mark_drawing: gpu.drawing(&mark)?,
        };
        dom::pause(0.0).await;

        let unit = SCREEN.0 / 1000.0;
        let mut parts = Vec::new();
        for part in &PARTS {
            let (w, h) = ((part.crop[2] - part.crop[0]) * unit, (part.crop[3] - part.crop[1]) * unit);
            parts.push((gpu.model(&face(w, h, part.round, part.crop))?, gpu.model(&face(w, h, part.round, WHOLE))?));
        }
        let (home, collections) = (gpu.photo(&home)?, gpu.photo(&collections)?);
        dom::pause(0.0).await;
        let phone_pictures = [gpu.photo(&shop)?, gpu.photo(&estates)?];
        dom::pause(0.0).await;

        // The assistant: a real question and answer from the Chandra Estates demo.
        let (surface, words) = look.answer();
        let bubbles = vec![
            Bubble {
                card: Card::new(&gpu, 2.05, 0.62, 0.2, &look.ember, |c, w, h| write(c, w, h, &["What kinds of properties", "can I look at?"], &look.ink, &look.font))?,
                at: vec3(0.58, 1.8, 0.35),
                turn: -0.2,
                from: 3.62,
            },
            Bubble {
                card: Card::new(&gpu, 2.36, 0.86, 0.2, surface, |c, w, h| {
                    write(c, w, h, &["Houses, apartments, land, plots", "and farmhouses. Are you", "looking to buy or rent?"], words, &look.font)
                })?,
                at: vec3(0.66, 0.98, 0.6),
                turn: -0.14,
                from: 3.78,
            },
            Bubble {
                card: Card::new(&gpu, 1.16, 0.44, 0.2, &look.ember, |c, w, h| write(c, w, h, &["To buy"], &look.ink, &look.font))?,
                at: vec3(1.22, 0.26, 0.5),
                turn: -0.22,
                from: 3.92,
            },
        ];
        dom::pause(0.0).await;

        // Automation: one enquiry travelling along a line of steps.
        let envelope = |c: &Ctx| {
            c.rect(-9.0, -6.5, 18.0, 13.0);
            c.move_to(-9.0, -5.5);
            c.line_to(0.0, 1.5);
            c.line_to(9.0, -5.5);
        };
        let tick = |c: &Ctx| {
            c.move_to(-8.0, 0.5);
            c.line_to(-2.5, 6.0);
            c.line_to(8.0, -5.5);
        };
        let bell = |c: &Ctx| {
            let _ = c.arc(0.0, -1.0, 6.5, std::f64::consts::PI, 0.0);
            c.line_to(8.0, 5.0);
            c.line_to(-8.0, 5.0);
            c.close_path();
            c.move_to(-2.0, 8.5);
            c.line_to(2.0, 8.5);
        };
        let steps = vec![
            (step_card(&gpu, look, "New enquiry", "From your website", envelope)?, vec3(0.02, 1.72, 0.2), 0.2),
            (step_card(&gpu, look, "Details saved", "In one place", tick)?, vec3(0.98, 0.98, -0.1), -0.08),
            (step_card(&gpu, look, "You’re notified", "On your phone", bell)?, vec3(0.05, 0.22, 0.35), 0.16),
        ];
        let route = Route::new(vec![
            vec3(-1.42, 1.6, -0.3),
            vec3(-0.8, 2.0, -0.1),
            vec3(0.1, 1.72, 0.05),
            vec3(1.3, 1.6, -0.15),
            vec3(1.5, 1.05, -0.25),
            vec3(0.9, 0.5, -0.15),
            vec3(0.0, 0.22, 0.2),
            vec3(-1.1, 0.35, 0.0),
            vec3(-1.42, 1.1, -0.3),
        ]);
        Some(Scene {
            dark: look.dark,
            ember: light_of(&look.ember),
            laptop,
            page: gpu.model(&face(SCREEN.0, SCREEN.1, 0.03, WHOLE))?,
            page_drawing,
            empty_drawing,
            parts,
            home,
            collections,
            phone_body: gpu.model(&slab(0.92, 1.76, 0.13, 0.085, 0.022))?,
            phone_glass: gpu.model(&face(0.89, 1.73, 0.118, WHOLE))?,
            phone_screen: gpu.model(&face(0.83, 1.67, 0.09, WHOLE))?,
            phone_pictures,
            bubbles,
            steps,
            wire: gpu.model(&route.tube(0.017))?,
            pulse: gpu.model(&ball(0.06))?,
            floor: gpu.model(&face(24.0, 24.0, 0.0, WHOLE))?,
            route,
            size: (1.0, 1.0),
            room: Room::default(),
            gpu,
        })
    }

    pub fn resize(&mut self, width: f64, height: f64, ratio: f64, room: Room) {
        self.size = (width as f32, height as f32);
        self.room = room;
        self.gpu.resize((width * ratio).floor(), (height * ratio).floor());
    }

    /// The camera: where it is, and what it sees.
    fn camera(&self, p: f32, pointer: (f32, f32)) -> (Vec3, Mat4) {
        let (w, h) = self.size;
        let narrow = w / h < 0.95;
        let [distance, around, above, height] = track(CAMERA, p);
        // The stage is the free space beside the text (the whole width on narrow
        // screens). The camera steps back until everything fits in it.
        let words_end = if narrow { 0.0 } else { ((w - 1248.0) / 2.0 + 48.0).max(48.0) + 450.0 };
        let stage = if narrow { 0.94 } else { (w - 40.0 - words_end) / w };
        let half = (30f32.to_radians() / 2.0).tan();
        let opening = during(p, 0.15, 0.5);
        let top = mix(self.room.hero.0, self.room.words.0, opening);
        let bottom = mix(self.room.hero.1, self.room.words.1, opening);
        let tall = if narrow { mix(1.0, 1.3, opening) / (half * ((bottom - top) / h).max(0.12)) } else { 0.0 };
        let far = distance.max(track(REACH, p)[0] / (half * w / h * stage)).max(tall);
        let yaw = around + pointer.0 * 0.09;
        let pitch = above + pointer.1 * 0.05;
        let eye = vec3(yaw.sin() * pitch.cos() * far, height + pitch.sin() * far, yaw.cos() * pitch.cos() * far);
        // Objects sit beside the text on wide screens and above it on narrow ones.
        let settled = during(p, 0.25, 0.8);
        let beside = -((words_end + w - 40.0) / 2.0 / w - 0.5);
        let aside = if narrow { 0.0 } else { mix(beside.min(-0.265), beside, settled) };
        let lift = if narrow { 0.5 - (top + bottom) / 2.0 / h } else { mix(-0.25, 0.0, settled) };
        let view = moved(-2.0 * aside, 2.0 * lift, 0.0) * Mat4::perspective_rh_gl(30f32.to_radians(), w / h, 0.1, 60.0) * Mat4::look_at_rh(eye, vec3(0.0, height, 0.0), Vec3::Y);
        (eye, view)
    }

    /// Draws the film at a point of its timeline.
    pub fn render(&self, p: f32, seconds: f32, pointer: (f32, f32)) {
        let dark = self.dark;
        let float = |offset: f32, by: f32| (seconds * 0.9 + offset).sin() * by;
        let (eye, view) = self.camera(p, pointer);
        let mut items: Vec<Item> = Vec::new();

        let [x, y, z, turn, lean, open] = track(LAPTOP, p);
        let bob = if p < 0.8 { float(0.0, 0.035) * (1.0 - p) } else { 0.0 };
        // It folds itself into the phone, and comes back for the last shot.
        let size = 1.0 - during(p, 3.24, 3.52) + during(p, 5.32, 5.78);
        let laptop = placed(vec3(x, y + bob, z), lean, turn, size);
        let lit = during(p, 0.35, 0.75);
        if seen(size) {
            self.draw_laptop(&mut items, laptop, p, open, lit, &float);
        }

        let [x, y, z, turn, lean, size] = track(PHONE, p);
        if p >= 2.36 && seen(size) {
            let phone = placed(vec3(x, y + float(2.0, 0.03), z), lean, turn + float(1.0, 0.03), size);
            items.push(Item { casts: true, ..item(&self.phone_body, phone, solid(tint(0x23272d), 0.95, 0.24)) });
            items.push(Item { casts: true, ..item(&self.phone_glass, phone * moved(0.0, 0.0, 0.0432), solid(tint(0x050607), 0.5, 0.2)) });
            items.push(item(&self.phone_screen, phone * moved(0.0, 0.0, 0.0452), shown(&self.phone_pictures[0])));
            let estates = during(p, 3.35, 3.6) * (1.0 - during(p, 5.5, 5.7));
            if estates > 0.01 {
                let material = Material::Picture { colour: Vec3::ONE, picture: Some(self.phone_pictures[1].clone()), opacity: estates, window: ALL };
                items.push(item(&self.phone_screen, phone * moved(0.0, 0.0, 0.0464), material));
            }
        }

        let chatting = 1.0 - during(p, 4.35, 4.7);
        for (i, bubble) in self.bubbles.iter().enumerate() {
            let n = i as f32;
            let out = pop(clamp01((p - bubble.from) / 0.22)) * chatting;
            let back = if i < 2 { pop(clamp01((p - 5.6 - n * 0.08) / 0.25)) } else { 0.0 };
            let sway = float(n * 2.0 + 3.0, 0.028);
            let (size, at) = if p < 5.0 {
                (out, vec3(mix(-0.9, bubble.at.x, out), bubble.at.y + sway, mix(0.9, bubble.at.z, out)))
            } else {
                (back * 0.66, [vec3(1.35, 2.62 + sway, 0.0), vec3(1.6, 2.08 + sway, 0.35), Vec3::ZERO][i])
            };
            if seen(size) {
                bubble.card.draw(&mut items, placed(at, 0.0, bubble.turn + float(n + 5.0, 0.03), size));
            }
        }

        for (i, (card, at, turn)) in self.steps.iter().enumerate() {
            let n = i as f32;
            let (size, at, turn) = if p < 5.6 {
                let size = pop(clamp01((p - 4.55 - n * 0.12) / 0.24)) * (1.0 - during(p, 5.35, 5.6));
                (size, *at + Vec3::Y * float(n * 2.1 + 1.0, 0.03), *turn)
            } else {
                let end = [vec3(-1.75, 2.35, 0.1), vec3(-1.95, 1.72, 0.35), vec3(-1.7, 1.09, 0.55)][i];
                (pop(clamp01((p - 5.65 - n * 0.07) / 0.25)) * 0.7, end + Vec3::Y * float(n * 2.1 + 1.0, 0.025), 0.34)
            };
            if seen(size) {
                card.draw(&mut items, placed(at, 0.0, turn + float(n, 0.03), size));
            }
        }
        let filing = during(p, 4.5, 4.95) * (1.0 - during(p, 5.35, 5.65));
        if filing > 0.01 {
            let count = (self.wire.count as f32 / 3.0 * filing) as i32 * 3;
            items.push(Item { count: Some(count), ..item(&self.wire, Mat4::IDENTITY, plain(self.ember)) });
        }
        if filing > 0.98 {
            // On its own the enquiry keeps going round; without a graphics chip the scroll carries it.
            let at = self.route.at((seconds * 0.16 + p * 0.9).fract());
            items.push(item(&self.pulse, Mat4::from_translation(at), plain(self.ember)));
        }

        let finale = during(p, 5.55, 5.95);
        let opacity = if dark { 0.5 } else { 0.26 } * (1.0 - during(p, 2.5, 3.0) + finale) * during(p, -0.4, 0.9);
        let floor = moved(0.0, -0.055, 0.0) * Mat4::from_rotation_x(-PI / 2.0);
        items.push(Item { shaded: true, ..item(&self.floor, floor, Material::Floor { opacity }) });

        // A lamp over the keyboard, on with the screen, and the brand colour as a light from behind.
        let glow = if seen(size_of(laptop)) { lit * if dark { 5.0 } else { 2.2 } } else { 0.0 };
        let light = Light {
            view,
            eye,
            exposure: if dark { 1.05 } else { 1.12 },
            room: if dark { 0.6 } else { 0.95 },
            sun_at: vec3(-3.2, 6.5, 4.5),
            sun: Vec3::splat(if dark { 1.6 } else { 1.9 }),
            lamps: [
                (vec4(3.4, 2.4, -3.2, 14.0), (self.ember * if dark { 42.0 } else { 24.0 }).extend(1.8)),
                (laptop.transform_point3(vec3(0.0, 1.1, 0.4)).extend(5.0), (tint(0xfff1d6) * glow).extend(1.6)),
            ],
        };
        self.gpu.render(&light, &items);
    }

    fn draw_laptop<'a>(&'a self, items: &mut Vec<Item<'a>>, laptop: Mat4, p: f32, open: f32, lit: f32, float: &impl Fn(f32, f32) -> f32) {
        let dark = self.dark;
        let parts = &self.laptop;
        let metal = solid(tint(if dark { 0x4d555f } else { 0xaeb5be }), 0.95, 0.3);
        let black = solid(tint(0x0b0d10), 0.4, 0.32);
        let lying = Mat4::from_rotation_x(-PI / 2.0);
        let hinge = laptop * moved(0.0, 0.06, -1.1) * Mat4::from_rotation_x(PI / 2.0 - open);
        let lid = hinge * moved(0.0, 1.08, 0.0);
        for (model, place, material) in [
            (&parts.base, laptop * lying, metal.clone()),
            (&parts.well, laptop * moved(0.0, 0.0508, -0.36) * lying, black.clone()),
            (&parts.keys, laptop, solid(tint(0x15181c), 0.1, 0.62)),
            (&parts.pad, laptop * moved(0.0, 0.0508, 0.62) * lying, solid(tint(if dark { 0x4c545e } else { 0xb5bcc5 }), 0.85, 0.42)),
            (&parts.lid, lid, metal),
            (&parts.glass, lid * moved(0.0, 0.0, 0.0282), black),
            // The studio's mark on the back of the lid.
            (&parts.mark, lid * moved(0.0, 0.0, -0.0285) * Mat4::from_rotation_y(PI), shown(&parts.mark_drawing)),
        ] {
            items.push(Item { casts: true, shaded: true, ..item(model, place, material) });
        }

        // The visitor's scroll scrolls the page on the laptop too: 0 is its top, 1 its end.
        let screen = lid * moved(0.0, 0.0, 0.031);
        let scrolled = clamp01(1.0 - during(p, 0.55, 1.0) + during(p, 5.95, 6.3) * 0.9);
        let share = (625.0 / PAGE) as f32;
        let window = vec2(1.0, share).extend(0.0).extend((1.0 - share) * (1.0 - scrolled));
        let page = Material::Picture { colour: Vec3::splat(mix(0.12, 1.0, lit)), picture: Some(self.page_drawing.clone()), opacity: 1.0, window };
        items.push(item(&self.page, screen, page));

        // The page comes apart, then closes up again.
        let apart = during(p, 1.3, 1.9) * (1.0 - during(p, 2.3, 2.72));
        if apart <= 0.001 {
            return;
        }
        items.push(item(&self.page, screen * moved(0.0, 0.0, 0.0015), shown(&self.empty_drawing)));
        let unit = SCREEN.0 / 1000.0;
        let edge = Material::Solid { colour: tint(if dark { 0x2a3038 } else { 0xffffff }), metal: 0.0, rough: 1.0, curved: true, back: true };
        for (i, (part, (front, behind))) in PARTS.iter().zip(&self.parts).enumerate() {
            let n = i as f32;
            let t = ease(clamp01(apart * 1.35 - n * 0.07));
            if part.hidden && t <= 0.01 {
                continue;
            }
            let [left, top, right, bottom] = part.crop;
            let at = vec2(((left + right) / 2.0 - 500.0) * unit, (312.5 - (top + bottom) / 2.0) * unit);
            let from = if part.hidden { vec2(at.x * 0.4 * t, 0.0) } else { at };
            let size = if part.hidden { part.size * mix(0.3, 1.0, t) } else { 1.0 };
            let place = vec3(from.x + part.drift.0 * t, from.y + part.drift.1 * t, 0.004 + n * 0.001 + part.lift * t + float(n * 1.7, 0.02) * t);
            let place = screen * placed(place, 0.0, float(n, 0.02) * t, size);
            items.push(item(front, place, shown(if part.from_home { &self.home } else { &self.collections })));
            items.push(item(behind, place, edge.clone()));
        }
    }
}

/// The size in a placing made by `placed`.
fn size_of(place: Mat4) -> f32 {
    place.x_axis.truncate().length()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tracks_hold_their_keys_and_ends() {
        let same = |p: f32, values: [f32; 6]| track(LAPTOP, p).iter().zip(values).all(|(a, b)| (a - b).abs() < 1e-5);
        for (at, values) in LAPTOP {
            assert!(same(*at, *values), "at {at}");
        }
        assert!(same(-1.0, LAPTOP[0].1) && same(9.0, LAPTOP[LAPTOP.len() - 1].1));
    }

    #[test]
    fn eased_things_start_and_end_where_they_should() {
        assert_eq!((during(0.2, 0.2, 0.4), during(0.4, 0.2, 0.4)), (0.0, 1.0));
        assert!((during(0.3, 0.2, 0.4) - 0.5).abs() < 1e-5);
        assert_eq!((pop(0.0), pop(1.0)), (0.0, 1.0));
    }

    #[test]
    fn colours_become_light() {
        assert_eq!(light_of("#ffffff"), Vec3::ONE);
        assert!((light_of("#808080").x - 0.2158).abs() < 1e-3);
    }
}
