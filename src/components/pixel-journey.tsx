"use client";

import { useEffect, useRef } from "react";

// Clay is an illustration colour only (see globals.css), the same in both themes.
const CLAY = "#CC7240";

/**
 * Small pixel icons the travelling pixels form, one per section that asks for
 * one with data-journey="<name>". "#" is a pixel in the band's hairline
 * colour, "*" an ember pixel.
 */
const ICONS: Record<string, string[]> = {
  // How We Work: a gear.
  gear: [
    "....#....",
    ".#.###.#.",
    "..#####..",
    ".###.###.",
    "####*####",
    ".###.###.",
    "..#####..",
    ".#.###.#.",
    "....#....",
  ],
  // Work: a browser window.
  browser: [
    "#########",
    "#*.#.#..#",
    "#########",
    "#.......#",
    "#.###...#",
    "#.......#",
    "#.#####.#",
    "#.......#",
    "#########",
  ],
  // Services: four blocks, one in ember.
  blocks: [
    "###.###",
    "###.###",
    "###.###",
    ".......",
    "###.***",
    "###.***",
    "###.***",
  ],
  // The chatbot: a speech bubble.
  chat: [
    ".#######.",
    "#.......#",
    "#.*.*.*.#",
    "#.......#",
    ".#######.",
    "..##.....",
    "..#......",
  ],
  // FAQ: a question mark.
  question: [
    "..####..",
    ".##..##.",
    ".....##.",
    "....##..",
    "...##...",
    "...##...",
    "........",
    "...**...",
  ],
  // The call to action: growing bars.
  growth: [
    ".......**",
    ".......**",
    "....##.**",
    "....##.**",
    ".##.##.**",
    ".##.##.**",
    "#########",
  ],
  // Advanced chatbots: connected systems.
  network: [
    "**.....**",
    "**.....**",
    "..#...#..",
    "...#.#...",
    "....#....",
    "...#.#...",
    "..#...#..",
    "**.....**",
    "**.....**",
  ],
  // Lead collection: a funnel.
  funnel: [
    "#########",
    ".#######.",
    "..#####..",
    "...###...",
    "....#....",
    "....#....",
    "....*....",
  ],
  // Inner pages: a small spark.
  spark: [
    "...#...",
    ".#.#.#.",
    "..###..",
    "###*###",
    "..###..",
    ".#.#.#.",
    "...#...",
  ],
};

type Cell = { x: number; y: number; accent: boolean };
type Station = { cells: Cell[]; centreY: number; centreX: number };
type Band = { top: number; bottom: number; rule: string; pixel: string; ember: boolean };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);

/**
 * The background "pixel journey": as you scroll, a few dozen pixels peel off
 * the hero's pixel name, follow you down the page at its edge, and gather into
 * a small pixel icon in the empty space above each section's heading (a gear
 * by How We Work, a browser window by the work, a speech bubble by the
 * chatbot and so on), then scatter again as you scroll on.
 *
 * Subtle on purpose: the icons are drawn in the section's hairline colour with
 * a few ember pixels, and pixels only light up in clay and ember while they
 * fly. Solid colours only, nothing fades.
 *
 * It is one canvas on a sticky layer that fills the screen, between the
 * sections' colour and their content (see band-section in globals.css), so it
 * never covers text, cards or buttons. It starts once the page has loaded and
 * the browser is idle, draws only while you scroll or while the pixels are
 * still settling, and does nothing at all on a page without data-journey
 * sections. With reduced motion nothing travels: each icon is simply drawn in
 * its place.
 */
export function PixelJourney() {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!layer || !canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    let stations: Station[] = [];
    let bands: Band[] = [];
    let start: { x: number; y: number }[] = []; // where the pixels begin: the hero name
    let count = 0;
    let x = new Float32Array(0);
    let y = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let tx = new Float32Array(0);
    let ty = new Float32Array(0);
    let pull = new Float32Array(0);
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let accent = new Uint8Array(0);
    let cell = 7;
    let size = 5;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let last = 0;
    let lastScroll = 0;
    let hidden = true;
    let ready = false;
    let startKey = "";
    let scrollVelocity = 0;
    let lastScrollY = 0;

    /** Points spread over the hero name's letters, in page coordinates. */
    function sampleStart(): { x: number; y: number }[] {
      const name = document.querySelector<HTMLElement>("main [data-particle-text]");
      if (!name) return [];
      const style = getComputedStyle(name);
      const fontSize = parseFloat(style.fontSize);
      const font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      const step = Math.max(4, fontSize / 10);
      const scratch = document.createElement("canvas");
      const s = scratch.getContext("2d", { willReadFrequently: true });
      if (!s) return [];
      const points: { x: number; y: number }[] = [];
      for (const line of Array.from(name.children) as HTMLElement[]) {
        const r = line.getBoundingClientRect();
        if (!r.width) continue;
        scratch.width = Math.ceil(r.width);
        scratch.height = Math.ceil(r.height);
        s.font = font;
        s.letterSpacing = style.letterSpacing;
        s.textBaseline = "alphabetic";
        const m = s.measureText(line.textContent ?? "");
        const ascent = m.fontBoundingBoxAscent || fontSize * 0.8;
        const descent = m.fontBoundingBoxDescent || fontSize * 0.2;
        s.fillText(line.textContent ?? "", 0, (r.height - (ascent + descent)) / 2 + ascent);
        const data = s.getImageData(0, 0, scratch.width, scratch.height).data;
        for (let py = step / 2; py < scratch.height; py += step) {
          for (let px = step / 2; px < scratch.width; px += step) {
            if (data[((py | 0) * scratch.width + (px | 0)) * 4 + 3] > 140) {
              points.push({ x: r.left + px, y: r.top + window.scrollY + py });
            }
          }
        }
      }
      // Shuffle, so any slice of them is spread over the whole name.
      for (let i = points.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [points[i], points[j]] = [points[j], points[i]];
      }
      return points;
    }

    /** Finds the sections, places their icons and reads the band colours. */
    function measure() {
      const box = layer!.getBoundingClientRect();
      width = box.width;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(box.width * dpr);
      const ch = Math.round(box.height * dpr);
      if (canvas!.width !== cw || canvas!.height !== ch) {
        canvas!.width = cw;
        canvas!.height = ch;
      }
      const small = width < 640;
      cell = small ? 5.5 : 7;
      size = cell - 2;

      const scrollY = window.scrollY;
      stations = Array.from(document.querySelectorAll<HTMLElement>("main [data-journey]")).flatMap((section) => {
        const icon = ICONS[section.dataset.journey ?? ""];
        if (!icon) return [];
        const wrap = section.querySelector<HTMLElement>(":scope > .wrap") ?? section;
        const ws = getComputedStyle(wrap);
        const ss = getComputedStyle(section);
        const r = section.getBoundingClientRect();
        const wr = wrap.getBoundingClientRect();
        const left = wr.left + parseFloat(ws.paddingLeft);
        const right = wr.right - parseFloat(ws.paddingRight);
        // The empty space above the heading: the section's and the wrap's top padding.
        const space = parseFloat(ss.paddingTop) + (wrap === section ? 0 : parseFloat(ws.paddingTop));
        const w = icon[0].length * cell;
        const h = icon.length * cell;
        // Icons sit on the right, so the pixels travel down the edge of the
        // page and never cross the text (data-journey-side="left" moves one).
        const onLeft = section.dataset.journeySide === "left";
        const x0 = onLeft ? left : right - w;
        const y0 = r.top + scrollY + Math.max(cell, (space - h) / 2);
        const cells: Cell[] = [];
        icon.forEach((row, ry) =>
          [...row].forEach((ch, rx) => {
            if (ch !== "." && ch !== " ") cells.push({ x: x0 + rx * cell + cell / 2, y: y0 + ry * cell + cell / 2, accent: ch === "*" });
          }),
        );
        return [{ cells, centreX: x0 + w / 2, centreY: y0 + h / 2 }];
      });

      bands = Array.from(document.querySelectorAll<HTMLElement>("main section[data-band]")).map((section) => {
        const r = section.getBoundingClientRect();
        const style = getComputedStyle(section);
        return {
          top: r.top + scrollY,
          bottom: r.bottom + scrollY,
          rule: style.getPropertyValue("--rule").trim() || CLAY,
          pixel: style.getPropertyValue("--pixel").trim() || CLAY,
          ember: section.dataset.band === "ember",
        };
      });

      if (stations.length === 0) {
        count = 0;
        return;
      }

      // Sample the hero name again only if it moved or changed size.
      const name = document.querySelector<HTMLElement>("main [data-particle-text]");
      const nr = name?.getBoundingClientRect();
      const key = nr ? `${Math.round(nr.width)}|${Math.round(nr.height)}|${Math.round(nr.top + scrollY)}` : "";
      if (key !== startKey) {
        startKey = key;
        start = sampleStart();
      }
      const needed = Math.max(...stations.map((s) => s.cells.length));
      if (needed !== count) {
        count = needed;
        x = new Float32Array(count);
        y = new Float32Array(count);
        vx = new Float32Array(count);
        vy = new Float32Array(count);
        tx = new Float32Array(count);
        ty = new Float32Array(count);
        pull = new Float32Array(count);
        ox = new Float32Array(count);
        oy = new Float32Array(count);
        accent = new Uint8Array(count);
        for (let i = 0; i < count; i += 1) {
          // Each pixel follows at its own pace, so they stream rather than move as one block.
          pull[i] = 0.035 + Math.random() * 0.05;
          const a = Math.random() * Math.PI * 2;
          const d = Math.sqrt(Math.random());
          ox[i] = Math.cos(a) * d;
          oy[i] = Math.sin(a) * d;
        }
        targets();
        x.set(tx);
        y.set(ty);
      }
    }

    /** How much a station's icon should be formed, from where it is on screen. */
    function presence(screenY: number) {
      if (screenY < height * 0.14) return smooth(clamp01((screenY + height * 0.08) / (height * 0.22)));
      if (screenY > height * 0.8) return smooth(clamp01((height * 1.0 - screenY) / (height * 0.2)));
      return 1;
    }

    /** Where every pixel should be now, in screen coordinates. */
    function targets() {
      const scrollY = window.scrollY;

      // The station whose icon is most on screen.
      let best = -1;
      let weight = 0;
      stations.forEach((s, i) => {
        const w = presence(s.centreY - scrollY);
        if (w > weight) {
          weight = w;
          best = i;
        }
      });
      // At the top of the page the pixels sit in the hero name.
      const fromStart = start.length ? smooth(clamp01(1 - scrollY / (height * 0.45))) : 0;

      // Past the last icon the journey is over: the pixels stay in it and
      // scroll away with it, rather than following the reader to the end.
      const upcoming = stations.find((s) => s.centreY - scrollY > height * 0.35);
      if (!upcoming) {
        best = stations.length - 1;
        weight = 1;
      }

      // Between icons they drift at the edge of the screen, on the side of the next icon.
      const next = upcoming ?? stations[stations.length - 1];
      const edge = next.centreX > width / 2 ? width - Math.max(14, (width - next.centreX) * 0.5) : Math.max(14, next.centreX * 0.5);
      const spreadX = Math.min(cell * 5, Math.max(cell * 1.5, Math.min(edge, width - edge) - 4));
      const spreadY = cell * (width < 640 ? 12 : 10);
      const cy = height * 0.5;

      const station = best >= 0 ? stations[best] : null;
      // While you scroll, the drifting pixels trail behind a little, each by its own amount.
      const trail = Math.max(-36, Math.min(36, scrollVelocity));
      for (let i = 0; i < count; i += 1) {
        let gx = edge + ox[i] * spreadX;
        let gy = cy + oy[i] * spreadY - trail * (1 + pull[i] * 30);
        let isAccent = false;
        if (station && weight > 0) {
          const c = station.cells[i % station.cells.length];
          const w = smooth(weight);
          gx += (c.x - gx) * w;
          gy += (c.y - scrollY - gy) * w;
          isAccent = c.accent && weight > 0.5;
        }
        if (fromStart > 0) {
          const p = start[i % start.length];
          gx += (p.x - gx) * fromStart;
          gy += (p.y - scrollY - gy) * fromStart;
        }
        tx[i] = gx;
        ty[i] = gy;
        accent[i] = isAccent ? 1 : 0;
      }
      return fromStart;
    }

    function bandAt(pageY: number) {
      for (const band of bands) if (pageY >= band.top && pageY < band.bottom) return band;
      return null;
    }

    /**
     * A pixel's colour: the band's hairline colour at rest, ember for the
     * icon's accent pixels, clay and then ember while it flies. On the ember
     * band everything is clay, tone on tone, and only the fastest pixels ink.
     */
    function colourFor(band: Band, speed: number, isAccent: boolean) {
      if (band.ember) return speed > 4 ? band.rule : CLAY;
      if (speed > 4 || isAccent) return band.pixel;
      return speed > 1.4 ? CLAY : band.rule;
    }

    function draw(top: number) {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      if (hidden) return;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scrollY = window.scrollY;
      for (let i = 0; i < count; i += 1) {
        const band = bandAt(y[i] + scrollY);
        if (!band) continue;
        ctx!.fillStyle = colourFor(band, Math.abs(vx[i]) + Math.abs(vy[i]), accent[i] === 1);
        ctx!.fillRect(x[i] - size / 2, y[i] - top - size / 2, size, size);
      }
    }

    /** Reduced motion: every icon in its place, nothing travels. */
    function drawStill(top: number) {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scrollY = window.scrollY;
      for (const station of stations) {
        const screenY = station.centreY - scrollY;
        if (screenY < -100 || screenY > height + 100) continue;
        for (const c of station.cells) {
          const band = bandAt(c.y);
          if (!band) continue;
          ctx!.fillStyle = colourFor(band, 0, c.accent);
          ctx!.fillRect(c.x - size / 2, c.y - scrollY - top - size / 2, size, size);
        }
      }
    }

    function tick(now: number) {
      const dt = Math.min(now - last, 64);
      last = now;
      const k = dt / 16.7;
      // Scroll speed in pixels per frame, smoothed.
      const scrollY = window.scrollY;
      scrollVelocity += ((scrollY - lastScrollY) / Math.max(k, 0.25) - scrollVelocity) * 0.25;
      lastScrollY = scrollY;
      const fromStart = targets();
      let moving = false;
      const damping = Math.pow(0.8, k);
      for (let i = 0; i < count; i += 1) {
        const ax = (tx[i] - x[i]) * pull[i] * k;
        const ay = (ty[i] - y[i]) * pull[i] * k;
        vx[i] = (vx[i] + ax) * damping;
        vy[i] = (vy[i] + ay) * damping;
        x[i] += vx[i] * k;
        y[i] += vy[i] * k;
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.04 || Math.abs(tx[i] - x[i]) + Math.abs(ty[i] - y[i]) > 0.4) moving = true;
      }
      // Back at the top and settled: the pixels are part of the name again.
      hidden = fromStart > 0.97 && !moving;
      draw(layer!.getBoundingClientRect().top);
      if (moving || now - lastScroll < 120 || Math.abs(scrollVelocity) > 0.05) frameId = requestAnimationFrame(tick);
      else {
        frameId = 0;
        scrollVelocity = 0;
      }
    }

    function wake() {
      if (!ready || count === 0) return;
      if (!motion.matches) {
        if (!frameId) {
          frameId = requestAnimationFrame(() => {
            frameId = 0;
            drawStill(layer!.getBoundingClientRect().top);
          });
        }
        return;
      }
      lastScroll = performance.now();
      if (!frameId) {
        last = performance.now();
        lastScrollY = window.scrollY;
        frameId = requestAnimationFrame(tick);
      }
    }

    function relayout() {
      if (!ready) return;
      measure();
      wake();
    }

    // Start once the page is loaded, the fonts are in and the browser is idle.
    let stopped = false;
    let idleId = 0;
    const idleApi = typeof window.requestIdleCallback === "function";
    const whenIdle = (callback: () => void) =>
      idleApi ? window.requestIdleCallback(callback, { timeout: 2500 }) : window.setTimeout(callback, 300);
    const begin = () => {
      if (stopped) return;
      ready = true;
      measure();
      if (count === 0) return;
      // Loaded part-way down the page: start in place, no fly-in.
      hidden = window.scrollY < 2 && start.length > 0;
      wake();
    };
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    void Promise.all([loaded, document.fonts.ready]).then(() => {
      if (!stopped) idleId = whenIdle(begin);
    });

    // Sections change height (FAQ answers, the brief form, a new window size): place the icons again.
    let pending = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(relayout);
    });
    const main = document.querySelector("main");
    if (main) resize.observe(main);
    resize.observe(layer);

    // The theme switch changes the band colours.
    const theme = new MutationObserver(() => {
      if (!ready) return;
      measure();
      if (motion.matches) draw(layer.getBoundingClientRect().top);
      else drawStill(layer.getBoundingClientRect().top);
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    window.addEventListener("scroll", wake, { passive: true });
    motion.addEventListener("change", relayout);

    return () => {
      stopped = true;
      if (idleApi) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(pending);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("scroll", wake);
      motion.removeEventListener("change", relayout);
    };
  }, []);

  // A screen-sized layer that sticks to the viewport while the page scrolls
  // under it, between the sections' colour (z-index -2) and their content.
  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-pixel-journey
      className="journey-layer pointer-events-none sticky top-0 -z-1 w-full shrink-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
