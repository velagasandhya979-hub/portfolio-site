//! Drawing with WebGL 2. The lighting follows three.js's standard material
//! (MIT), which the film was designed with, so both versions look the same.

use super::shapes::Shape;
use crate::dom;
use glam::{Mat3, Mat4, Vec3, Vec4};
use js_sys::{Float32Array, Uint16Array, Uint32Array};
use std::collections::HashMap;
use wasm_bindgen::{JsCast, JsValue};
use web_sys::{HtmlCanvasElement, HtmlImageElement, WebGl2RenderingContext as Gl, WebGlFramebuffer, WebGlProgram, WebGlTexture, WebGlUniformLocation, WebGlVertexArrayObject};

/// Names browsers give when the processor has to do the graphics chip's work.
const SOFTWARE: [&str; 5] = ["swiftshader", "llvmpipe", "softpipe", "software", "basic render"];
const UNMASKED_RENDERER: u32 = 0x9246;
const COMPLETION_STATUS: u32 = 0x91B1;
const ANISOTROPY: u32 = 0x84FE;
const MOST_ANISOTROPY: u32 = 0x84FF;
const SHADOW_SIZE: i32 = 1024;

const VERTEX: &str = r#"#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
uniform mat4 model, view, sunView;
uniform mat3 turn;
uniform vec4 window;
out vec3 vAt, vNormal;
out vec2 vUv;
out vec3 vSun;
void main() {
  vec4 at = model * vec4(position, 1.0);
  vAt = at.xyz;
  vNormal = turn * normal;
  vUv = uv * window.xy + window.zw;
  // Looking up the shadow a little off the surface keeps it from shading itself.
  vSun = (sunView * vec4(at.xyz + normalize(vNormal) * 0.02, 1.0)).xyz * 0.5 + 0.5;
  gl_Position = view * at;
}"#;

const SHARED: &str = r#"#version 300 es
precision highp float;
precision highp sampler2D;
precision highp samplerCube;
precision highp sampler2DShadow;
in vec3 vAt, vNormal;
in vec2 vUv;
in vec3 vSun;
out vec4 result;
uniform vec3 colour;
uniform float opacity, exposure;
uniform sampler2DShadow shadows;
uniform bool shaded;
const float PI = 3.141592653589793;

vec3 screen(vec3 c) {
  return mix(pow(max(c, 0.0), vec3(1.0 / 2.4)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
}
// The ACES film curve.
vec3 film(vec3 c) {
  c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * (c * exposure / 0.6);
  c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081);
  return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c, 0.0, 1.0);
}
// How much of the sun gets here: five soft samples on a disc, turned differently at every pixel.
float sunlight() {
  vec3 p = vec3(vSun.xy, vSun.z - 0.0006);
  if (!shaded || any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p, vec3(1.0)))) return 1.0;
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 2.0 * PI;
  float light = 0.0;
  for (int i = 0; i < 5; i++) {
    float r = sqrt((float(i) + 0.5) / 5.0) * 9.0 / 1024.0, a = float(i) * 2.399963229728653 + turn;
    light += texture(shadows, vec3(p.xy + vec2(cos(a), sin(a)) * r, p.z));
  }
  return light / 5.0;
}
"#;

/// Metal, plastic and card, lit by the sun, two lamps and the room.
const SOLID: &str = r#"
uniform float metal, rough, room;
uniform bool curved;
uniform vec3 eye, sunWay, sunColour;
uniform vec4 lampAt[2], lampColour[2]; // place and reach; colour and fall-off
uniform samplerCube shine, matt;

vec3 fresnel(vec3 f0, float c) { return f0 + (1.0 - f0) * exp2((-5.55473 * c - 6.98316) * c); }

// What the surface throws back of light from one way, for light of strength 1 falling straight on it.
vec3 bounce(vec3 n, vec3 v, vec3 l, vec3 albedo, vec3 f0, float r, vec3 extra) {
  float nl = clamp(dot(n, l), 0.0, 1.0);
  if (nl <= 0.0) return vec3(0.0);
  vec3 h = normalize(l + v);
  float nv = clamp(dot(n, v), 0.0, 1.0), nh = clamp(dot(n, h), 0.0, 1.0), vh = clamp(dot(v, h), 0.0, 1.0);
  float a2 = r * r * r * r;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float spread = a2 / (PI * d * d);
  float hidden = 0.5 / max(nl * sqrt(a2 + (1.0 - a2) * nv * nv) + nv * sqrt(a2 + (1.0 - a2) * nl * nl), 1e-6);
  return nl * (fresnel(f0, vh) * spread * hidden * extra + albedo / PI * (1.0 - fresnel(vec3(0.04), vh)));
}
// One bounce and the light that bounces more than once between tiny facets.
vec3 gathered(vec3 f0, vec2 ab) {
  vec3 once = f0 * ab.x + ab.y;
  float lost = 1.0 - ab.x - ab.y;
  vec3 mean = f0 + (1.0 - f0) * 0.047619;
  return once + once * mean / (1.0 - lost * mean) * lost;
}
void main() {
  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 v = normalize(eye - vAt);
  vec3 bend = max(abs(dFdx(n)), abs(dFdy(n)));
  float r = min(max(rough, 0.045) + max(max(bend.x, bend.y), bend.z), 1.0);
  float nv = clamp(dot(n, v), 0.0, 1.0);
  vec3 albedo = colour * (1.0 - metal), f0 = mix(vec3(0.04), colour, metal);
  // How much a rough surface reflects in total, at this angle.
  vec4 k = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a4 = min(k.x * k.x, exp2(-9.28 * nv)) * k.x + k.y;
  vec2 ab = vec2(-1.04, 1.04) * a4 + k.zw;
  vec3 extra = 1.0 + f0 * (1.0 / (ab.x + ab.y) - 1.0);

  vec3 light = bounce(n, v, sunWay, albedo, f0, r, extra) * sunColour * sunlight();
  for (int i = 0; i < 2; i++) {
    vec3 to = lampAt[i].xyz - vAt;
    float d = length(to), edge = clamp(1.0 - pow(d / lampAt[i].w, 4.0), 0.0, 1.0);
    light += bounce(n, v, to / d, albedo, f0, r, extra) * lampColour[i].rgb * edge * edge / max(pow(d, lampColour[i].w), 0.01);
  }
  vec3 way = normalize(mix(reflect(-v, n), n, r * r * r * r));
  vec3 plastic = gathered(vec3(0.04), ab);
  light += room * textureLod(shine, way, (r - 0.2) * 5.0).r * mix(plastic, gathered(colour, ab), metal);
  light += room * textureLod(matt, n, 0.0).r * albedo * (1.0 - plastic);
  result = vec4(screen(curved ? film(light) : light), opacity);
}"#;

/// A picture or a plain colour, shown exactly as it is.
const PICTURE: &str = r#"
uniform sampler2D picture;
void main() {
  vec4 c = texture(picture, vUv);
  result = vec4(screen(c.rgb * colour), c.a * opacity);
}"#;

/// The floor: nothing but the shadow on it.
const FLOOR: &str = r#"
void main() {
  result = vec4(0.0, 0.0, 0.0, opacity * (1.0 - sunlight()));
}"#;

const NOTHING: &str = "#version 300 es\nprecision mediump float;\nvoid main() {}";

struct Program {
    program: WebGlProgram,
    places: HashMap<&'static str, Option<WebGlUniformLocation>>,
}

const UNIFORMS: &[&str] = &[
    "model", "view", "sunView", "turn", "window", "colour", "opacity", "exposure", "shadows", "shaded", "metal", "rough", "room", "curved", "eye",
    "sunWay", "sunColour", "lampAt", "lampColour", "shine", "matt", "picture",
];

/// A shape in the graphics chip's memory.
#[derive(Clone)]
pub struct Model {
    array: WebGlVertexArrayObject,
    pub count: i32,
}

#[derive(Clone)]
pub enum Material {
    /// Metal, plastic or card. `curved` runs it through the film curve.
    Solid { colour: Vec3, metal: f32, rough: f32, curved: bool, back: bool },
    /// A picture (or a plain colour) exactly as it is. `window` is the part shown: size, then place.
    Picture { colour: Vec3, picture: Option<WebGlTexture>, opacity: f32, window: Vec4 },
    Floor { opacity: f32 },
}

pub struct Item<'a> {
    pub model: &'a Model,
    pub place: Mat4,
    pub material: Material,
    pub casts: bool,
    pub shaded: bool,
    /// Draws only the first so many corners.
    pub count: Option<i32>,
}

/// Everything about a frame that isn't an object.
pub struct Light {
    pub view: Mat4,
    pub eye: Vec3,
    pub exposure: f32,
    pub room: f32,
    pub sun_at: Vec3,
    pub sun: Vec3,
    /// Place and reach, colour and fall-off.
    pub lamps: [(Vec4, Vec4); 2],
}

pub struct Gpu {
    gl: Gl,
    solid: Program,
    picture: Program,
    floor: Program,
    depth: Program,
    /// Without a graphics chip nothing casts a shadow: that costs the most.
    fast: bool,
    shadow: (WebGlFramebuffer, WebGlTexture),
    shine: WebGlTexture,
    matt: WebGlTexture,
    white: WebGlTexture,
    /// How sharp pictures stay when seen at an angle, if the browser can.
    anisotropy: Option<f32>,
    canvas: HtmlCanvasElement,
}

fn context(canvas: &HtmlCanvasElement, antialias: bool) -> Option<Gl> {
    let options = js_sys::Object::new();
    for (name, value) in [("alpha", JsValue::TRUE), ("antialias", antialias.into()), ("powerPreference", "high-performance".into())] {
        js_sys::Reflect::set(&options, &name.into(), &value).ok()?;
    }
    canvas.get_context_with_context_options("webgl2", &options).ok()??.dyn_into().ok()
}

fn forget(gl: &Gl) {
    if let Ok(Some(extension)) = gl.get_extension("WEBGL_lose_context") {
        if let Ok(lose) = js_sys::Reflect::get(&extension, &"loseContext".into()).and_then(|f| f.dyn_into::<js_sys::Function>()) {
            let _ = lose.call0(&extension);
        }
    }
}

/// Whether this device draws 3D with a graphics chip. Asks a throwaway canvas once.
pub fn has_graphics_chip() -> bool {
    let canvas: HtmlCanvasElement = dom::create("canvas", "", "").unchecked_into();
    let Some(gl) = context(&canvas, false) else { return false };
    let named = gl.get_extension("WEBGL_debug_renderer_info").ok().flatten().is_some();
    let name = if named { gl.get_parameter(UNMASKED_RENDERER).ok().and_then(|v| v.as_string()).unwrap_or_default() } else { String::new() };
    forget(&gl);
    let name = name.to_lowercase();
    !SOFTWARE.iter().any(|s| name.contains(s))
}

fn program(gl: &Gl, fragment: &str) -> Option<WebGlProgram> {
    let program = gl.create_program()?;
    for (kind, source) in [(Gl::VERTEX_SHADER, VERTEX), (Gl::FRAGMENT_SHADER, fragment)] {
        let shader = gl.create_shader(kind)?;
        gl.shader_source(&shader, source);
        gl.compile_shader(&shader);
        gl.attach_shader(&program, &shader);
    }
    gl.link_program(&program);
    Some(program)
}

impl Gpu {
    /// Prepares the chip. `room` is the light worked out by the page generator.
    pub async fn new(canvas: HtmlCanvasElement, fast: bool, room: &[u16]) -> Option<Gpu> {
        let gl = context(&canvas, fast)?;
        let sources = [format!("{SHARED}{SOLID}"), format!("{SHARED}{PICTURE}"), format!("{SHARED}{FLOOR}"), NOTHING.to_string()];
        let programs: Vec<WebGlProgram> = sources.iter().filter_map(|source| program(&gl, source)).collect();
        // Asking for the result too early makes the page wait for the graphics driver.
        if gl.get_extension("KHR_parallel_shader_compile").ok().flatten().is_some() {
            while !programs.iter().all(|p| gl.get_program_parameter(p, COMPLETION_STATUS).is_truthy()) && !gl.is_context_lost() {
                dom::pause(10.0).await;
            }
        }
        let mut ready = programs.into_iter().map(|program| {
            if !gl.get_program_parameter(&program, Gl::LINK_STATUS).is_truthy() {
                web_sys::console::warn_1(&format!("film: {}", gl.get_program_info_log(&program).unwrap_or_default()).into());
                return None;
            }
            let places = UNIFORMS.iter().map(|name| (*name, gl.get_uniform_location(&program, name))).collect();
            Some(Program { program, places })
        });
        let (solid, picture, floor, depth) = (ready.next()??, ready.next()??, ready.next()??, ready.next()??);
        drop(ready);

        let sharp = gl.get_extension("EXT_texture_filter_anisotropic").ok().flatten().is_some();
        let anisotropy = sharp.then(|| gl.get_parameter(MOST_ANISOTROPY).ok().and_then(|v| v.as_f64()).unwrap_or(1.0).min(8.0) as f32);
        let (shine, rest) = cube(&gl, room, &[32, 16, 8, 4, 2])?;
        let (matt, _) = cube(&gl, rest, &[8])?;
        let shadow = shadow_map(&gl, if fast { SHADOW_SIZE } else { 1 })?;
        let white = gl.create_texture()?;
        gl.bind_texture(Gl::TEXTURE_2D, Some(&white));
        gl.tex_image_2d_with_i32_and_i32_and_i32_and_format_and_type_and_opt_u8_array(Gl::TEXTURE_2D, 0, Gl::RGBA as i32, 1, 1, 0, Gl::RGBA, Gl::UNSIGNED_BYTE, Some(&[255; 4])).ok()?;
        gl.tex_parameteri(Gl::TEXTURE_2D, Gl::TEXTURE_MIN_FILTER, Gl::LINEAR as i32);
        gl.enable(Gl::DEPTH_TEST);
        gl.depth_func(Gl::LEQUAL);
        gl.blend_func_separate(Gl::SRC_ALPHA, Gl::ONE_MINUS_SRC_ALPHA, Gl::ONE, Gl::ONE_MINUS_SRC_ALPHA);
        Some(Gpu { gl, solid, picture, floor, depth, fast, shadow, shine, matt, white, anisotropy, canvas })
    }

    pub fn model(&self, shape: &Shape) -> Option<Model> {
        let gl = &self.gl;
        let array = gl.create_vertex_array()?;
        gl.bind_vertex_array(Some(&array));
        gl.bind_buffer(Gl::ARRAY_BUFFER, gl.create_buffer().as_ref());
        gl.buffer_data_with_array_buffer_view(Gl::ARRAY_BUFFER, &Float32Array::from(shape.vertices.as_slice()), Gl::STATIC_DRAW);
        gl.bind_buffer(Gl::ELEMENT_ARRAY_BUFFER, gl.create_buffer().as_ref());
        gl.buffer_data_with_array_buffer_view(Gl::ELEMENT_ARRAY_BUFFER, &Uint32Array::from(shape.indices.as_slice()), Gl::STATIC_DRAW);
        for (i, (size, from)) in [(3, 0), (3, 12), (2, 24)].into_iter().enumerate() {
            gl.enable_vertex_attrib_array(i as u32);
            gl.vertex_attrib_pointer_with_i32(i as u32, size, Gl::FLOAT, false, 32, from);
        }
        gl.bind_vertex_array(None);
        Some(Model { array, count: shape.indices.len() as i32 })
    }

    fn texture(&self, upload: impl FnOnce(&Gl) -> Result<(), JsValue>) -> Option<WebGlTexture> {
        let gl = &self.gl;
        let texture = gl.create_texture()?;
        gl.active_texture(Gl::TEXTURE0);
        gl.bind_texture(Gl::TEXTURE_2D, Some(&texture));
        gl.pixel_storei(Gl::UNPACK_FLIP_Y_WEBGL, 1);
        let uploaded = upload(gl);
        gl.pixel_storei(Gl::UNPACK_FLIP_Y_WEBGL, 0);
        uploaded.ok()?;
        gl.generate_mipmap(Gl::TEXTURE_2D);
        gl.tex_parameteri(Gl::TEXTURE_2D, Gl::TEXTURE_MIN_FILTER, Gl::LINEAR_MIPMAP_LINEAR as i32);
        gl.tex_parameteri(Gl::TEXTURE_2D, Gl::TEXTURE_WRAP_S, Gl::CLAMP_TO_EDGE as i32);
        gl.tex_parameteri(Gl::TEXTURE_2D, Gl::TEXTURE_WRAP_T, Gl::CLAMP_TO_EDGE as i32);
        if let Some(anisotropy) = self.anisotropy {
            gl.tex_parameterf(Gl::TEXTURE_2D, ANISOTROPY, anisotropy);
        }
        Some(texture)
    }

    pub fn photo(&self, image: &HtmlImageElement) -> Option<WebGlTexture> {
        self.texture(|gl| gl.tex_image_2d_with_u32_and_u32_and_html_image_element(Gl::TEXTURE_2D, 0, Gl::SRGB8_ALPHA8 as i32, Gl::RGBA, Gl::UNSIGNED_BYTE, image))
    }

    pub fn drawing(&self, canvas: &HtmlCanvasElement) -> Option<WebGlTexture> {
        self.texture(|gl| gl.tex_image_2d_with_u32_and_u32_and_html_canvas_element(Gl::TEXTURE_2D, 0, Gl::SRGB8_ALPHA8 as i32, Gl::RGBA, Gl::UNSIGNED_BYTE, canvas))
    }

    pub fn resize(&self, width: f64, height: f64) {
        self.canvas.set_width(width.max(1.0) as u32);
        self.canvas.set_height(height.max(1.0) as u32);
    }

    fn start(&self, program: &Program, light: &Light, sun_view: &Mat4) {
        let gl = &self.gl;
        let at = |name| program.places.get(name).and_then(Option::as_ref);
        gl.use_program(Some(&program.program));
        gl.uniform_matrix4fv_with_f32_array(at("view"), false, &light.view.to_cols_array());
        gl.uniform_matrix4fv_with_f32_array(at("sunView"), false, &sun_view.to_cols_array());
        gl.uniform3fv_with_f32_array(at("eye"), &light.eye.to_array());
        gl.uniform3fv_with_f32_array(at("sunWay"), &light.sun_at.normalize().to_array());
        gl.uniform3fv_with_f32_array(at("sunColour"), &light.sun.to_array());
        gl.uniform4fv_with_f32_array(at("lampAt"), &light.lamps.map(|l| l.0.to_array()).concat());
        gl.uniform4fv_with_f32_array(at("lampColour"), &light.lamps.map(|l| l.1.to_array()).concat());
        gl.uniform1f(at("exposure"), light.exposure);
        gl.uniform1f(at("room"), light.room);
        for (unit, name) in ["picture", "shadows", "shine", "matt"].into_iter().enumerate() {
            gl.uniform1i(at(name), unit as i32);
        }
    }

    fn draw(&self, program: &Program, item: &Item) {
        let gl = &self.gl;
        let at = |name| program.places.get(name).and_then(Option::as_ref);
        gl.uniform_matrix4fv_with_f32_array(at("model"), false, &item.place.to_cols_array());
        gl.uniform_matrix3fv_with_f32_array(at("turn"), false, &Mat3::from_mat4(item.place).inverse().transpose().to_cols_array());
        gl.uniform1i(at("shaded"), (item.shaded && self.fast) as i32);
        match &item.material {
            Material::Solid { colour, metal, rough, curved, .. } => {
                gl.uniform3fv_with_f32_array(at("colour"), &colour.to_array());
                gl.uniform1f(at("opacity"), 1.0);
                gl.uniform1f(at("metal"), *metal);
                gl.uniform1f(at("rough"), *rough);
                gl.uniform1i(at("curved"), *curved as i32);
            }
            Material::Picture { colour, picture, opacity, window } => {
                gl.uniform3fv_with_f32_array(at("colour"), &colour.to_array());
                gl.uniform1f(at("opacity"), *opacity);
                gl.uniform4fv_with_f32_array(at("window"), &window.to_array());
                gl.active_texture(Gl::TEXTURE0);
                gl.bind_texture(Gl::TEXTURE_2D, Some(picture.as_ref().unwrap_or(&self.white)));
            }
            Material::Floor { opacity } => gl.uniform1f(at("opacity"), *opacity),
        }
        gl.bind_vertex_array(Some(&item.model.array));
        gl.draw_elements_with_i32(Gl::TRIANGLES, item.count.unwrap_or(item.model.count), Gl::UNSIGNED_INT, 0);
    }

    pub fn render(&self, light: &Light, items: &[Item]) {
        let gl = &self.gl;
        let sun_view = Mat4::orthographic_rh_gl(-4.0, 4.0, -4.0, 4.0, 1.0, 16.0) * Mat4::look_at_rh(light.sun_at, Vec3::ZERO, Vec3::Y);
        gl.enable(Gl::CULL_FACE);
        gl.depth_mask(true);
        gl.disable(Gl::BLEND);
        if self.fast {
            // First from the sun, backs only: how far its light gets.
            gl.bind_framebuffer(Gl::FRAMEBUFFER, Some(&self.shadow.0));
            gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
            gl.clear(Gl::DEPTH_BUFFER_BIT);
            gl.cull_face(Gl::FRONT);
            self.start(&self.depth, &Light { view: sun_view, ..*light }, &sun_view);
            for item in items.iter().filter(|i| i.casts) {
                self.draw(&self.depth, item);
            }
            gl.bind_framebuffer(Gl::FRAMEBUFFER, None);
        }
        for (unit, kind, texture) in [
            (Gl::TEXTURE1, Gl::TEXTURE_2D, &self.shadow.1),
            (Gl::TEXTURE2, Gl::TEXTURE_CUBE_MAP, &self.shine),
            (Gl::TEXTURE3, Gl::TEXTURE_CUBE_MAP, &self.matt),
        ] {
            gl.active_texture(unit);
            gl.bind_texture(kind, Some(texture));
        }
        gl.viewport(0, 0, self.canvas.width() as i32, self.canvas.height() as i32);
        gl.clear_color(0.0, 0.0, 0.0, 0.0);
        gl.clear(Gl::COLOR_BUFFER_BIT | Gl::DEPTH_BUFFER_BIT);

        // Solid things first, then see-through ones from the back to the front.
        let (solid, mut clear): (Vec<&Item>, Vec<&Item>) = items.iter().partition(|i| matches!(i.material, Material::Solid { .. }));
        self.start(&self.solid, light, &sun_view);
        for item in solid {
            let Material::Solid { back, .. } = item.material else { continue };
            gl.cull_face(if back { Gl::FRONT } else { Gl::BACK });
            self.draw(&self.solid, item);
        }
        gl.cull_face(Gl::BACK);
        gl.enable(Gl::BLEND);
        let depth = |i: &Item| (light.view * i.place.w_axis).w;
        clear.sort_by(|a, b| depth(b).total_cmp(&depth(a)));
        self.start(&self.floor, light, &sun_view);
        self.start(&self.picture, light, &sun_view);
        for item in clear {
            let on_floor = matches!(item.material, Material::Floor { .. });
            let program = if on_floor { &self.floor } else { &self.picture };
            gl.use_program(Some(&program.program));
            gl.depth_mask(!on_floor);
            self.draw(program, item);
        }
        gl.depth_mask(true);
    }
}

impl Drop for Gpu {
    fn drop(&mut self) {
        forget(&self.gl);
    }
}

/// A cube map from 16-bit numbers; returns what is left of them.
fn cube<'a>(gl: &Gl, mut numbers: &'a [u16], sizes: &[usize]) -> Option<(WebGlTexture, &'a [u16])> {
    let texture = gl.create_texture()?;
    gl.bind_texture(Gl::TEXTURE_CUBE_MAP, Some(&texture));
    for (level, size) in sizes.iter().enumerate() {
        for side in 0..6 {
            let (now, rest) = numbers.split_at_checked(size * size)?;
            numbers = rest;
            gl.tex_image_2d_with_i32_and_i32_and_i32_and_format_and_type_and_opt_array_buffer_view(
                Gl::TEXTURE_CUBE_MAP_POSITIVE_X + side,
                level as i32,
                Gl::R16F as i32,
                *size as i32,
                *size as i32,
                0,
                Gl::RED,
                Gl::HALF_FLOAT,
                Some(&Uint16Array::from(now)),
            )
            .ok()?;
        }
    }
    gl.tex_parameteri(Gl::TEXTURE_CUBE_MAP, Gl::TEXTURE_MAX_LEVEL, sizes.len() as i32 - 1);
    gl.tex_parameteri(Gl::TEXTURE_CUBE_MAP, Gl::TEXTURE_MIN_FILTER, Gl::LINEAR_MIPMAP_LINEAR as i32);
    Some((texture, numbers))
}

fn shadow_map(gl: &Gl, size: i32) -> Option<(WebGlFramebuffer, WebGlTexture)> {
    let texture = gl.create_texture()?;
    gl.bind_texture(Gl::TEXTURE_2D, Some(&texture));
    gl.tex_storage_2d(Gl::TEXTURE_2D, 1, Gl::DEPTH_COMPONENT24, size, size);
    for (name, value) in [
        (Gl::TEXTURE_MIN_FILTER, Gl::LINEAR),
        (Gl::TEXTURE_MAG_FILTER, Gl::LINEAR),
        (Gl::TEXTURE_WRAP_S, Gl::CLAMP_TO_EDGE),
        (Gl::TEXTURE_WRAP_T, Gl::CLAMP_TO_EDGE),
        (Gl::TEXTURE_COMPARE_MODE, Gl::COMPARE_REF_TO_TEXTURE),
        (Gl::TEXTURE_COMPARE_FUNC, Gl::LEQUAL),
    ] {
        gl.tex_parameteri(Gl::TEXTURE_2D, name, value as i32);
    }
    let frame = gl.create_framebuffer()?;
    gl.bind_framebuffer(Gl::FRAMEBUFFER, Some(&frame));
    gl.framebuffer_texture_2d(Gl::FRAMEBUFFER, Gl::DEPTH_ATTACHMENT, Gl::TEXTURE_2D, Some(&texture), 0);
    let complete = gl.check_framebuffer_status(Gl::FRAMEBUFFER) == Gl::FRAMEBUFFER_COMPLETE;
    gl.bind_framebuffer(Gl::FRAMEBUFFER, None);
    complete.then_some((frame, texture))
}
