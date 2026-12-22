"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Film as FilmScene } from "@/components/film/scene";
import { hasGraphicsChip } from "@/components/film/graphics";
import { withBasePath } from "@/lib/base-path";

/**
 * The home page's 3D film. A canvas sticks to the screen while the hero and
 * the chapters scroll over it, and the scroll position is the film's timeline:
 * scroll down and it plays, stop and it holds, scroll up and it runs back.
 * Nothing takes over the scrolling itself, and the words are ordinary page
 * text, so they can be read, selected and found by search engines.
 *
 * The opening shot shows at once as a picture. The scene (scene.ts) and its 3D
 * engine load once the page has loaded and the browser is idle, and take over
 * without a visible cut. Without a graphics chip, where starting is slow, they
 * wait until the visitor first moves or scrolls. Without JavaScript or WebGL, or
 * with reduced motion, each chapter shows a still picture (data-film-still).
 */
const marks = [1, 2, 3, 4, 5, 6];

export function Film({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    if (!root || !layer) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return;

    let stopped = false;
    let film: FilmScene | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let frame = 0;
    let last = 0;
    let at = 0;
    let shown = -1;
    let quality = 1;
    let slow = 16;
    let struggling = 0;
    let seconds = 0;
    let building = 0;
    let gaveUp = false;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const pixels = [...layer.querySelectorAll<HTMLElement>("[data-mark]")];
    const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];

    const words = chapters.map((chapter) => chapter.querySelector<HTMLElement>(".film-copy")!);

    /** Scroll position in chapters: 0 at the top, n when chapter n is centred. */
    function scrolled() {
      const middle = window.innerHeight / 2;
      let [from, y0] = [0, 0];
      const y = window.scrollY;
      for (let i = 0; i < chapters.length; i += 1) {
        const r = chapters[i].getBoundingClientRect();
        const y1 = r.top + y + r.height / 2 - middle;
        if (y < y1) return from + (y - y0) / (y1 - y0);
        [from, y0] = [i + 1, y1];
      }
      return from + Math.min(0.3, (y - y0) / window.innerHeight);
    }

    /** The words arrive and leave with the camera, so they never slide across an object. */
    function speak(now: number) {
      words.forEach((copy, i) => {
        const away = now - (i + 1);
        const seen = Math.min(1, Math.max(0, (0.34 - Math.abs(away)) / 0.1));
        const last = i === words.length - 1 && away > 0;
        copy.style.opacity = last ? "1" : seen.toFixed(3);
        // Hold still while fading: undo the scroll that would carry them off, plus a small drift.
        const chapter = chapters[i];
        const slack = (chapter.offsetHeight - window.innerHeight) / 2;
        const over = Math.max(0, Math.abs(away) * chapter.offsetHeight - slack) * Math.sign(away);
        copy.style.transform = last || !seen ? "none" : `translate3d(0, ${(over - away * 60).toFixed(1)}px, 0)`;
        copy.style.pointerEvents = seen || last ? "" : "none";
      });
    }

    const visible = () => root.getBoundingClientRect().bottom > 0 && document.visibilityState === "visible";

    function size() {
      const box = layer!.getBoundingClientRect();
      const header = 84;
      const hero = root!.querySelector("[data-film-hero]")!.getBoundingClientRect().bottom + window.scrollY + 20;
      const below = Math.max(...words.map((copy) => copy.offsetHeight + parseFloat(getComputedStyle(copy.parentElement!).paddingBottom)));
      film?.resize(box.width, box.height, Math.min(window.devicePixelRatio || 1, 2) * quality, {
        // Under the hero's text the laptop may run off the bottom of a short screen.
        hero: [hero, Math.max(window.innerHeight - 12, hero + 230)],
        words: [header, window.innerHeight - below - 48],
      });
      shown = -1;
    }

    function tick(now: number) {
      const took = Math.min(now - last, 400);
      const gap = Math.min(took, 100);
      last = now;
      // Too slow (30 a second is fine: phones saving power stop there): draw fewer pixels. Still far too slow with the fewest: stop, and show the still pictures.
      slow = slow * 0.94 + took * 0.06;
      if (slow > (film!.fast ? 38 : 45)) {
        if (quality > (film!.fast ? 0.55 : 0.4)) {
          quality *= 0.82;
          slow = 16;
          size();
        }
      }
      // Two seconds without a break, so that a short stall doesn't end the film.
      struggling = slow > 65 && quality <= 0.55 ? struggling + took : 0;
      if (struggling > 2000) {
        giveUp();
        return;
      }
      const k = 1 - Math.exp(-gap / 130);
      const goal = scrolled();
      speak(goal);
      at += (goal - at) * k;
      pointer.x += (pointer.tx - pointer.x) * k * 0.6;
      pointer.y += (pointer.ty - pointer.y) * k * 0.6;
      const moving = Math.abs(goal - at) > 0.0006 || Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.004;
      if (film!.fast) seconds += gap / 1000;
      if (film!.fast || moving || shown < 0) film!.render(at, seconds, pointer);
      shown = at;
      layer!.toggleAttribute("data-started", at > 0.55);
      pixels.forEach((mark, i) => mark.toggleAttribute("data-on", Math.round(at) === i + 1));
      frame = visible() && (film!.fast || moving) ? requestAnimationFrame(tick) : 0;
    }
    function wake() {
      if (!film || frame || !visible()) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function putAway() {
      cancelAnimationFrame(frame);
      frame = 0;
      film?.dispose();
      canvas?.remove();
      film = canvas = null;
      root!.removeAttribute("data-live");
      words.forEach((copy) => copy.removeAttribute("style"));
    }
    function giveUp() {
      gaveUp = true;
      putAway();
    }

    async function build() {
      if (gaveUp) return;
      const run = (building += 1);
      const { createFilm } = await import("@/components/film/scene");
      if (stopped || run !== building) return;
      const style = getComputedStyle(root!);
      const token = (name: string) => style.getPropertyValue(name).trim();
      const next = document.createElement("canvas");
      next.className = "film-canvas absolute inset-0 block size-full";
      const made = await createFilm(
        next,
        { ink: token("--color-ink"), paper: token("--color-paper"), ember: token("--color-ember"), muted: token("--muted"), dark: document.documentElement.dataset.theme === "dark" },
        getComputedStyle(document.body).fontFamily,
        withBasePath,
      ).catch(() => null);
      if (stopped || run !== building || !made) {
        made?.dispose();
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      film?.dispose();
      canvas?.remove();
      [film, canvas] = [made, next];
      if (!made.fast) quality = 0.6 / Math.min(window.devicePixelRatio || 1, 2);
      at = scrolled();
      slow = 16;
      struggling = 0;
      layer!.append(next);
      size();
      root!.setAttribute("data-live", "");
      wake();
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
      wake();
    };
    const resize = new ResizeObserver(() => {
      if (!film) return;
      size();
      wake();
    });
    // The theme changes the materials and the drawn cards: build the scene again.
    const theme = new MutationObserver(() => {
      if (building) void build();
    });

    let idle = 0;
    const signs = ["scroll", "pointermove", "pointerdown", "keydown"] as const;
    const onSign = () => {
      signs.forEach((name) => window.removeEventListener(name, onSign));
      void build();
    };
    const start = () => {
      if (stopped) return;
      // Fetched now, so that it is ready whenever it starts.
      void import("@/components/film/scene");
      if (hasGraphicsChip() || window.scrollY > 40) void build();
      else signs.forEach((name) => window.addEventListener(name, onSign, { passive: true }));
      resize.observe(layer);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", wake);
    };
    const idleApi = typeof window.requestIdleCallback === "function";
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    void Promise.all([loaded, document.fonts.ready]).then(() => {
      if (!stopped) idle = idleApi ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 300);
    });

    return () => {
      stopped = true;
      signs.forEach((name) => window.removeEventListener(name, onSign));
      if (idleApi) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
      putAway();
    };
  }, []);

  return (
    <div ref={rootRef} data-film className="relative">
      {/* Outside the sticky layer: until the scene is ready it scrolls away with the hero. */}
      <div aria-hidden="true" className="film-stage pointer-events-none absolute inset-x-0 top-0 -z-1 overflow-hidden">
        <div data-film-poster className="film-poster" />
      </div>
      <div ref={layerRef} aria-hidden="true" data-film-layer className="film-layer pointer-events-none sticky top-0 -z-1 w-full overflow-hidden">
        <div className="film-marks absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex">
          {marks.map((n) => (
            <span key={n} data-mark className="film-mark block h-2 w-2 bg-line" />
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
