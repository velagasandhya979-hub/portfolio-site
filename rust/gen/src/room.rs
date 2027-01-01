//! The light in the 3D film: an imaginary studio room, seen from its middle in
//! every direction and blurred more and more for rougher materials. It never
//! changes, so it is worked out here, once, when the site is built.
//!
//! The room's measurements are those of three.js's RoomEnvironment (MIT).

use std::f32::consts::PI;

type V = [f32; 3];

fn dot(a: V, b: V) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn unit(a: V) -> V {
    let l = dot(a, a).sqrt();
    a.map(|v| v / l)
}

/// A box: its middle, its turn around the upright axis, its size, and how brightly it glows (0: a white surface).
struct Block(V, f32, V, f32);

const DOWN: f32 = 3.5;
const LAMP: V = [0.418, 16.199, 0.3];
const ROOM: Block = Block([-0.757, 13.219, 0.717], 0.0, [31.713, 28.305, 28.591], 0.0);
const BLOCKS: [Block; 12] = [
    Block([-10.906, 2.009, 1.846], -0.195, [2.328, 7.905, 4.651], 0.0),
    Block([-5.607, -0.754, -0.758], 0.994, [1.970, 1.534, 3.955], 0.0),
    Block([6.167, 0.857, 7.803], 0.561, [3.927, 6.285, 3.687], 0.0),
    Block([-2.017, 0.018, 6.124], 0.333, [2.002, 4.566, 2.064], 0.0),
    Block([2.291, -0.756, -2.621], -0.286, [1.546, 1.552, 1.496], 0.0),
    Block([-2.193, -0.369, -5.547], 0.516, [3.875, 3.487, 2.986], 0.0),
    Block([-16.116, 14.37, 8.208], 0.0, [0.1, 2.428, 2.739], 50.0),
    Block([-16.109, 18.021, -8.207], 0.0, [0.1, 2.425, 2.751], 50.0),
    Block([14.904, 12.198, -1.832], 0.0, [0.15, 4.265, 6.331], 17.0),
    Block([-0.462, 8.89, 14.520], 0.0, [4.38, 5.441, 0.088], 43.0),
    Block([3.235, 11.486, -12.541], 0.0, [2.5, 2.0, 0.1], 20.0),
    Block([0.0, 20.0, 0.0], 0.0, [1.0, 0.1, 1.0], 100.0),
];

/// Where a look from the middle of the room meets a box (from outside, or from inside for the room itself).
fn meet(block: &Block, look: V, inside: bool) -> Option<(f32, V)> {
    let Block(middle, turn, size, _) = block;
    let (s, c) = turn.sin_cos();
    let into = |v: V| [c * v[0] - s * v[2], v[1], s * v[0] + c * v[2]];
    let (from, way) = (into([-middle[0], DOWN - middle[1], -middle[2]]), into(look));
    let (mut near, mut far, mut near_side, mut far_side) = (f32::MIN, f32::MAX, (0, 0.0), (0, 0.0));
    for k in 0..3 {
        let sign = if way[k] < 0.0 { -1.0 } else { 1.0 };
        let step = 1.0 / if way[k].abs() < 1e-9 { 1e-9 * sign } else { way[k] };
        let (a, b) = ((-sign * size[k] / 2.0 - from[k]) * step, (sign * size[k] / 2.0 - from[k]) * step);
        if a > near {
            (near, near_side) = (a, (k, -sign));
        }
        if b < far {
            (far, far_side) = (b, (k, -sign));
        }
    }
    if near > far || far <= 0.0 || (!inside && near <= 0.0) {
        return None;
    }
    let (distance, (k, sign)) = if inside { (far, far_side) } else { (near, near_side) };
    let mut normal = [0.0; 3];
    normal[k] = sign;
    // Back out of the box's own turn.
    Some((distance, [c * normal[0] + s * normal[2], normal[1], -s * normal[0] + c * normal[2]]))
}

/// How bright the room is in one direction.
fn look(way: V) -> f32 {
    let (mut at, mut normal) = meet(&ROOM, way, true).expect("the room is all around");
    let mut glow = 0.0;
    for block in &BLOCKS {
        if let Some((distance, side)) = meet(block, way, false).filter(|(d, _)| *d < at) {
            (at, normal, glow) = (distance, side, block.3);
        }
    }
    if glow > 0.0 {
        return glow;
    }
    // A white surface, lit by the lamp near the ceiling.
    let to: V = [LAMP[0] - way[0] * at, LAMP[1] - DOWN - way[1] * at, LAMP[2] - way[2] * at];
    let d = dot(to, to).sqrt();
    let fade = (1.0 - (d / 28.0).powi(4)).clamp(0.0, 1.0).powi(2) / (d * d).max(0.01);
    900.0 * fade * (dot(normal, to) / d).max(0.0) / PI
}

/// The direction of a point on a cube map's side (`s` and `t` from -1 to 1).
fn direction(side: usize, s: f32, t: f32) -> V {
    unit(match side {
        0 => [1.0, -t, -s],
        1 => [-1.0, -t, s],
        2 => [s, 1.0, t],
        3 => [s, -1.0, -t],
        4 => [s, -t, 1.0],
        _ => [-s, -t, -1.0],
    })
}

fn texels(size: usize) -> impl Iterator<Item = (usize, f32, f32)> {
    let at = move |i: usize| (i as f32 + 0.5) / size as f32 * 2.0 - 1.0;
    (0..6).flat_map(move |side| (0..size).flat_map(move |y| (0..size).map(move |x| (side, at(x), at(y)))))
}

/// The room as the numbers of two cube maps: reflections (32 to 2 wide, for
/// roughness 0.2 to 1), then the soft light on matt surfaces (8 wide).
fn blurred(brightness: impl Fn(V) -> f32) -> Vec<f32> {
    // The whole view: each piece's direction, its share of the view, and its brightness there.
    const PIECES: usize = 64;
    const FINE: usize = 4;
    let view: Vec<(V, f32)> = texels(PIECES)
        .map(|(side, s, t)| {
            let step = 2.0 / (PIECES * FINE) as f32;
            let fine = |i: usize| (i as f32 + 0.5) * step - 1.0 / PIECES as f32;
            let total: f32 = (0..FINE * FINE).map(|i| brightness(direction(side, s + fine(i % FINE), t + fine(i / FINE)))).sum();
            (direction(side, s, t), total / (FINE * FINE) as f32 / (1.0 + s * s + t * t).powf(1.5))
        })
        .collect();
    let share: Vec<f32> = texels(PIECES).map(|(_, s, t)| (1.0 + s * s + t * t).powf(-1.5)).collect();

    [(32, 0.2), (16, 0.4), (8, 0.6), (4, 0.8), (2, 1.0), (8, 1.0)]
        .into_iter()
        .flat_map(|(size, roughness): (usize, f32)| {
            // The GGX lobe, looking straight on; at roughness 1 it is the plain cosine of matt light.
            let a = roughness.powi(4);
            texels(size)
                .map(|(side, s, t)| {
                    let n = direction(side, s, t);
                    let (mut sum, mut total) = (0.0f64, 0.0f64);
                    for ((way, light), share) in view.iter().zip(&share) {
                        let c = dot(n, *way);
                        if c > 0.0 {
                            let d = 1.0 + a + (a - 1.0) * c;
                            let weight = c / (d * d);
                            sum += (light * weight) as f64;
                            total += (share * weight) as f64;
                        }
                    }
                    (sum / total) as f32
                })
                .collect::<Vec<_>>()
        })
        .collect()
}

/// A positive number as a 16-bit float.
fn half(v: f32) -> u16 {
    let v = v.clamp(6.2e-5, 65504.0);
    let e = v.log2().floor();
    (((e + 15.0) * 1024.0) + (v / e.exp2() - 1.0) * 1024.0).round() as u16
}

/// The file the film loads.
pub fn file() -> Vec<u8> {
    blurred(look).into_iter().flat_map(|v| half(v).to_le_bytes()).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_evenly_lit_room_stays_even() {
        assert!(blurred(|_| 3.0).iter().all(|v| (v - 3.0).abs() < 0.01));
    }

    #[test]
    fn light_from_above_lights_the_top() {
        let all = blurred(|way| if way[1] > 0.0 { 1.0 } else { 0.0 });
        let matt = &all[all.len() - 6 * 64..];
        let side = |k: usize| matt[k * 64 + 27];
        assert!(side(2) > 0.95 && side(3) < 0.05, "up {} down {}", side(2), side(3));
        assert!((side(0) - 0.5).abs() < 0.1, "sideways {}", side(0));
    }

    #[test]
    fn lamps_are_where_they_should_be() {
        assert_eq!(look([0.0, 1.0, 0.0]), 100.0);
        assert_eq!(look(unit([-0.462, 8.89 - DOWN, 14.52])), 43.0);
        assert!(look([0.0, -1.0, 0.0]) < 10.0);
    }

    #[test]
    fn halves() {
        for (v, bits) in [(1.0, 0x3c00), (0.5, 0x3800), (2.0, 0x4000), (1.5, 0x3e00), (100.0, 0x5640)] {
            assert_eq!(half(v), bits, "{v}");
        }
    }
}
