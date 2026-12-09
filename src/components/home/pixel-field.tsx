"use client";

import { useEffect, useRef } from "react";
import { MARK_HEIGHT, MARK_LETTER_PATH, MARK_PIXELS_PATH, MARK_WIDTH } from "@/components/logo";

// Palette (see src/app/globals.css). A canvas can't use Tailwind classes, so
// the hex values are repeated here.
const STONE = "#6D6D6D";
const PAPER = "#FCFCF5";
const EMBER = "#FF5024";
const CLAY = "#CC7240";
const COLOURS = [STONE, PAPER, CLAY, EMBER] as const;
const [C_STONE, C_PAPER, C_CLAY, C_EMBER] = [0, 1, 2, 3];

// What each grid cell is.
const AMBIENT = 0; // the breathing field
const QUIET = 1; // behind text: a still, tiny dot
const LETTER = 2; // the "P" of the mark
const MARK_PIXEL = 3; // the mark's three ember pixels

/**
 * The hero's live background: a grid of square "pixels" on the ink band.
 *
 * - A slow diagonal wave makes the field breathe.
 * - The Pixel Studios mark is built from the same pixels inside the element
 *   marked [data-pixel-stage], and assembles itself on load.
 * - The pointer leaves a warm trail (clay, then ember) that cools down, and a
 *   tap or click sends out a small burst.
 * - Now and then a single pixel sparks, so the field stays alive on phones.
 *
 * Text stays readable: behind elements marked [data-pixel-quiet] the field is
 * a still grid of tiny dots, with no trail and no sparks.
 *
 * Only solid palette colours are drawn (pixels grow and shrink rather than
 * fade). It is decorative (aria-hidden, no pointer events of its own), draws
 * a single still frame when the visitor prefers reduced motion, pauses when
 * the hero is off screen or the tab is hidden, and caps resolution at 2x.
 */
export function PixelField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    let width = 0;
    let height = 0;
    let cell = 16;
    let cols = 0;
    let rows = 0;
    let kind = new Uint8Array(0);
    let heat = new Float32Array(0);
    let born = new Float32Array(0);
    let size = new Float32Array(0);
    let tone = new Uint8Array(0);

    const start = performance.now();
    let last = start;
    let frameId = 0;
    let onScreen = true;
    const pointer = { x: 0, y: 0, inside: false };

    /** Rebuilds the grid for the current size and the text and stage positions. */
    function layout() {
      const box = host!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      cell = width < 640 ? 12 : 14;
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      const count = cols * rows;
      kind = new Uint8Array(count);
      heat = new Float32Array(count);
      born = new Float32Array(count);
      size = new Float32Array(count);
      tone = new Uint8Array(count);

      const local = (element: Element) => {
        const r = element.getBoundingClientRect();
        return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top };
      };

      // Quiet zones, with a little room around the text.
      const pad = cell;
      for (const element of host!.querySelectorAll("[data-pixel-quiet]")) {
        const r = local(element);
        const c0 = Math.max(0, Math.floor((r.left - pad) / cell));
        const c1 = Math.min(cols - 1, Math.ceil((r.right + pad) / cell));
        const r0 = Math.max(0, Math.floor((r.top - pad) / cell));
        const r1 = Math.min(rows - 1, Math.ceil((r.bottom + pad) / cell));
        for (let row = r0; row <= r1; row += 1) {
          for (let col = c0; col <= c1; col += 1) kind[row * cols + col] = QUIET;
        }
      }

      // The mark, rasterised onto the grid: one canvas pixel per cell.
      let centreX = width * 0.75;
      let centreY = height * 0.45;
      const stage = host!.querySelector("[data-pixel-stage]");
      if (stage) {
        const r = local(stage);
        centreX = (r.left + r.right) / 2;
        centreY = (r.top + r.bottom) / 2;
        const fit = Math.min((r.right - r.left) / cell, ((r.bottom - r.top) / cell) * (MARK_WIDTH / MARK_HEIGHT));
        const markCols = Math.floor(fit);
        const markRows = Math.round((markCols * MARK_HEIGHT) / MARK_WIDTH);
        if (markCols >= 12) {
          const raster = document.createElement("canvas");
          raster.width = markCols;
          raster.height = markRows;
          const rctx = raster.getContext("2d", { willReadFrequently: true });
          if (rctx) {
            rctx.scale(markCols / MARK_WIDTH, markRows / MARK_HEIGHT);
            rctx.fillStyle = "#ff0000";
            rctx.fill(new Path2D(MARK_LETTER_PATH));
            rctx.fillStyle = "#0000ff";
            rctx.fill(new Path2D(MARK_PIXELS_PATH));
            const data = rctx.getImageData(0, 0, markCols, markRows).data;
            const col0 = Math.round((centreX - (markCols * cell) / 2) / cell);
            const row0 = Math.round((centreY - (markRows * cell) / 2) / cell);
            for (let y = 0; y < markRows; y += 1) {
              for (let x = 0; x < markCols; x += 1) {
                const k = (y * markCols + x) * 4;
                if (data[k + 3] < 128) continue;
                const col = col0 + x;
                const row = row0 + y;
                if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
                const i = row * cols + col;
                kind[i] = data[k + 2] > data[k] ? MARK_PIXEL : LETTER;
                // The mark builds itself from left to right.
                born[i] = 350 + (x / markCols) * 900 + Math.random() * 260;
              }
            }
          }
        }
      }

      // Everything else ripples in outward from the mark.
      const reach = Math.hypot(width, height);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const i = row * cols + col;
          if (kind[i] === LETTER || kind[i] === MARK_PIXEL) continue;
          const distance = Math.hypot(col * cell - centreX, row * cell - centreY);
          born[i] = 80 + (distance / reach) * 1100;
        }
      }
    }

    /** Works out every cell's size and colour for time t (ms since start). */
    function compute(t: number, dt: number, animate: boolean) {
      const cooling = Math.pow(0.955, dt / 16.7);
      const wavePhase = animate ? t * 0.0011 : 0;

      // The pointer warms the cells around it.
      if (animate && pointer.inside) {
        const radius = 5;
        const pc = Math.floor(pointer.x / cell);
        const pr = Math.floor(pointer.y / cell);
        for (let row = pr - radius; row <= pr + radius; row += 1) {
          if (row < 0 || row >= rows) continue;
          for (let col = pc - radius; col <= pc + radius; col += 1) {
            if (col < 0 || col >= cols) continue;
            const i = row * cols + col;
            if (kind[i] === QUIET) continue;
            const d = Math.hypot(col - pc, row - pr) / radius;
            if (d < 1) heat[i] = Math.max(heat[i], (1 - d) ** 1.4);
          }
        }
      }

      // An occasional spark, about four a second.
      if (animate && t > 1600 && Math.random() < 1 - Math.pow(1 - 0.07, dt / 16.7)) {
        const i = Math.floor(Math.random() * kind.length);
        if (kind[i] === AMBIENT || kind[i] === LETTER) heat[i] = 1;
      }

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const i = row * cols + col;
          const k = kind[i];
          const wave = Math.sin(col * 0.3 + row * 0.17 - wavePhase) * 0.5 + 0.5;
          const h = (heat[i] *= cooling);
          let s: number;
          let c: number;

          if (k === QUIET) {
            s = 0.1;
            c = C_STONE;
          } else if (k === LETTER) {
            s = 0.6 + wave * 0.16 + h * 0.22;
            c = h > 0.55 ? C_EMBER : h > 0.22 ? C_CLAY : C_PAPER;
          } else if (k === MARK_PIXEL) {
            s = 0.78 + wave * 0.06 + h * 0.14;
            c = C_EMBER;
          } else {
            s = 0.07 + wave * 0.17 + h * 0.6;
            c = h > 0.55 ? C_EMBER : h > 0.22 ? C_CLAY : C_STONE;
          }

          // Appear: grow from nothing, with a little overshoot.
          if (animate) {
            const p = (t - born[i]) / 450;
            if (p <= 0) s = 0;
            else if (p < 1) s *= 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
          }

          size[i] = Math.min(s, 0.94) * cell;
          tone[i] = c;
        }
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      for (let c = 0; c < COLOURS.length; c += 1) {
        ctx!.fillStyle = COLOURS[c];
        ctx!.beginPath();
        for (let i = 0; i < size.length; i += 1) {
          if (tone[i] !== c) continue;
          const s = size[i];
          if (s < 0.6) continue;
          const col = i % cols;
          const row = (i - col) / cols;
          const x = col * cell + (cell - s) / 2;
          const y = row * cell + (cell - s) / 2;
          ctx!.rect(x, y, s, s);
        }
        ctx!.fill();
      }
    }

    function stillFrame() {
      heat.fill(0);
      compute(0, 0, false);
      draw();
    }

    // Touch screens get 30 frames a second: the motion is slow enough to look
    // the same, and it halves the drawing work (and battery) on phones.
    const frameGap = window.matchMedia("(pointer: coarse)").matches ? 1000 / 30 - 2 : 0;

    function tick(now: number) {
      frameId = requestAnimationFrame(tick);
      if (now - last < frameGap) return;
      const dt = Math.min(now - last, 64);
      last = now;
      compute(now - start, dt, true);
      draw();
    }

    function run() {
      cancelAnimationFrame(frameId);
      if (!motion.matches) {
        stillFrame();
        return;
      }
      if (onScreen && document.visibilityState === "visible") {
        last = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    }

    let pending = 0;
    function relayout() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        layout();
        if (!motion.matches) {
          stillFrame();
          return;
        }
        compute(performance.now() - start, 0, true);
        draw();
      });
    }

    layout();
    run();

    // ResizeObserver also reports once on observe: skip that first report,
    // the grid was just built.
    let first = true;
    const resize = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      relayout();
    });
    resize.observe(host);
    for (const element of host.querySelectorAll("[data-pixel-quiet], [data-pixel-stage]")) {
      resize.observe(element);
    }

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
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    // A tap or click: a ring of warm pixels around the point.
    const onDown = (event: PointerEvent) => {
      if (!motion.matches) return;
      const box = host.getBoundingClientRect();
      const pc = Math.floor((event.clientX - box.left) / cell);
      const pr = Math.floor((event.clientY - box.top) / cell);
      const radius = 8;
      for (let row = pr - radius; row <= pr + radius; row += 1) {
        for (let col = pc - radius; col <= pc + radius; col += 1) {
          if (row < 0 || col < 0 || row >= rows || col >= cols) continue;
          const i = row * cols + col;
          if (kind[i] === QUIET) continue;
          const d = Math.hypot(col - pc, row - pr) / radius;
          if (d < 1) heat[i] = Math.max(heat[i], 1 - Math.abs(d - 0.6) * 2.2);
        }
      }
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(pending);
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", run);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 size-full ${className}`}
    />
  );
}
