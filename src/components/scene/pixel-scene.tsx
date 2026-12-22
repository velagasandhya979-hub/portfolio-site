"use client";

import { useEffect, useRef } from "react";
import { blend, createRenderer, rgb, type Renderer, type Vec3 } from "@/components/scene/gl";
import { SHAPES, span, type ShapeName, type Voxel } from "@/components/scene/shapes";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);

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
 * resolution. With reduced motion everything is drawn still, in its place.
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

    /** A cube of a formed shape: its place on screen, size and rotation. */
    function formed(station: Station, i: number, top: number) {
      const r = station.el.getBoundingClientRect();
      const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2 - top];
      if (!station.shape) {
        // The hero's ground: spread over the right and bottom, no size until they lift off.
        return { x: r.left + r.width * (0.35 + 0.62 * seeds[i * 6]), y: r.bottom - top - r.height * 0.34 * seeds[i * 6 + 1], z: 0, size: 0, turn: facing(0, 0), accent: false };
      }
      const v = station.shape[i] ?? station.shape[Math.floor(seeds[i * 6] * station.shape.length)];
      const unit = r.width / station.span;
      const across = clamp01((r.top + r.height / 2) / window.innerHeight);
      const still = !motion.matches;
      const yaw = still ? -0.55 : -0.5 + (0.5 - across) * 2.1 + (pointer.sx - 0.5) * 0.7;
      const pitch = still ? 0.32 : 0.3 + (across - 0.5) * 0.5 - (pointer.sy - 0.5) * 0.4;
      const [sy, cyaw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
      const x = v.x * cyaw + v.z * sy;
      const z = v.z * cyaw - v.x * sy;
      return {
        x: cx + x * unit,
        y: cy + (v.y * cp - z * sp) * unit,
        z: (v.y * sp + z * cp) * unit,
        size: station.shape[i] ? unit * 0.9 : 0,
        turn: facing(yaw, pitch),
        accent: v.accent,
      };
    }

    function write(slot: number, x: number, y: number, z: number, size: number, turn: Quat, tint: Vec3) {
      data.set([x, y, z, size, ...turn, ...tint], slot * FLOATS);
    }

    /** Places every travelling cube for this frame. */
    function place(top: number) {
      const from = Math.max(0, Math.min(stations.length - 1, Math.floor(progress)));
      const to = Math.min(stations.length - 1, from + 1);
      const part = progress < 0 ? 1 + progress : progress - from;
      // The spiral runs down the free margin at the right, on the way to the next shape.
      const slot = stations[to].el.getBoundingClientRect();
      const margin = Math.max(10, stations[to].shape ? width - slot.right : 40);
      const radius = Math.min(46, Math.max(4, margin * 0.36 - 3));
      const axis = width - Math.max(radius + 5, margin / 2);
      const tall = height * 0.42;
      const bead = width < 640 ? 4.5 : 9;

      for (let i = 0; i < count; i += 1) {
        const [s0, s1, s2, s3] = [seeds[i * 6], seeds[i * 6 + 1], seeds[i * 6 + 2], seeds[i * 6 + 3]];
        // Each cube leaves and arrives at its own moment, so they stream.
        const leave = progress < 0 ? 1 : smooth(clamp01((part * 2 - s0 * 0.45) / 0.55));
        const arrive = progress < 0 ? smooth(clamp01((part - s0 * 0.45) / 0.55)) : smooth(clamp01((part * 2 - 1 - s1 * 0.45) / 0.55));
        const a = formed(stations[from], i, top);
        const b = progress < 0 ? a : formed(stations[to], i, top);

        const turnRound = s2 * 6.283 + window.scrollY * 0.006 + (s1 - 0.5) * 9;
        const hx = axis + Math.cos(turnRound) * radius;
        const hy = height * 0.5 + (s1 - 0.5) * 2 * tall;
        const hz = Math.sin(turnRound) * radius;
        const away = leave * (1 - arrive);
        const lift = Math.sin(Math.PI * leave) * (width < 640 ? 70 : 170) * s3 * (1 - arrive) + Math.sin(Math.PI * arrive) * 210 * s3;
        const mix = (p: number, h: number, q: number, out = leave, into = arrive) => (p + (h - p) * out) * (1 - into) + q * into;
        // Out to the margin first and in from it last, so they fly past the text rather than over it.
        const [outX, inX] = [smooth(clamp01(leave * 2.4)), smooth(clamp01((arrive - 0.5) * 2))];
        const [outY, inY] = [leave * leave, smooth(clamp01(arrive * 1.7))];

        const spin = away * (2 + s3 * 5) + window.scrollY * 0.004 * away;
        const tumble = facing(spin, spin * (s2 - 0.3));
        const rest = arrive > 0.5 ? b : a;
        const w = 1 - Math.min(1, away * 1.6);
        let turn = rest.turn.map((q, k) => q * w + tumble[k] * (1 - w)) as Quat;
        const length = Math.hypot(...turn) || 1;
        turn = turn.map((q) => q / length) as Quat;

        const y = mix(a.y, hy, b.y, outY, inY);
        const band = colourAt(y + top + window.scrollY);
        const settled = rest.accent ? band.accent : band.body;
        const flying = s2 > 0.62 ? band.accent : s2 > 0.36 ? band.flight : band.body;
        write(i, mix(a.x, hx, b.x, outX, inX), y, mix(a.z, hz, b.z) + lift, mix(a.size, bead * (0.6 + s3 * 0.7), b.size), turn, blend(settled, flying, Math.min(1, away * 1.5)));
      }
      return count;
    }

    /** Reduced motion: every shape on screen, still. */
    function placeStill(top: number) {
      const near = stations.filter((s) => s.shape && s.el.getBoundingClientRect().bottom > -80 && s.el.getBoundingClientRect().top < window.innerHeight + 80);
      const total = near.reduce((n, s) => n + s.shape!.length, 0);
      if (data.length < total * FLOATS) data = new Float32Array(total * FLOATS);
      let slot = 0;
      for (const station of near) {
        for (let i = 0; i < station.shape!.length; i += 1) {
          const c = formed(station, i, top);
          const band = colourAt(c.y + top + window.scrollY);
          write(slot, c.x, c.y, c.z, c.size, c.turn, c.accent ? band.accent : band.body);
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
      const gap = now - last;
      const dt = Math.min(gap, 64) / 1000;
      last = now;
      // Too slow for a while (small phones, no graphics chip): draw fewer pixels.
      if (gap < 400) slow = slow * 0.95 + gap * 0.05;
      if (slow > 27 && quality > 0.5) {
        quality = Math.max(0.5, quality * 0.8);
        slow = 16;
        measure();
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
      const moving = goal !== progress || Math.abs(dx) + Math.abs(dy) > 0.002;
      frameId = heroOnScreen() || moving ? requestAnimationFrame(tick) : 0;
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

    const setUp = () => {
      renderer = createRenderer(canvas);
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
    let stopped = false;
    let idleId = 0;
    const idleApi = typeof window.requestIdleCallback === "function";
    const begin = () => {
      if (stopped || (!hero && !document.querySelector("main [data-journey]"))) return;
      layer.append(canvas);
      setUp();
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
