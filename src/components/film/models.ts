import * as THREE from "three";
import { MARK_HEIGHT, MARK_LETTER_PATH, MARK_PIXELS_PATH, MARK_WIDTH } from "@/components/logo";

/** Colours the film takes from the page's theme. */
export type Look = { ink: string; paper: string; ember: string; muted: string; dark: boolean };

/** A rectangle in a 1000 × 625 screenshot: left, top, right, bottom. */
type Crop = [number, number, number, number];

function outline(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A rounded slab standing in the xy plane, centred, with softly bevelled edges that catch the light. */
export function slab(w: number, h: number, r: number, depth: number, bevel = depth * 0.3) {
  const geometry = new THREE.ExtrudeGeometry(outline(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: Math.max(0.0001, depth - bevel * 2),
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  return geometry;
}

/** A flat rounded face showing a texture, or one crop of it. */
export function face(w: number, h: number, r: number, crop: Crop = [0, 0, 1000, 625]) {
  const geometry = new THREE.ShapeGeometry(outline(w, h, r), 14);
  const [p, uv] = [geometry.attributes.position, geometry.attributes.uv];
  for (let i = 0; i < p.count; i += 1) {
    const [u, v] = [p.getX(i) / w + 0.5, p.getY(i) / h + 0.5];
    uv.setXY(i, (crop[0] + (crop[2] - crop[0]) * u) / 1000, 1 - (crop[3] - (crop[3] - crop[1]) * v) / 625);
  }
  return geometry;
}

export function picture(map: THREE.Texture) {
  return new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true });
}

/** Draws on a canvas and hands it over as a sharp texture. `w` and `h` are in drawing units; 100 units are 1 in the scene. */
export function drawing(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, scale = 3) {
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const c = canvas.getContext("2d")!;
  c.scale(scale, scale);
  paint(c);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const LID = { w: 3.3, h: 2.16, r: 0.12 };
export const SCREEN = { w: 3.12, h: 1.95 };

/** The laptop. `hinge` turns the lid; `screen` is where the page and its layers live. */
export function laptop(look: Look) {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: look.dark ? 0x4d555f : 0xaeb5be, metalness: 0.95, roughness: 0.3 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0d10, metalness: 0.4, roughness: 0.32 });
  const key = new THREE.MeshStandardMaterial({ color: 0x15181c, metalness: 0.1, roughness: 0.62 });

  const base = new THREE.Mesh(slab(LID.w, 2.26, LID.r, 0.1, 0.03), metal);
  base.rotation.x = -Math.PI / 2;
  group.add(base);
  const well = new THREE.Mesh(face(2.86, 1.02, 0.05), black);
  well.rotation.x = -Math.PI / 2;
  well.position.set(0, 0.0508, -0.36);
  group.add(well);

  const rows = [14, 14, 13, 12, 9];
  const keys = new THREE.InstancedMesh(slab(1, 1, 0.12, 0.2, 0.06), key, rows.reduce((a, b) => a + b));
  const at = new THREE.Matrix4();
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  let k = 0;
  rows.forEach((n, row) => {
    const pitch = 2.78 / n;
    for (let i = 0; i < n; i += 1) {
      // The last row has a wide space bar in the middle.
      const space = row === 4 ? (i === 4 ? 3.4 : (n - 3.4) / (n - 1)) : 1;
      const left = row === 4 ? (i <= 4 ? i * ((n - 3.4) / (n - 1)) : (i - 1) * ((n - 3.4) / (n - 1)) + 3.4) : i;
      at.compose(new THREE.Vector3(-1.39 + (left + space / 2) * pitch, 0.058, -0.77 + row * 0.2), flat, new THREE.Vector3(pitch * space - 0.028, 0.168, 0.12));
      keys.setMatrixAt(k, at);
      k += 1;
    }
  });
  group.add(keys);
  const pad = new THREE.Mesh(face(1.16, 0.72, 0.05), new THREE.MeshStandardMaterial({ color: look.dark ? 0x4c545e : 0xb5bcc5, metalness: 0.85, roughness: 0.42 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.0508, 0.62);
  group.add(pad);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.06, -1.1);
  group.add(hinge);
  const lid = new THREE.Group();
  lid.position.y = LID.h / 2;
  hinge.add(lid);
  lid.add(new THREE.Mesh(slab(LID.w, LID.h, LID.r, 0.055, 0.018), metal));
  const glass = new THREE.Mesh(face(LID.w - 0.05, LID.h - 0.05, LID.r - 0.02), black);
  glass.position.z = 0.0282;
  lid.add(glass);
  const screen = new THREE.Group();
  screen.position.z = 0.031;
  lid.add(screen);

  // The studio's mark on the back of the lid.
  const markW = 0.86;
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(markW, (markW * MARK_HEIGHT) / MARK_WIDTH),
    new THREE.MeshBasicMaterial({
      transparent: true,
      toneMapped: false,
      map: drawing(MARK_WIDTH, MARK_HEIGHT, (c) => {
        c.fillStyle = look.dark ? look.paper : look.ink;
        c.fill(new Path2D(MARK_LETTER_PATH));
        c.fillStyle = look.ember;
        c.fill(new Path2D(MARK_PIXELS_PATH));
      }, 5),
    }),
  );
  mark.position.z = -0.0285;
  mark.rotation.y = Math.PI;
  lid.add(mark);

  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
  return { group, hinge, screen };
}

export const PHONE = { w: 0.92, h: 1.76, r: 0.13 };

export function phone(maps: THREE.Texture[]) {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(slab(PHONE.w, PHONE.h, PHONE.r, 0.085, 0.022), new THREE.MeshStandardMaterial({ color: 0x23272d, metalness: 0.95, roughness: 0.24 })));
  const black = new THREE.Mesh(face(PHONE.w - 0.03, PHONE.h - 0.03, PHONE.r - 0.012), new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.2, metalness: 0.5 }));
  black.position.z = 0.0432;
  group.add(black);
  const screens = maps.map((map, i) => {
    const mesh = new THREE.Mesh(face(PHONE.w - 0.09, PHONE.h - 0.09, PHONE.r - 0.04, [0, 0, 1000, 625]), picture(map));
    mesh.position.z = 0.0452 + i * 0.0012;
    group.add(mesh);
    return mesh;
  });
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return { group, screens };
}

/** A thick card with something drawn on its front. */
export function card(w: number, h: number, r: number, colour: string, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(slab(w, h, r, 0.09, 0.03), new THREE.MeshStandardMaterial({ color: new THREE.Color(colour).multiplyScalar(0.6), roughness: 0.6, metalness: 0, envMapIntensity: 0.55, toneMapped: false }));
  body.castShadow = true;
  group.add(body);
  const front = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: drawing(w * 100, h * 100, (c) => paint(c, w * 100, h * 100), 5) }),
  );
  front.position.z = 0.0465;
  group.add(front);
  return group;
}

/** The store's home page with its collections page under it, as one long page that can be scrolled. */
export function longPage(top: CanvasImageSource, below: CanvasImageSource) {
  const header = 78;
  const height = 625 + (625 - header);
  const map = drawing(1000, height, (c) => {
    c.drawImage(top, 0, 0, 1000, 625);
    c.drawImage(below, 0, header * 2, 2000, (625 - header) * 2, 0, 625, 1000, 625 - header);
  }, 1.9);
  map.repeat.y = 625 / height;
  return {
    map,
    /** 0 is the top of the page, 1 the end. */
    scrollTo: (at: number) => {
      map.offset.y = (1 - 625 / height) * (1 - Math.min(1, Math.max(0, at)));
    },
  };
}

/** The store's home page without its movable parts, so the layers can lift off it. */
export function emptyPage(image: CanvasImageSource) {
  return drawing(1000, 625, (c) => {
    c.drawImage(image, 0, 0, 1000, 625);
    const cream = c.getImageData(240, 200, 1, 1).data; // a plain spot under the header
    c.fillStyle = `rgb(${cream[0]} ${cream[1]} ${cream[2]})`;
    c.fillRect(0, 0, 1000, 625);
    c.fillStyle = "#a7b78f";
    c.beginPath();
    c.arc(930, 296, 168, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#a85a12";
    c.beginPath();
    c.arc(38, 587, 86, 0, Math.PI * 2);
    c.fill();
  }, 1.6);
}
