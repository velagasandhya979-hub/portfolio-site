/**
 * The two WebGL programs of the pixel scene. Everything is made of shaded
 * cubes, so this needs no 3D library: a cube, one light and two vertex
 * shaders. World units are CSS pixels.
 */

export type Vec3 = [number, number, number];

/** "#rrggbb" to 0–1 channels. */
export function rgb(hex: string): Vec3 {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const blend = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Position and normal of a unit cube's 36 corners; y points down, z to the viewer. */
function cube() {
  const out: number[] = [];
  for (const axis of [0, 1, 2]) {
    for (const dir of [-1, 1]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      for (const [a, b] of corners) {
        const p = [0, 0, 0];
        const n = [0, 0, 0];
        p[axis] = dir * 0.5;
        p[u] = a * 0.5;
        p[v] = b * 0.5;
        n[axis] = dir;
        out.push(...p, ...n);
      }
    }
  }
  return new Float32Array(out);
}

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColour;
out vec4 colour;
void main() { colour = vec4(vColour, 1.0); }`;

/** Depth range shared by both shaders. */
const DEPTH = `
const float NEAR = 40.0;
const float FAR = 9000.0;
float depth(float d) { return (FAR + NEAR) / (FAR - NEAR) * d - 2.0 * FAR * NEAR / (FAR - NEAR); }`;

/** Cubes placed one by one: position, size, rotation (quaternion) and colour. */
const CUBES = `#version 300 es
layout(location = 0) in vec3 corner;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec4 place;
layout(location = 3) in vec4 turn;
layout(location = 4) in vec3 tint;
uniform vec2 view;
uniform vec2 centre;
out vec3 vColour;
${DEPTH}
const float EYE = 1100.0;
vec3 spin(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 p = place.xyz + spin(corner * place.w, turn);
  vec3 n = spin(normal, turn);
  float light = 0.68 + 0.34 * max(0.0, dot(n, normalize(vec3(-0.35, -0.75, 0.55)))) + 0.1 * max(0.0, n.z);
  vColour = tint * light;
  float d = EYE - p.z;
  vec2 s = (p.xy - centre) * EYE + (centre - view * 0.5) * d;
  gl_Position = vec4(s.x / (view.x * 0.5), -s.y / (view.y * 0.5), depth(d), d);
}`;

/** The hero's landscape: one column per grid point, all of it moved here. */
const LAND = `#version 300 es
layout(location = 0) in vec3 corner;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 grid;
uniform vec2 view;
uniform vec4 camera;   // eye x, horizon y, focal length, eye height
uniform vec3 field;    // spacing, travelled distance, wave height
uniform vec2 reach;    // nearest and farthest row
uniform float time;
uniform vec3 pointer;  // ground x, ground z, strength
uniform vec3 ripple;   // ground x, ground z, radius
uniform vec4 quiet[5]; // left, top, right, bottom of the text to keep clear
uniform float soft;    // how gradually the land rises beside the text
uniform vec3 face;
uniform vec3 shade;
uniform vec3 fog;
uniform vec3 ember;
uniform vec3 clay;
out vec3 vColour;
${DEPTH}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 project(vec3 p) { return vec2(camera.x + p.x * camera.z / p.z, camera.y + p.y * camera.z / p.z); }
/* Pixels between a column's outline on screen and the nearest text. */
float room(vec2 topLeft, vec2 bottomRight) {
  float free = 9999.0;
  for (int i = 0; i < 5; i++) free = min(free, length(max(max(quiet[i].xy - bottomRight, topLeft - quiet[i].zw), 0.0)));
  return free;
}
void main() {
  float s = field.x;
  float row = grid.y + floor(field.y / s);
  vec2 at = vec2(grid.x * s, reach.x + grid.y * s - mod(field.y, s));
  vec2 world = vec2(grid.x, row);
  float wave = 0.5 + 0.22 * sin(world.x * 0.23 + time * 0.7 + sin(world.y * 0.11) * 1.4)
                   + 0.2 * sin(world.y * 0.29 - time * 0.9 + world.x * 0.07)
                   + 0.13 * sin((world.x + world.y) * 0.47 + time * 1.3);
  float seed = hash(world);
  float near = exp(-pow(distance(at, pointer.xy) / (s * 3.6), 2.0)) * pointer.z;
  float ring = exp(-pow((distance(at, ripple.xy) - ripple.z) / (s * 1.3), 2.0)) * step(1.0, ripple.z) * exp(-ripple.z / (s * 14.0));
  float hills = 0.75 + 0.75 * smoothstep(-0.2, 1.0, sin(world.x * 0.085 + 1.1) * cos(world.y * 0.075 + time * 0.05));
  float height = field.z * (wave * hills * (0.85 + 0.3 * seed) + near * 0.95 + ring * 1.3);

  /* Beside text the land flattens out, then breaks up into single cubes. */
  vec2 high = project(vec3(at.x, camera.w - height, at.y));
  vec2 low = project(vec3(at.x, camera.w + s * 0.4, at.y));
  float half_ = s * 0.5 * camera.z / max(at.y - s, 60.0);
  float gap = room(vec2(high.x - half_, high.y - half_ * 0.6), vec2(low.x + half_, low.y + half_ * 0.6)) / soft;
  float free = smoothstep(0.0, 1.0, (gap - 10.0 - hash(world.yx + 7.0) * 120.0) / 45.0);
  height *= free * (0.15 + 0.85 * smoothstep(20.0, 300.0, gap));
  float side = s * 0.84 * free;
  float up = 0.5 - corner.y;
  vec3 p = vec3(at.x + corner.x * side, camera.w - (height + s * 0.4) * up + s * 0.4, at.y - corner.z * side);

  float far = smoothstep(reach.x + (reach.y - reach.x) * 0.3, reach.y - s, p.z);
  float crest = smoothstep(0.86, 0.98, wave * (0.85 + 0.3 * seed));
  float lit = clamp(max(near * 1.15, ring * 1.5) + crest * step(0.55, seed) + step(0.988, seed), 0.0, 1.0);
  vec3 base = mix(face, mix(clay, ember, smoothstep(0.25, 0.75, lit)), smoothstep(0.08, 0.45, lit));
  vec3 dark = mix(shade, base * 0.62, smoothstep(0.08, 0.45, lit));
  float light = normal.y < -0.5 ? 1.0 : normal.z > 0.5 ? 0.42 : 0.12;
  vec3 c = mix(dark, base, light);
  c = mix(mix(c, shade, 0.35), c, normal.y < -0.5 ? 1.0 : 0.35 + 0.65 * up);
  vColour = mix(c, fog, max(far, 1.0 - smoothstep(0.0, 0.6, free)));
  gl_Position = vec4(
    ((camera.x - view.x * 0.5) * p.z + p.x * camera.z) / (view.x * 0.5),
    -((camera.y - view.y * 0.5) * p.z + p.y * camera.z) / (view.y * 0.5),
    depth(p.z), p.z);
}`;

function program(gl: WebGL2RenderingContext, vertex: string) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  return {
    made,
    use: () => gl.useProgram(made),
    at: (name: string) => {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(made, name));
      return uniforms.get(name)!;
    },
  };
}

/** A vertex layout: the shared cube plus one buffer read once per cube. */
function batch(gl: WebGL2RenderingContext, corners: WebGLBuffer, sizes: number[]) {
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const stride = sizes.reduce((a, b) => a + b, 0) * 4;
  let offset = 0;
  sizes.forEach((size, i) => {
    gl.enableVertexAttribArray(i + 2);
    gl.vertexAttribPointer(i + 2, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(i + 2, 1);
    offset += size * 4;
  });
  return {
    load(data: Float32Array, usage: number) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    },
    draw(count: number) {
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    },
  };
}

/**
 * Sets up both programs, or returns null when this device can't run them.
 * `fast` is false when there is no graphics chip and the processor would have
 * to draw every frame. The shaders compile in the background where the browser
 * can do that, so the page never freezes while they are prepared.
 */
export async function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  // Small steps with a breath in between: each is quick, so taps and scrolling get through.
  const breath = () => new Promise((resolve) => setTimeout(resolve, 30));
  await breath();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const chip = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  await breath();
  const cubes = program(gl, CUBES);
  const land = program(gl, LAND);
  const background = gl.getExtension("KHR_parallel_shader_compile");
  if (background) {
    const done = () => [cubes, land].every((p) => gl.isContextLost() || gl.getProgramParameter(p.made, background.COMPLETION_STATUS_KHR));
    while (!done()) await breath();
  }
  if (![cubes, land].every((p) => gl.getProgramParameter(p.made, gl.LINK_STATUS))) return null;
  await breath();
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, cube(), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  return { gl, fast: !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip), cubes, land, cubeBatch: batch(gl, corners, [4, 4, 3]), landBatch: batch(gl, corners, [2]) };
}

export type Renderer = NonNullable<Awaited<ReturnType<typeof createRenderer>>>;
