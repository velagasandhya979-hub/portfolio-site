import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { hasGraphicsChip } from "@/components/film/graphics";
import { card, emptyPage, face, longPage, laptop, phone, picture, SCREEN, type Look } from "@/components/film/models";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow in, slow out: nothing in the film starts or stops abruptly. */
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
/** 0 before `from`, 1 after `to`, eased between. */
const during = (p: number, from: number, to: number) => ease(clamp01((p - from) / (to - from)));
/** A little past the end and back, for things that pop out. */
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);

type Key = [at: number, ...values: number[]];
/** Values that move from key to key. Two equal keys make a hold. */
function track(keys: Key[]) {
  return (p: number) => {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i += 1;
    const [a, b] = [keys[i], keys[i + 1]];
    const t = ease(clamp01((p - a[0]) / (b[0] - a[0])));
    return a.slice(1).map((v, k) => mix(v, b[k + 1], t));
  };
}

/*
 * The film's timeline. Whole numbers are the chapters: 0 the hero, 1 websites,
 * 2 layers, 3 phones, 4 the chatbot, 5 automation, 6 everything together.
 * Each chapter holds for a moment (n − 0.2 to n + 0.2) so its text can be read.
 */
// distance, angle around, angle above, height looked at
const CAMERA = track([
  [0, 11.1, 0.0, 0.26, 0.55],
  [0.8, 7.9, 0.14, 0.13, 0.98],
  [1.15, 7.6, 0.03, 0.1, 1.0],
  [1.8, 8.9, -0.74, 0.17, 1.12],
  [2.2, 9.1, -0.9, 0.2, 1.12],
  [2.85, 7.6, 0.1, 0.05, 1.05],
  [3.2, 7.3, 0.2, 0.05, 1.05],
  [3.8, 8.3, -0.12, 0.04, 1.05],
  [4.25, 8.1, -0.02, 0.04, 1.05],
  [4.85, 8.0, 0.18, 0.1, 0.98],
  [5.2, 7.9, 0.02, 0.1, 0.98],
  [5.9, 11.6, -0.16, 0.14, 1.0],
  [6.3, 11.1, 0.04, 0.12, 1.0],
]);
// How far everything on stage reaches to the sides, so that it always fits.
const REACH = track([
  [0, 2.15],
  [1, 1.85],
  [1.6, 2.2],
  [2, 2.5],
  [3, 1.75],
  [4, 1.98],
  [5, 1.95],
  [6, 2.6],
]);
// x, y, z, turn, lean, lid opening
const LAPTOP = track([
  [0, 0.25, -0.2, 0, 3.62, 0.08, 1.2],
  [0.3, 0.15, 0.0, 0, 3.3, 0.05, 1.35],
  [0.8, 0, 0, 0, 0.0, 0, 1.86],
  [1.2, 0, 0, 0, 0.0, 0, 1.86],
  [2.3, 0, 0, 0, 0.0, 0, 1.86],
  [2.85, -0.75, -0.2, -2.6, 0.45, 0, 1.86],
  [3.25, -0.8, -0.25, -2.8, 0.5, 0, 1.86],
  [3.6, -0.3, 0.9, 0.2, 1.3, 0, 0.7],
  [5.3, -0.2, 0.3, -1.0, -0.7, 0, 0.9],
  [5.9, -0.1, 0, -0.5, 0.2, 0, 1.86],
  [6.3, -0.1, 0, -0.5, 0.2, 0, 1.86],
]);
// x, y, z, turn, lean, size
const PHONE = track([
  [2.36, 0, 1.0, -0.9, 0, 0, 0],
  [2.9, 0.62, 1.05, 1.0, -0.46, 0.04, 1.2],
  [3.2, 0.62, 1.05, 1.0, 0.3, 0.02, 1.2],
  [3.8, -1.22, 1.05, 0.6, 0.5, 0.02, 1.26],
  [4.3, -1.22, 1.05, 0.6, 0.34, 0.02, 1.26],
  [4.85, -1.42, 1.5, -0.2, 0.55, 0, 0.74],
  [5.3, -1.42, 1.5, -0.2, 0.45, 0, 0.74],
  [5.9, 1.62, 0.74, 0.9, -0.42, 0, 0.84],
  [6.3, 1.62, 0.74, 0.9, -0.3, 0, 0.84],
]);

// The page's parts: crop, how far each lifts off, and how it drifts outwards.
const LAYERS: { from: "home" | "collections"; crop: [number, number, number, number]; r: number; lift: number; dx: number; dy: number; size?: number; hidden?: boolean }[] = [
  { from: "home", crop: [0, 0, 1000, 78], r: 0.01, lift: 0.8, dx: 0, dy: 0.36 },
  { from: "home", crop: [90, 190, 910, 467], r: 0.012, lift: 1.45, dx: 0, dy: 0.12 },
  { from: "home", crop: [300, 484, 700, 614], r: 0.02, lift: 2.1, dx: -0.05, dy: -0.02 },
  { from: "collections", crop: [60, 206, 522, 624], r: 0.06, lift: 2.3, dx: 0.98, dy: 0.5, size: 0.8, hidden: true },
  { from: "collections", crop: [538, 206, 940, 413], r: 0.06, lift: 2.75, dx: 0.72, dy: -0.62, size: 0.86, hidden: true },
];

export type Film = {
  /** Draws the film at a point of its timeline. */
  render: (at: number, seconds: number, pointer: { x: number; y: number }) => void;
  /** `free` is the room for the picture on narrow screens, as [top, bottom] in pixels: under the hero's text, and above a chapter's. */
  resize: (width: number, height: number, dpr: number, free: { hero: [number, number]; words: [number, number] }) => void;
  dispose: () => void;
  /** False without a graphics chip: then it only draws when something changed. */
  fast: boolean;
};

export async function createFilm(canvas: HTMLCanvasElement, look: Look, font: string, url: (path: string) => string): Promise<Film | null> {
  const breath = () => new Promise((resolve) => setTimeout(resolve, 0));
  // Without a graphics chip the processor draws every pixel, so leave out what costs most.
  const fast = hasGraphicsChip();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: fast, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  // Reading back shader logs makes the page wait for the graphics driver.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = look.dark ? 1.05 : 1.12;
  renderer.shadowMap.enabled = fast;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const loader = new THREE.TextureLoader();
  const load = async (path: string) => {
    const map = await loader.loadAsync(url(path));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  };
  const [home, collections, phoneShop, phoneEstates] = await Promise.all([
    load("/work/sandya-silks/home.webp"),
    load("/work/sandya-silks/collections.webp"),
    load("/work/sandya-silks/mobile-home.webp"),
    load("/work/chandra-estates/mobile-home.webp"),
  ]);
  await breath();

  const scene = new THREE.Scene();
  const room = new THREE.PMREMGenerator(renderer);
  scene.environment = room.fromScene(new RoomEnvironment(), 0.03, 0.1, 100, { size: fast ? 256 : 64 }).texture;
  scene.environmentIntensity = look.dark ? 0.6 : 0.95;
  room.dispose();
  await breath();

  const sun = new THREE.DirectionalLight(0xffffff, look.dark ? 1.6 : 1.9);
  sun.position.set(-3.2, 6.5, 4.5);
  sun.castShadow = fast;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  scene.add(sun);
  // The brand colour as a rim light from behind.
  const rim = new THREE.PointLight(look.ember, look.dark ? 42 : 24, 14, 1.8);
  rim.position.set(3.4, 2.4, -3.2);
  scene.add(rim);

  const world = new THREE.Group();
  scene.add(world);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: 0.3, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.055;
  floor.receiveShadow = true;
  world.add(floor);

  // Laptop, its page and the page's layers.
  const mac = laptop(look);
  world.add(mac.group);
  await breath();
  const both = longPage(home.image as HTMLImageElement, collections.image as HTMLImageElement);
  const page = new THREE.Mesh(face(SCREEN.w, SCREEN.h, 0.03), picture(both.map));
  const empty = new THREE.Mesh(face(SCREEN.w, SCREEN.h, 0.03), picture(emptyPage(home.image as HTMLImageElement)));
  empty.position.z = 0.0015;
  mac.screen.add(page, empty);
  const unit = SCREEN.w / 1000;
  const layers = LAYERS.map((l) => {
    const [w, h] = [(l.crop[2] - l.crop[0]) * unit, (l.crop[3] - l.crop[1]) * unit];
    const mesh = new THREE.Mesh(face(w, h, l.r, l.crop), picture(l.from === "home" ? home : collections));
    const edge = new THREE.Mesh(face(w, h, l.r), new THREE.MeshStandardMaterial({ color: look.dark ? 0x2a3038 : 0xffffff, side: THREE.BackSide, transparent: true }));
    mesh.add(edge);
    mesh.castShadow = true;
    mac.screen.add(mesh);
    return { ...l, mesh, x: ((l.crop[0] + l.crop[2]) / 2 - 500) * unit, y: (312.5 - (l.crop[1] + l.crop[3]) / 2) * unit };
  });
  const glow = new THREE.PointLight(0xfff1d6, 0, 5, 1.6);
  glow.position.set(0, 1.1, 0.4);
  mac.group.add(glow);
  await breath();

  const handset = phone([phoneShop, phoneEstates]);
  world.add(handset.group);

  await breath();
  // The assistant: a real question and answer from the Chandra Estates demo.
  const write = (lines: string[], colour: string, size = 15, weight = 600) => (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.fillStyle = colour;
    c.font = `${weight} ${size}px ${font}`;
    c.textBaseline = "middle";
    lines.forEach((line, i) => c.fillText(line, 16, h / 2 + (i - (lines.length - 1) / 2) * size * 1.38, w - 32));
  };
  const answerColour = look.dark ? "#2b323b" : "#f0f2f5";
  const answerText = look.dark ? look.paper : look.ink;
  const bubbles = [
    { mesh: card(2.05, 0.62, 0.2, look.ember, write(["What kinds of properties", "can I look at?"], look.ink)), x: 0.58, y: 1.8, z: 0.35, turn: -0.2, at: 3.62 },
    { mesh: card(2.36, 0.86, 0.2, answerColour, write(["Houses, apartments, land, plots", "and farmhouses. Are you", "looking to buy or rent?"], answerText)), x: 0.66, y: 0.98, z: 0.6, turn: -0.14, at: 3.78 },
    { mesh: card(1.16, 0.44, 0.2, look.ember, write(["To buy"], look.ink)), x: 1.22, y: 0.26, z: 0.5, turn: -0.22, at: 3.92 },
  ];
  bubbles.forEach((b) => world.add(b.mesh));

  await breath();
  // Automation: one enquiry travelling along a line of steps.
  const step = (title: string, text: string, icon: (c: CanvasRenderingContext2D) => void) =>
    card(1.62, 0.66, 0.12, answerColour, (c, w, h) => {
      c.fillStyle = look.ember;
      c.beginPath();
      c.roundRect(12, h / 2 - 19, 38, 38, 8);
      c.fill();
      c.strokeStyle = look.ink;
      c.lineWidth = 3;
      c.lineCap = c.lineJoin = "round";
      c.save();
      c.translate(31, h / 2);
      c.beginPath();
      icon(c);
      c.stroke();
      c.restore();
      c.textBaseline = "alphabetic";
      c.fillStyle = answerText;
      c.font = `700 14px ${font}`;
      c.fillText(title, 60, h / 2 - 2, w - 68);
      c.fillStyle = look.muted;
      c.font = `500 11px ${font}`;
      c.fillText(text, 60, h / 2 + 14, w - 68);
    });
  const steps = [
    { mesh: step("New enquiry", "From your website", (c) => { c.rect(-9, -6.5, 18, 13); c.moveTo(-9, -5.5); c.lineTo(0, 1.5); c.lineTo(9, -5.5); }), x: 0.02, y: 1.72, z: 0.2, turn: 0.2 },
    { mesh: step("Details saved", "In one place", (c) => { c.moveTo(-8, 0.5); c.lineTo(-2.5, 6); c.lineTo(8, -5.5); }), x: 0.98, y: 0.98, z: -0.1, turn: -0.08 },
    { mesh: step("You’re notified", "On your phone", (c) => { c.arc(0, -1, 6.5, Math.PI, 0); c.lineTo(8, 5); c.lineTo(-8, 5); c.closePath(); c.moveTo(-2, 8.5); c.lineTo(2, 8.5); }), x: 0.05, y: 0.22, z: 0.35, turn: 0.16 },
  ];
  steps.forEach((s) => world.add(s.mesh));
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.42, 1.6, -0.3),
    new THREE.Vector3(-0.8, 2.0, -0.1),
    new THREE.Vector3(0.1, 1.72, 0.05),
    new THREE.Vector3(1.3, 1.6, -0.15),
    new THREE.Vector3(1.5, 1.05, -0.25),
    new THREE.Vector3(0.9, 0.5, -0.15),
    new THREE.Vector3(0.0, 0.22, 0.2),
    new THREE.Vector3(-1.1, 0.35, 0.0),
    new THREE.Vector3(-1.42, 1.1, -0.3),
  ]);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(route, 180, 0.017, 8), new THREE.MeshBasicMaterial({ color: look.ember, toneMapped: false }));
  const wireLength = wire.geometry.index!.count;
  world.add(wire);
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshBasicMaterial({ color: look.ember, toneMapped: false }));
  world.add(pulse);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const aim = new THREE.Vector3();
  let narrow = false;
  let free = { hero: [0, 1], words: [0, 1] };
  let [w, h] = [1, 1];

  const resize: Film["resize"] = (width, height, dpr, room) => {
    [w, h] = [width, height];
    free = room;
    narrow = width / height < 0.95;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };

  const show = (o: THREE.Object3D, size: number) => {
    o.visible = size > 0.002;
    o.scale.setScalar(Math.max(size, 0.0001));
  };

  function render(p: number, seconds: number, pointer: { x: number; y: number }) {
    const float = (offset: number, by = 0.03) => Math.sin(seconds * 0.9 + offset) * by;

    const [distance, around, above, height] = CAMERA(p);
    // The stage is the free space beside the text (the whole width on narrow
    // screens). The camera steps back until everything fits in it.
    const textEnds = narrow ? 0 : Math.max(48, (w - 1248) / 2 + 48) + 450;
    const stage = narrow ? 0.94 : (w - 40 - textEnds) / w;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const opening = during(p, 0.15, 0.5);
    const top = mix(free.hero[0], free.words[0], opening);
    const bottom = mix(free.hero[1], free.words[1], opening);
    const tall = narrow ? mix(1.0, 1.3, opening) / (half * Math.max(0.12, (bottom - top) / h)) : 0;
    const far = Math.max(distance, REACH(p)[0] / (half * camera.aspect * stage), tall);
    const yaw = around + pointer.x * 0.09;
    const pitch = above + pointer.y * 0.05;
    aim.set(0, height, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * far, height + Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far);
    camera.lookAt(aim);
    // Objects sit beside the text on wide screens and above it on narrow ones.
    const beside = -((textEnds + w - 40) / 2 / w - 0.5);
    const aside = narrow ? 0 : mix(Math.min(beside, -0.265), beside, during(p, 0.25, 0.8));
    const lift = narrow ? 0.5 - (top + bottom) / 2 / h : mix(-0.25, 0.0, during(p, 0.25, 0.8));
    camera.setViewOffset(w, h, aside * w, lift * h, w, h);

    const [lx, ly, lz, turn, lean, open] = LAPTOP(p);
    mac.group.position.set(lx, ly + (p < 0.8 ? float(0, 0.035) * (1 - p) : 0), lz);
    mac.group.rotation.set(lean, turn, 0);
    mac.hinge.rotation.x = Math.PI / 2 - open;
    // It folds itself into the phone, and comes back for the last shot.
    show(mac.group, 1 - during(p, 3.24, 3.52) + during(p, 5.32, 5.78));
    const lit = during(p, 0.35, 0.75);
    glow.intensity = lit * (look.dark ? 5 : 2.2);
    (page.material as THREE.MeshBasicMaterial).color.setScalar(mix(0.12, 1, lit));

    // The visitor's scroll scrolls the page on the laptop too.
    both.scrollTo(1 - during(p, 0.55, 1.0) + during(p, 5.95, 6.3) * 0.9);

    // The page comes apart, then closes up again.
    const apart = during(p, 1.3, 1.9) * (1 - during(p, 2.3, 2.72));
    empty.visible = apart > 0.001;
    layers.forEach((l, i) => {
      const own = clamp01(apart * 1.35 - i * 0.07);
      const t = ease(clamp01(own));
      l.mesh.visible = l.hidden ? t > 0.01 : apart > 0.001;
      l.mesh.position.set(l.x * (l.hidden ? 0.4 * t : 1) + l.dx * t, (l.hidden ? 0 : l.y) + l.dy * t, 0.004 + i * 0.001 + l.lift * t + float(i * 1.7, 0.02) * t);
      l.mesh.rotation.set(0, float(i, 0.02) * t, 0);
      l.mesh.scale.setScalar(l.hidden ? (l.size ?? 1) * mix(0.3, 1, t) : 1);
    });

    const [px, py, pz, pTurn, pLean, pSize] = PHONE(p);
    show(handset.group, p < 2.36 ? 0 : pSize);
    handset.group.position.set(px, py + float(2), pz);
    handset.group.rotation.set(pLean, pTurn + float(1, 0.03), 0);
    const estates = during(p, 3.35, 3.6) * (1 - during(p, 5.5, 5.7));
    (handset.screens[1].material as THREE.MeshBasicMaterial).opacity = estates;
    handset.screens[1].visible = estates > 0.01;

    const chatting = 1 - during(p, 4.35, 4.7);
    const finale = during(p, 5.55, 5.95);
    bubbles.forEach((b, i) => {
      const out = pop(clamp01((p - b.at) / 0.22)) * chatting;
      const back = i < 2 ? pop(clamp01((p - 5.6 - i * 0.08) / 0.25)) : 0;
      show(b.mesh, p < 5 ? out : back * 0.66);
      if (p < 5) b.mesh.position.set(mix(-0.9, b.x, out), b.y + float(i * 2 + 3, 0.028), mix(0.9, b.z, out));
      else b.mesh.position.set([1.35, 1.6][i], [2.62, 2.08][i] + float(i * 2 + 3, 0.028), [0.0, 0.35][i]);
      b.mesh.rotation.set(0, b.turn + float(i + 5, 0.03), 0);
    });

    const filing = during(p, 4.5, 4.95) * (1 - during(p, 5.35, 5.65));
    steps.forEach((s, i) => {
      const inn = pop(clamp01((p - 4.55 - i * 0.12) / 0.24)) * (1 - during(p, 5.35, 5.6));
      const end = pop(clamp01((p - 5.65 - i * 0.07) / 0.25));
      show(s.mesh, p < 5.6 ? inn : end * 0.7);
      if (p < 5.6) s.mesh.position.set(s.x, s.y + float(i * 2.1 + 1, 0.03), s.z);
      else s.mesh.position.set([-1.75, -1.95, -1.7][i], [2.35, 1.72, 1.09][i] + float(i * 2.1 + 1, 0.025), [0.1, 0.35, 0.55][i]);
      s.mesh.rotation.set(0, (p < 5.6 ? s.turn : 0.34) + float(i, 0.03), 0);
    });
    wire.visible = filing > 0.01;
    wire.geometry.setDrawRange(0, Math.floor((wireLength / 3) * filing) * 3);
    // On its own the enquiry keeps going round; without a graphics chip the scroll carries it.
    const along = (seconds * 0.16 + p * 0.9) % 1;
    pulse.visible = filing > 0.98;
    if (pulse.visible) pulse.position.copy(route.getPointAt(along));

    (floor.material as THREE.ShadowMaterial).opacity = (look.dark ? 0.5 : 0.26) * (1 - during(p, 2.5, 3.0) + finale) * during(p, -0.4, 0.9);
    renderer.render(scene, camera);
  }

  // Prepares every material in the background, so the first frame doesn't stall.
  resize(window.innerWidth, window.innerHeight, 1, { hero: [0, window.innerHeight], words: [0, window.innerHeight] });
  await renderer.compileAsync(scene, camera).catch(() => undefined);

  return {
    render,
    resize,
    fast,
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as (THREE.Material & { map?: THREE.Texture | null })[]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
