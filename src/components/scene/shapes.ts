/** One cube of a 3D shape, in cube units around the shape's centre. */
export type Voxel = { x: number; y: number; z: number; accent: boolean };

export type ShapeName = "gear" | "browser" | "blocks" | "chat" | "question" | "growth" | "network" | "funnel" | "spark";

/**
 * Builds a shape from slices, front to back. In a slice "#" is a cube in the
 * section's quiet colour and "*" an ember one; every slice has the same size.
 */
function build(slices: string[][]): Voxel[] {
  const rows = slices[0].length;
  const cols = slices[0][0].length;
  return slices.flatMap((slice, s) =>
    slice.flatMap((row, r) =>
      [...row].flatMap((ch, c) =>
        ch === "."
          ? []
          : [{ x: c - (cols - 1) / 2, y: r - (rows - 1) / 2, z: (slices.length - 1) / 2 - s, accent: ch === "*" }],
      ),
    ),
  );
}

/** Keeps the cubes of a box for which `keep` says "#" or "*". */
function carve(cols: number, rows: number, depth: number, keep: (x: number, y: number, z: number) => string | null): Voxel[] {
  const slices = Array.from({ length: depth }, (_, s) =>
    Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => keep(c - (cols - 1) / 2, r - (rows - 1) / 2, (depth - 1) / 2 - s) ?? ".").join(""),
    ),
  );
  return build(slices);
}

const BUBBLE = [".#######.", "#########", "#########", "#########", ".#######.", "..##.....", "..#......"];
const DOTS = [".........", ".........", "..*.*.*..", ".........", ".........", ".........", "........."];
const QUESTION = [".####.", "##..##", "....##", "...##.", "..##..", "..##..", "......", "..**.."];

export const SHAPES: Record<ShapeName, Voxel[]> = {
  // How We Work: a thick gear, eight teeth and an ember ring around the hole.
  gear: carve(13, 13, 3, (x, y) => {
    const radius = Math.hypot(x, y);
    const [a, b] = [Math.abs(x), Math.abs(y)];
    if (radius < 1.5) return null;
    if (radius < 2.6) return "*";
    if (radius < 4.7) return "#";
    const straight = Math.min(a, b) <= 1 && Math.max(a, b) <= 6;
    const slanted = Math.abs(a - b) <= 1 && radius < 6.1;
    return straight || slanted ? "#" : null;
  }),
  // Work: a browser window, its frame and content raised off the page.
  browser: build([
    ["###########", "#*.#.#....#", "###########", "#.........#", "#.****....#", "#.........#", "#.######..#", "#.........#", "###########"],
    Array.from({ length: 9 }, () => "###########"),
  ]),
  // Services: four solid blocks, one in ember.
  blocks: carve(7, 7, 3, (x, y) => (x === 0 || y === 0 ? null : x > 0 && y > 0 ? "*" : "#")),
  // The chatbot: a speech bubble with three dots standing out of it.
  chat: build([DOTS, BUBBLE, BUBBLE]),
  // FAQ: a question mark.
  question: build([QUESTION, QUESTION]),
  // The call to action: three towers, each taller than the last.
  growth: carve(8, 8, 2, (x, y) => {
    const tower = Math.floor((x + 3.5) / 3);
    if ((x + 3.5) % 3 === 2) return null;
    return y >= [2.5, -0.5, -3.5][tower] ? (tower === 2 ? "*" : "#") : null;
  }),
  // Advanced chatbots: a core connected to eight systems, one at each corner.
  network: carve(9, 9, 9, (x, y, z) => {
    const [a, b, c] = [Math.abs(x), Math.abs(y), Math.abs(z)];
    if (a >= 3 && b >= 3 && c >= 3) return "#";
    if (a <= 1 && b <= 1 && c <= 1) return "*";
    return a === 2 && b === 2 && c === 2 ? "#" : null;
  }),
  // Lead collection: a round funnel.
  funnel: carve(9, 8, 9, (x, y, z) => {
    const radius = Math.hypot(x, z);
    const outer = y < 0.5 ? 4.4 - (y + 3.5) * 0.9 : 0.9;
    if (y === 3.5) return radius < 0.5 ? "*" : null;
    return radius <= outer && radius > outer - 1.25 ? "#" : null;
  }),
  // Every page header: a 3D spark.
  spark: carve(9, 9, 9, (x, y, z) => {
    const [a, b, c] = [Math.abs(x), Math.abs(y), Math.abs(z)];
    if (a + b + c <= 1) return "*";
    if (a + b + c <= 2) return "#";
    const onAxis = [a, b, c].filter((v) => v === 0).length === 2;
    return onAxis ? (a + b + c === 4 ? "*" : "#") : null;
  }),
};

/** The widest side of a shape, in cubes. */
export function span(shape: Voxel[]) {
  const side = (axis: "x" | "y" | "z") => 2 * Math.max(...shape.map((v) => Math.abs(v[axis]))) + 1;
  return Math.max(side("x"), side("y"), side("z") * 0.9);
}
