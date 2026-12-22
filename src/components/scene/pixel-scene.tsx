"use client";

import { useEffect, useRef } from "react";
import { blend, createRenderer, rgb, type Renderer, type Vec3 } from "@/components/scene/gl";
import { SHAPES, span, type ShapeName, type Voxel } from "@/components/scene/shapes";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ZERO = [1, 0, 1, 0];

type Quat = [number, number, number, number];
/** One place where the cubes gather: a shape in a slot, or the hero's ground (no shape). */
type Station = { el: HTMLElement; shape: Voxel[] | null; span: number };
type Band = { top: number; bottom: number; body: Vec3; accent: Vec3; flight: Vec3 };

/** Rotation by `yaw` around the upright axis, then `pitch` around the horizontal one. */
function facing(yaw: number, pitch: number): Quat {
  const [cy, sy, cp, sp] = [Math.cos(yaw / 2), Math.sin(yaw / 2), Math.cos(pitch / 2), Math.sin(pitch / 2)];
  return [sp * cy, cp * sy, sp * sy, cp * cy];
}

/**
 * The site's 3D layer, all of it made of shaded cubes:
 *
 * - In the hero ([data-landscape]) a landscape of cubes rolls like waves
 *   beside and below the name. It rises and lights up in ember under the
 *   pointer, a click or tap sends a ring through it, and scrolling flies over
 *   it. It sinks away around the text ([data-landscape-clear]), so no cube is
 *   ever behind a word.
 * - The journey: as you scroll, cubes lift off the landscape, spiral down the
 *   right edge of the page and build a 3D object in every slot a section
 *   offers (<Section journey="gear">). Each object turns as you scroll past
 *   and leans to the pointer. Slots are empty space, so objects never cover text.
 *
 * One WebGL canvas on a sticky, screen-sized layer between the sections'
 * colour and their content (see band-section in globals.css). Colours come
 * from the bands, so they follow the theme. It starts once the page has loaded
 * and the browser is idle, stops in a hidden tab, and away from the hero draws
 * only while something moves. If a device can't keep up it lowers its own
 * resolution, then draws every other frame. On a computer without a graphics
 * chip the landscape rests, and moves only with the pointer and the scroll. With reduced motion everything is drawn still, in its place.
 * Without WebGL the slots simply stay empty.
 */
export function PixelScene() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    // Made here rather than in JSX: a canvas can't be reused once its WebGL context is let go.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const hero = document.querySelector<HTMLElement>("main [data-landscape]");

    let stopped = false;
    let renderer: Renderer | null = null;
    let stations: Station[] = [];
    let bands: Band[] = [];
    let land = { face: [0, 0, 0] as Vec3, shade: [0, 0, 0] as Vec3, fog: [0, 0, 0] as Vec3, ember: [0, 0, 0] as Vec3, clay: [0, 0, 0] as Vec3 };
    let grid = { count: 0, spacing: 0, near: 0, far: 0, eye: 0, focal: 0, horizon: 0, key: "" };

    // Travelling cubes: random numbers per cube, fixed for the visit.
    let count = 0;
    let seeds = new Float32Array(0);
    let data = new Float32Array(0);
    const FLOATS = 11;

    let width = 0;
    let height = 0;
    let quality = 1;
    let progress = -1; // which station the cubes are at; fractions are between two
    let frameId = 0;
    let last = 0;
    let slow = 0;
    let skip = false; // draw every other frame
    let odd = false;
    let time = 40;
    const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, px: -1, py: -1, on: 0, heat: 0 };
    const ripple = { x: 0, z: 0, radius: 0 };

    /** Reads the sections, their colours and the canvas size. */
    function measure() {
      const box = layer!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
      const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];

      const slots = [...document.querySelectorAll<HTMLElement>("main [data-journey]")];
      stations = slots.map((el) => {
        const shape = SHAPES[el.dataset.journey as ShapeName];
        return { el, shape, span: span(shape) };
      });
      if (hero && stations.length) stations.unshift({ el: hero, shape: null, span: 1 });

      const root = getComputedStyle(document.documentElement);
      const token = (style: CSSStyleDeclaration, name: string) => rgb(style.getPropertyValue(name));
      const ember = token(root, "--color-ember");
      const clay = token(root, "--color-clay");
      bands = [...document.querySelectorAll<HTMLElement>("main section[data-band]")].map((section) => {
        const r = section.getBoundingClientRect();
        const style = getComputedStyle(section);
        const onEmber = section.dataset.band === "ember";
        const body = onEmber ? blend(ember, token(style, "--fg"), 0.45) : blend(token(style, "--rule"), token(style, "--muted"), 0.22);
        return {
          top: r.top + window.scrollY,
          bottom: r.bottom + window.scrollY,
          body,
          accent: onEmber ? token(style, "--fg") : ember,
          flight: onEmber ? body : clay,
        };
      });
      if (hero) {
        const style = getComputedStyle(hero);
        const [bg, rule, muted] = [token(style, "--bg"), token(style, "--rule"), token(style, "--muted")];
        // The tops catch the light: in the dark theme that is the paler of the two.
        const [near, deep] = [blend(bg, rule, 0.72), blend(rule, muted, 0.42)];
        const dark = near[1] < 0.5;
        land = { face: dark ? deep : near, shade: dark ? near : deep, fog: bg, ember, clay };
      }

      const needed = Math.max(0, ...stations.map((s) => s.shape?.length ?? 0));
      if (needed !== count) {
        count = needed;
        seeds = Float32Array.from({ length: count * 6 }, () => Math.random());
        data = new Float32Array(count * FLOATS);
      }
      plant();
    }

    /** Lays out the landscape's columns: only as many per row as the screen can show. */
    function plant() {
      if (!hero || !renderer) return;
      const h = hero.clientHeight;
      const narrow = width < 640;
      // On phones the land starts under the buttons; on wide screens it reaches up beside the name.
      const text = hero.querySelector("[data-landscape-clear='text']")?.getBoundingClientRect();
      const horizon = narrow && text ? text.bottom - hero.getBoundingClientRect().top + 24 : h * 0.34;
      const key = `${Math.round(width)}|${h}|${Math.round(horizon)}`;
      if (key === grid.key) return;
      const spacing = narrow ? 25 : 42;
      const focal = narrow ? 520 : 900;
      const eye = narrow ? 170 : 300;
      const near = (eye * focal) / Math.max(160, h - horizon);
      const far = near + spacing * (narrow ? 44 : 54);
      const points: number[] = [];
      for (let row = 0; near + row * spacing < far; row += 1) {
        const half = Math.ceil(((width / 2 / focal) * (near + row * spacing)) / spacing) + 2;
        for (let col = -half; col <= half; col += 1) points.push(col, row);
      }
      grid = { count: points.length / 2, spacing, near, far, eye, focal, horizon, key };
      renderer.landBatch.load(new Float32Array(points), renderer.gl.STATIC_DRAW);
    }

    /** 0 while a slot is still below the screen, 1 once it is comfortably on it. */
    const arrival = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return clamp01((window.innerHeight * 1.02 - (r.top + r.height / 2)) / (window.innerHeight * 0.36));
    };

    /** Where the scroll position says the cubes should be, in stations. */
    function scrolled() {
      let at = 0;
      for (let i = 1; i < stations.length; i += 1) {
        const r = stations[i - 1].el.getBoundingClientRect();
        const centre = r.top + r.height / 2;
        // Leave a shape once it nears the top of the screen (never before the page
        // has scrolled); leave the hero as soon as it does.
        const start = Math.min(window.innerHeight * 0.2, (centre + window.scrollY) * 0.85);
        const go = stations[i - 1].shape
          ? clamp01((start - centre) / (window.innerHeight * 0.22))
          : clamp01(window.scrollY / (window.innerHeight * 0.3));
        const come = Math.min(arrival(stations[i].el), stations[i - 1].shape ? go * 1.4 : 1);
        if (come >= 1) at = i;
        else return i - 1 + 0.5 * Math.max(go, come > 0 ? Math.min(1, come * 3) : 0) + 0.5 * come;
      }
      return at;
    }

    const colourAt = (pageY: number) => bands.find((b) => pageY >= b.top && pageY < b.bottom) ?? bands[bands.length - 1];

    /** A station as it stands this frame: measured once, then used for every cube. */
    function pose(station: Station, top: number) {
      const r = station.el.getBoundingClientRect();
      const across = clamp01((r.top + r.height / 2) / window.innerHeight);
      const still = !motion.matches;
      const yaw = still ? -0.55 : -0.5 + (0.5 - across) * 2.1 + (pointer.sx - 0.5) * 0.7;
      const pitch = still ? 0.32 : 0.3 + (across - 0.5) * 0.5 - (pointer.sy - 0.5) * 0.4;
      return {
        shape: station.shape,
        left: r.left,
        wide: r.width,
        tall: r.height,
        bottom: r.bottom - top,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2 - top,
        // A little smaller than its space: turning and leaning make it wider.
        unit: r.width / (station.span * 1.16),
        sy: Math.sin(yaw),
        cy2: Math.cos(yaw),
        sp: Math.sin(pitch),
        cp: Math.cos(pitch),
        turn: station.shape ? facing(yaw, pitch) : facing(0, 0),
      };
    }
    type Pose = ReturnType<typeof pose>;
    type Cube = { x: number; y: number; z: number; size: number; accent: boolean };
    const [here, there]: Cube[] = [0, 1].map(() => ({ x: 0, y: 0, z: 0, size: 0, accent: false }));

    /** Puts one cube of a formed shape into `out`: its place on screen and its size. */
    function formed(p: Pose, i: number, out: Cube) {
      if (!p.shape) {
        // The hero's ground: spread over the right and bottom, no size until they lift off.
        out.x = p.left + p.wide * (width < 640 ? 0.7 + 0.28 * seeds[i * 6] : 0.45 + 0.52 * seeds[i * 6]);
        out.y = p.bottom - p.tall * 0.34 * seeds[i * 6 + 1];
        out.z = 0;
        out.size = 0;
        out.accent = false;
        return;
      }
      const v = p.shape[i] ?? p.shape[Math.floor(seeds[i * 6] * p.shape.length)];
      const z = v.z * p.cy2 - v.x * p.sy;
      out.x = p.cx + (v.x * p.cy2 + v.z * p.sy) * p.unit;
      out.y = p.cy + (v.y * p.cp - z * p.sp) * p.unit;
      out.z = (v.y * p.sp + z * p.cp) * p.unit;
      out.size = p.shape[i] ? p.unit * 0.9 : 0;
      out.accent = v.accent;
    }

    /** Places every travelling cube for this frame and returns how many there are. */
    function place(top: number) {
      const from = Math.max(0, Math.min(stations.length - 1, Math.floor(progress)));
      const part = progress < 0 ? 1 + progress : progress - from;
      // Still in the hero's ground: nothing has lifted off yet.
      if (part === 0 && !stations[from].shape) return 0;
      const to = Math.min(stations.length - 1, from + 1);
      const a = pose(stations[from], top);
      const b = progress < 0 ? a : pose(stations[to], top);
      const pageTop = top + window.scrollY;
      // The spiral runs down the free margin at the right, on the way to the next shape.
      const narrow = width < 640;
      const margin = Math.max(10, b.shape ? width - b.left - b.wide : 40);
      const radius = Math.min(46, Math.max(4, margin * 0.36 - 3));
      const axis = width - Math.max(radius + 5, margin / 2);
      const tall = height * 0.42;
      const bead = narrow ? 4.5 : 9;
      const scrollTurn = window.scrollY * 0.006;

      for (let i = 0; i < count; i += 1) {
        const s0 = seeds[i * 6];
        const s1 = seeds[i * 6 + 1];
        const s2 = seeds[i * 6 + 2];
        const s3 = seeds[i * 6 + 3];
        // Each cube leaves and arrives at its own moment, so they stream.
        const leave = progress < 0 ? 1 : smooth(clamp01((part * 2 - s0 * 0.45) / 0.55));
        const arrive = progress < 0 ? smooth(clamp01((part - s0 * 0.45) / 0.55)) : smooth(clamp01((part * 2 - 1 - s1 * 0.45) / 0.55));
        formed(a, i, here);
        formed(b, i, there);

        const around = s2 * 6.283 + scrollTurn + (s1 - 0.5) * 9;
        const hx = axis + Math.cos(around) * radius;
        const hy = height * 0.5 + (s1 - 0.5) * 2 * tall;
        const hz = Math.sin(around) * radius;
        const away = leave * (1 - arrive);
        const lift = Math.sin(Math.PI * leave) * (narrow ? 70 : 170) * s3 * (1 - arrive) + Math.sin(Math.PI * arrive) * (narrow ? 70 : 210) * s3;
        // Out to the margin first and in from it last, so they fly past the text rather than over it.
        const outX = smooth(clamp01(leave * 2.4));
        const inX = smooth(clamp01((arrive - 0.5) * 2));
        const outY = leave * leave;
        const inY = smooth(clamp01(arrive * 1.7));
        const x = mix(mix(here.x, hx, outX), there.x, inX);
        const y = mix(mix(here.y, hy, outY), there.y, inY);
        const z = mix(mix(here.z, hz, leave), there.z, arrive) + lift;
        const size = mix(mix(here.size, bead * (0.6 + s3 * 0.7), leave), there.size, arrive);

        // Formed cubes share the shape's rotation; flying ones tumble.
        const turn = arrive > 0.5 ? b.turn : a.turn;
        const loose = Math.min(1, away * 1.6);
        const spin = (away * (2 + s3 * 5) + scrollTurn * 0.66 * away) / 2;
        const roll = spin * (s2 - 0.3);
        const [c1, n1, c2, n2] = loose ? [Math.cos(spin), Math.sin(spin), Math.cos(roll), Math.sin(roll)] : ZERO;
        const qx = mix(turn[0], n2 * c1, loose);
        const qy = mix(turn[1], c2 * n1, loose);
        const qz = mix(turn[2], n2 * n1, loose);
        const qw = mix(turn[3], c2 * c1, loose);
        const length = Math.sqrt(qx * qx + qy * qy + qz * qz + qw * qw) || 1;

        const band = colourAt(y + pageTop);
        const rest = (arrive > 0.5 ? there : here).accent ? band.accent : band.body;
        const flying = s2 > 0.62 ? band.accent : s2 > 0.36 ? band.flight : band.body;
        const lit = Math.min(1, away * 1.5);
        const at = i * FLOATS;
        data[at] = x;
        data[at + 1] = y;
        data[at + 2] = z;
        data[at + 3] = size;
        data[at + 4] = qx / length;
        data[at + 5] = qy / length;
        data[at + 6] = qz / length;
        data[at + 7] = qw / length;
        for (let k = 0; k < 3; k += 1) data[at + 8 + k] = mix(rest[k], flying[k], lit);
      }
      return count;
    }

    /** Reduced motion: every shape on screen, still. */
    function placeStill(top: number) {
      const near = stations.filter((s) => {
        const r = s.el.getBoundingClientRect();
        return s.shape && r.bottom > -80 && r.top < window.innerHeight + 80;
      });
      const total = near.reduce((n, s) => n + s.shape!.length, 0);
      if (data.length < total * FLOATS) data = new Float32Array(total * FLOATS);
      let slot = 0;
      for (const station of near) {
        const p = pose(station, top);
        for (let i = 0; i < station.shape!.length; i += 1) {
          formed(p, i, here);
          const band = colourAt(here.y + top + window.scrollY);
          data.set([here.x, here.y, here.z, here.size, ...p.turn, ...(here.accent ? band.accent : band.body)], slot * FLOATS);
          slot += 1;
        }
      }
      return total;
    }

    /** The landscape's camera, and where a point on screen lands on its ground. */
    function camera(top: number) {
      const r = hero!.getBoundingClientRect();
      const horizon = r.top - top + grid.horizon + (motion.matches ? window.scrollY * 0.22 : 0);
      const ground = (x: number, y: number) => {
        const z = (grid.eye * grid.focal) / Math.max(60, y - horizon);
        return { x: ((x - width / 2) * z) / grid.focal, z };
      };
      return { r, horizon, ground };
    }

    function drawLand(top: number, scale: number) {
      const { gl, land: shader, landBatch } = renderer!;
      const { r, horizon, ground } = camera(top);
      const [y0, y1] = [Math.max(0, r.top - top), Math.min(height, r.bottom - top)];
      if (y1 <= y0) return;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, Math.round((height - y1) * scale), canvas.width, Math.round((y1 - y0) * scale));
      shader.use();
      gl.uniform2f(shader.at("view"), width, height);
      gl.uniform4f(shader.at("camera"), width / 2, horizon, grid.focal, grid.eye);
      gl.uniform3f(shader.at("field"), grid.spacing, motion.matches ? time * 9 + window.scrollY * 0.9 : 0, width < 640 ? 62 : 112);
      gl.uniform2f(shader.at("reach"), grid.near, grid.far);
      gl.uniform1f(shader.at("time"), time);
      const p = ground(pointer.sx * width, pointer.sy * window.innerHeight - top);
      gl.uniform3f(shader.at("pointer"), p.x, p.z, pointer.heat);
      gl.uniform3f(shader.at("ripple"), ripple.x, ripple.z, ripple.radius);
      const quiet = new Float32Array(20).fill(-9999);
      [...hero!.querySelectorAll("[data-landscape-clear]")].slice(0, 4).forEach((el, i) => {
        const q = el.getBoundingClientRect();
        // Everything in the hero's text column also clears the margin beside it.
        const left = q.left < width * 0.4 ? -9999 : q.left;
        quiet.set([left, q.top - top, q.right, q.bottom - top], i * 4);
      });
      // Once the page scrolls, the land's front edge crumbles too instead of ending in a straight cut.
      quiet.set([-9999, r.bottom - top + 600 * (1 - clamp01(window.scrollY / 260)), 9999, 9999], 16);
      gl.uniform1f(shader.at("soft"), width < 640 ? 0.3 : 1);
      gl.uniform4fv(shader.at("quiet"), quiet);
      for (const [name, colour] of Object.entries(land)) gl.uniform3fv(shader.at(name), colour);
      landBatch.draw(grid.count);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }

    const heroOnScreen = () => {
      const r = hero?.getBoundingClientRect();
      return !!r && r.bottom > 0 && r.top < window.innerHeight;
    };

    function draw() {
      if (!renderer) return;
      const { gl, cubes, cubeBatch } = renderer;
      const top = layer!.getBoundingClientRect().top;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (heroOnScreen()) drawLand(top, canvas.height / height);
      if (!stations.length) return;
      const total = motion.matches ? place(top) : placeStill(top);
      if (!total) return;
      cubes.use();
      gl.uniform2f(cubes.at("view"), width, height);
      gl.uniform2f(cubes.at("centre"), width / 2, window.innerHeight / 2);
      cubeBatch.load(data, gl.DYNAMIC_DRAW);
      cubeBatch.draw(total);
    }

    function tick(now: number) {
      if (skip && (odd = !odd)) {
        frameId = requestAnimationFrame(tick);
        return;
      }
      const gap = (now - last) / (skip ? 2 : 1);
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      // Too slow for a while (small phones, no graphics chip): draw fewer pixels.
      if (gap < 400) slow = slow * 0.95 + gap * 0.05;
      if (slow > 27 && quality > 0.5) {
        quality = Math.max(0.5, quality * 0.8);
        slow = 16;
        measure();
      } else if (slow > 30 && !skip) {
        skip = true;
        slow = 16;
      }

      const ease = 1 - Math.exp(-dt * 7);
      const goal = scrolled();
      progress += (goal - progress) * (progress < 0 ? 1 - Math.exp(-dt * 2.6) : ease);
      if (Math.abs(goal - progress) < 0.0008) progress = goal;
      const [dx, dy, dh] = [pointer.x - pointer.sx, pointer.y - pointer.sy, pointer.on - pointer.heat];
      pointer.sx += dx * ease;
      pointer.sy += dy * ease;
      pointer.heat += dh * ease * 0.6;
      if (ripple.radius > 0) ripple.radius = ripple.radius > grid.spacing * 60 ? 0 : ripple.radius + dt * grid.spacing * 17;
      time += dt;

      draw();
      const moving = goal !== progress || Math.abs(dx) + Math.abs(dy) > 0.002 || Math.abs(dh) > 0.01 || ripple.radius > 0;
      frameId = moving || (renderer?.fast && heroOnScreen()) ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (!renderer || frameId || document.visibilityState !== "visible") return;
      last = performance.now();
      slow = 16;
      frameId = requestAnimationFrame(
        motion.matches
          ? tick
          : () => {
              frameId = 0;
              draw();
            },
      );
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch" && event.type === "pointermove") return;
      pointer.x = event.clientX / window.innerWidth;
      pointer.y = event.clientY / window.innerHeight;
      pointer.on = event.pointerType === "mouse" ? 1 : 0;
      if (event.type === "pointerdown" && hero?.contains(event.target as Node) && motion.matches && grid.count) {
        const top = layer.getBoundingClientRect().top;
        const p = camera(top).ground(event.clientX, event.clientY - top);
        Object.assign(ripple, { x: p.x, z: p.z, radius: 1 });
      }
      if (motion.matches) wake();
    };
    const onLeave = () => {
      pointer.on = 0;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
      wake();
    };

    let pending = 0;
    const relayout = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        if (!renderer) return;
        measure();
        draw();
        wake();
      });
    };
    const resize = new ResizeObserver(relayout);
    // The theme switch changes the band colours.
    const theme = new MutationObserver(relayout);

    const setUp = async () => {
      const made = await createRenderer(canvas);
      if (stopped) {
        made?.gl.getExtension("WEBGL_lose_context")?.loseContext();
        return;
      }
      renderer = made;
      if (renderer && !renderer.fast) quality = 0.5;
      grid.key = "";
      if (!renderer) return;
      measure();
      if (hero || !motion.matches) progress = scrolled();
      wake();
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frameId);
      frameId = 0;
      renderer = null;
    };

    // Start once the page is loaded and the browser is idle.
    let idleId = 0;
    const idleApi = typeof window.requestIdleCallback === "function";
    const begin = () => {
      if (stopped || (!hero && !document.querySelector("main [data-journey]"))) return;
      layer.append(canvas);
      void setUp();
      const main = document.querySelector("main");
      if (main) resize.observe(main);
      resize.observe(layer);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", setUp);
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      motion.addEventListener("change", onVisibility);
    };
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    void loaded.then(() => {
      if (!stopped) idleId = idleApi ? window.requestIdleCallback(begin, { timeout: 2500 }) : window.setTimeout(begin, 300);
    });

    return () => {
      stopped = true;
      if (idleApi) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(pending);
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", setUp);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onVisibility);
      renderer?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      renderer = null;
      canvas.remove();
    };
  }, []);

  // A screen-sized layer that sticks to the viewport while the page scrolls
  // under it, between the sections' colour (z-index -2) and their content.
  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-pixel-scene
      className="scene-layer pointer-events-none sticky top-0 -z-1 w-full shrink-0 overflow-hidden"
    />
  );
}
