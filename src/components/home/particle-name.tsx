"use client";

import { useEffect, useRef } from "react";

// Clay is an illustration colour only (see globals.css) and the same in both
// themes; every other colour is read from the band, so it follows the theme.
const CLAY = "#CC7240";

/**
 * The hero's live layer, behind the hero text:
 *
 * - The studio's name ([data-particle-text]) rebuilt from square "pixels"
 *   sampled from the real letters. On load a wave runs through the name: the
 *   pixels flow out and settle back. After that they drift gently, flow
 *   around the pointer, glow clay and ember where they are pushed hardest,
 *   and every few seconds a softer wave passes through again.
 * - A quiet grid of dots around it that warms up under the pointer, and
 *   flares in a ring where you click or tap.
 *
 * The real heading stays in the page for screen readers and search engines.
 * Its letters are only hidden (data-live) once the pixels are drawn, so
 * without JavaScript, or if anything fails, the plain name shows. Colours
 * come from the band, so they follow the light and dark theme. Solid colours
 * only: pixels move and change size, they never fade. With reduced motion the
 * name is drawn once, still.
 *
 * Kept cheap: it starts once the page has loaded, its fonts are ready and the
 * browser is idle (the plain name shows until then), so it never competes
 * with the page starting up. The still dots have their own canvas, drawn
 * once; the live canvas only draws pixels and warm dots. It pauses off screen
 * or in a hidden tab and caps resolution at 2x. On touch screens it runs at 30
 * frames a second and sleeps once the pixels have settled, until the next
 * wave or tap.
 */
export function ParticleName() {
  const gridRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const gridCanvas = gridRef.current;
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    const gctx = gridCanvas?.getContext("2d");
    const name = host?.querySelector<HTMLElement>("[data-particle-text]");
    if (!gridCanvas || !canvas || !host || !ctx || !gctx || !name) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let colour = { fg: "#262422", rule: "#D6D2C8", pixel: "#FF5024" };

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Background grid: which cells stay empty, and how warm each one is.
    let cell = 14;
    let cols = 0;
    let rows = 0;
    let quiet = new Uint8Array(0);
    let heat = new Float32Array(0);
    let warm = 0;

    // Name pixels: home position, position, velocity, phase, accent flag.
    let count = 0;
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let x = new Float32Array(0);
    let y = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let phase = new Float32Array(0);
    let accent = new Uint8Array(0);
    let kicked = new Uint8Array(0);
    let size = 4;
    let drift = 1;
    let minX = 0;
    let maxX = 0;

    const pointer = { x: 0, y: 0, inside: false };
    let wave = { start: 0, duration: 1500, strength: 0 };
    let nextWave = 0;
    let frameId = 0;
    let wakeId = 0;
    let last = 0;
    let onScreen = true;
    let generation = 0;

    function readColours() {
      const style = getComputedStyle(host!);
      const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
      colour = { fg: read("--fg", colour.fg), rule: read("--rule", colour.rule), pixel: read("--pixel", colour.pixel) };
    }

    /** The cells under text (and around the name) stay empty and never warm up. */
    function buildGrid(box: DOMRect) {
      cell = width < 640 ? 12 : 14;
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      quiet = new Uint8Array(cols * rows);
      heat = new Float32Array(cols * rows);
      warm = 0;
      const pad = cell;
      for (const element of host!.querySelectorAll("[data-pixel-quiet], [data-particle-text]")) {
        const r = element.getBoundingClientRect();
        const c0 = Math.max(0, Math.floor((r.left - box.left - pad) / cell));
        const c1 = Math.min(cols - 1, Math.ceil((r.right - box.left + pad) / cell));
        const r0 = Math.max(0, Math.floor((r.top - box.top - pad) / cell));
        const r1 = Math.min(rows - 1, Math.ceil((r.bottom - box.top + pad) / cell));
        for (let row = r0; row <= r1; row += 1) quiet.fill(1, row * cols + c0, row * cols + c1 + 1);
      }
      paintGrid();
    }

    /** The still dots, on their own canvas: drawn once per size or theme. */
    function paintGrid() {
      gridCanvas!.width = canvas!.width;
      gridCanvas!.height = canvas!.height;
      gctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx!.fillStyle = colour.rule;
      const dot = 1.6;
      gctx!.beginPath();
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          if (quiet[row * cols + col]) continue;
          gctx!.rect(col * cell + (cell - dot) / 2, row * cell + (cell - dot) / 2, dot, dot);
        }
      }
      gctx!.fill();
    }

    /** Samples the name's real letters (same font, size and spacing) onto a pixel grid. */
    async function sampleName(box: DOMRect, run: number) {
      const style = getComputedStyle(name!);
      const fontSize = parseFloat(style.fontSize);
      const font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      try {
        await document.fonts.load(font, "PIXEL STUDIOS");
      } catch {
        // Sample with whatever font is available.
      }
      if (run !== generation) return false;

      const step = Math.max(3, Math.round(fontSize / 34));
      size = Math.max(2, step * 0.8);
      drift = step * 0.18; // small pixels drift less, so a small name stays crisp
      const points: number[] = [];
      const scratch = document.createElement("canvas");
      const s = scratch.getContext("2d", { willReadFrequently: true });
      if (!s) return false;

      for (const line of Array.from(name!.children) as HTMLElement[]) {
        const text = line.textContent ?? "";
        const r = line.getBoundingClientRect();
        if (!text || r.width === 0) continue;
        scratch.width = Math.ceil(r.width) + step * 4;
        scratch.height = Math.ceil(r.height) + step * 4;
        s.font = font;
        s.letterSpacing = style.letterSpacing;
        s.textBaseline = "alphabetic";
        s.fillStyle = "#000";
        const m = s.measureText(text);
        const ascent = m.fontBoundingBoxAscent || fontSize * 0.8;
        const descent = m.fontBoundingBoxDescent || fontSize * 0.2;
        // Where CSS puts the baseline in this line box.
        const baseline = (r.height - (ascent + descent)) / 2 + ascent;
        s.fillText(text, step * 2, step * 2 + baseline);
        const data = s.getImageData(0, 0, scratch.width, scratch.height).data;
        const left = r.left - box.left - step * 2;
        const top = r.top - box.top - step * 2;
        for (let py = step / 2; py < scratch.height; py += step) {
          for (let px = step / 2; px < scratch.width; px += step) {
            if (data[((py | 0) * scratch.width + (px | 0)) * 4 + 3] > 140) points.push(left + px, top + py);
          }
        }
      }
      if (run !== generation || points.length === 0) return false;

      count = points.length / 2;
      hx = new Float32Array(count);
      hy = new Float32Array(count);
      x = new Float32Array(count);
      y = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      phase = new Float32Array(count);
      accent = new Uint8Array(count);
      kicked = new Uint8Array(count);
      minX = Infinity;
      maxX = -Infinity;
      for (let i = 0; i < count; i += 1) {
        hx[i] = x[i] = points[i * 2];
        hy[i] = y[i] = points[i * 2 + 1];
        phase[i] = Math.random() * Math.PI * 2;
        accent[i] = Math.random() < 0.035 ? 1 : 0;
        minX = Math.min(minX, hx[i]);
        maxX = Math.max(maxX, hx[i]);
      }
      return true;
    }

    /** Starts a wave that runs through the name from left to right. */
    function startWave(now: number, strength: number) {
      wave = { start: now, duration: 1500, strength };
      kicked.fill(0);
      nextWave = now + 7000 + Math.random() * 3000;
    }

    function update(now: number, dt: number) {
      const k = dt / 16.7;
      const t = now / 1000;

      // The wave front kicks each pixel once as it passes, along a flowing current.
      if (wave.strength > 0) {
        const p = (now - wave.start) / wave.duration;
        const front = minX - 40 + p * (maxX - minX + 80);
        if (p > 1.15) wave.strength = 0;
        for (let i = 0; i < count; i += 1) {
          if (kicked[i] || hx[i] > front) continue;
          kicked[i] = 1;
          const angle = -0.5 + Math.sin(hy[i] * 0.045 + hx[i] * 0.006 + phase[i] * 0.3) * 0.9;
          const speed = wave.strength * (0.55 + Math.random() * 0.75);
          vx[i] += Math.cos(angle) * speed;
          vy[i] += Math.sin(angle) * speed;
        }
      } else if (now > nextWave) {
        startWave(now, 2.6);
      }

      const radius = coarse ? 70 : 110;
      const r2 = radius * radius;
      const spring = 0.055 * k;
      const damping = Math.pow(0.87, k);
      // On touch screens the idle drift would be under a pixel: skip it, so
      // the loop can sleep between waves.
      const sway = coarse ? 0 : drift;
      for (let i = 0; i < count; i += 1) {
        // A slow current keeps every pixel moving a little around its home.
        const tx = hx[i] + Math.sin(hy[i] * 0.05 + t * 1.3 + phase[i]) * sway;
        const ty = hy[i] + Math.cos(hx[i] * 0.04 + t * 1.1 + phase[i]) * sway;
        let ax = (tx - x[i]) * spring;
        let ay = (ty - y[i]) * spring;
        if (pointer.inside) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) + 0.01;
            const f = (1 - d / radius) ** 2 * 2.4 * k;
            // Push away, with a swirl so the pixels flow round the pointer.
            ax += (dx / d) * f - (dy / d) * f * 0.7;
            ay += (dy / d) * f + (dx / d) * f * 0.7;
          }
        }
        vx[i] = (vx[i] + ax) * damping;
        vy[i] = (vy[i] + ay) * damping;
        x[i] += vx[i] * k;
        y[i] += vy[i] * k;
      }

      // The pointer warms the grid around it; warmth cools down over time.
      if (warm > 0) {
        const cooling = Math.pow(0.95, k);
        warm = 0;
        for (let i = 0; i < heat.length; i += 1) {
          if (heat[i] < 0.01) continue;
          heat[i] *= cooling;
          warm += 1;
        }
      }
      if (pointer.inside) warmAround(pointer.x, pointer.y, 5, (d) => (1 - d) ** 1.4);
    }

    /** Warms the cells within `reach` cells of a point; `amount` maps distance (0–1) to warmth. */
    function warmAround(px: number, py: number, reach: number, amount: (d: number) => number) {
      const pc = Math.floor(px / cell);
      const pr = Math.floor(py / cell);
      for (let row = Math.max(0, pr - reach); row <= Math.min(rows - 1, pr + reach); row += 1) {
        for (let col = Math.max(0, pc - reach); col <= Math.min(cols - 1, pc + reach); col += 1) {
          const i = row * cols + col;
          if (quiet[i]) continue;
          const d = Math.hypot(col - pc, row - pr) / reach;
          if (d < 1) {
            heat[i] = Math.max(heat[i], amount(d));
            warm += 1;
          }
        }
      }
    }

    function draw() {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Warm grid cells grow, from the hairline colour to clay to ember.
      if (warm > 0) {
        const cells = [new Path2D(), new Path2D(), new Path2D()];
        for (let i = 0; i < heat.length; i += 1) {
          const h = heat[i];
          if (h < 0.04) continue;
          const s = 1.6 + h * cell * 0.62;
          const col = i % cols;
          const row = (i - col) / cols;
          cells[h > 0.55 ? 2 : h > 0.22 ? 1 : 0].rect(col * cell + (cell - s) / 2, row * cell + (cell - s) / 2, s, s);
        }
        ctx!.fillStyle = colour.rule;
        ctx!.fill(cells[0]);
        ctx!.fillStyle = CLAY;
        ctx!.fill(cells[1]);
        ctx!.fillStyle = colour.pixel;
        ctx!.fill(cells[2]);
      }

      // Name pixels, sorted in one pass: the band's text colour, then clay and
      // ember where they are pushed.
      const tones = [new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < count; i += 1) {
        const moved = Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]);
        tones[accent[i] || moved > 16 ? 2 : moved > 6 ? 1 : 0].rect(x[i] - size / 2, y[i] - size / 2, size, size);
      }
      ctx!.fillStyle = colour.fg;
      ctx!.fill(tones[0]);
      ctx!.fillStyle = CLAY;
      ctx!.fill(tones[1]);
      ctx!.fillStyle = colour.pixel;
      ctx!.fill(tones[2]);
    }

    /** Nothing is moving: no wave, no pointer, no warm dots, every pixel at rest. */
    function settled() {
      if (wave.strength > 0 || pointer.inside || warm > 0) return false;
      for (let i = 0; i < count; i += 1) {
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.01 || Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) > 0.5) return false;
      }
      return true;
    }

    function stillFrame() {
      for (let i = 0; i < count; i += 1) {
        x[i] = hx[i];
        y[i] = hy[i];
        vx[i] = vy[i] = 0;
      }
      heat.fill(0);
      warm = 0;
      draw();
    }

    const frameGap = coarse ? 1000 / 30 - 2 : 0;

    function tick(now: number) {
      frameId = requestAnimationFrame(tick);
      if (now - last < frameGap) return;
      const dt = Math.min(now - last, 64);
      last = now;
      update(now, dt);
      draw();
      // Touch screens: sleep until the next wave once everything has settled.
      if (coarse && settled()) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        window.clearTimeout(wakeId);
        wakeId = window.setTimeout(run, Math.max(0, nextWave - performance.now()));
      }
    }

    function run() {
      cancelAnimationFrame(frameId);
      window.clearTimeout(wakeId);
      if (count === 0) return;
      if (!motion.matches) {
        stillFrame();
        return;
      }
      if (onScreen && document.visibilityState === "visible") {
        last = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    }

    async function layout(intro: boolean) {
      const run_ = (generation += 1);
      const box = host!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      readColours();
      const ok = await sampleName(box, run_);
      if (!ok || run_ !== generation) return;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      buildGrid(box);
      draw();
      name!.setAttribute("data-live", "");
      if (intro && motion.matches) startWave(performance.now() + 120, 7);
      run();
    }

    let first = true;
    let pending = 0;
    const resize = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => void layout(false));
    });

    // Start when the page is loaded, the fonts are in and the browser is idle.
    let stopped = false;
    let idleId = 0;
    // Safari has no requestIdleCallback: a short timeout does the same job there.
    const idleApi = typeof window.requestIdleCallback === "function";
    const whenIdle = (callback: () => void) =>
      idleApi ? window.requestIdleCallback(callback, { timeout: 2000 }) : window.setTimeout(callback, 200);
    const begin = () => {
      if (stopped) return;
      void layout(true);
      resize.observe(host);
      resize.observe(name);
    };
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    void Promise.all([loaded, document.fonts.ready]).then(() => {
      if (!stopped) idleId = whenIdle(begin);
    });

    // The theme switch changes the band's colours: repaint with the new ones.
    const theme = new MutationObserver(() => {
      readColours();
      paintGrid();
      if (!motion.matches) stillFrame();
      else draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      run();
    });
    visibility.observe(host);

    const onVisibility = () => run();
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", run);

    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      const wasInside = pointer.inside;
      pointer.inside = true;
      if (!wasInside && !frameId) run();
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    // A click or tap: a ring of warm dots, and the nearby pixels burst outwards.
    const onDown = (event: PointerEvent) => {
      if (!motion.matches) return;
      const box = host.getBoundingClientRect();
      const px = event.clientX - box.left;
      const py = event.clientY - box.top;
      warmAround(px, py, 8, (d) => 1 - Math.abs(d - 0.6) * 2.2);
      for (let i = 0; i < count; i += 1) {
        const dx = x[i] - px;
        const dy = y[i] - py;
        const d = Math.hypot(dx, dy) + 0.01;
        if (d > 160) continue;
        const f = (1 - d / 160) * 9;
        vx[i] += (dx / d) * f;
        vy[i] += (dy / d) * f;
      }
      if (!frameId) run();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    return () => {
      stopped = true;
      if (idleApi) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      generation += 1;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(pending);
      window.clearTimeout(wakeId);
      resize.disconnect();
      theme.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", run);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      name.removeAttribute("data-live");
    };
  }, []);

  const layer = "pointer-events-none absolute inset-0 -z-10 size-full";
  return (
    <>
      <canvas ref={gridRef} aria-hidden="true" className={layer} />
      <canvas ref={canvasRef} aria-hidden="true" className={layer} />
    </>
  );
}
