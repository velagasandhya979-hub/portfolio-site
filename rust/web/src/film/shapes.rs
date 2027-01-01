//! The film's shapes, as triangles.

use glam::{vec2, vec3, Mat3, Mat4, Vec2, Vec3};
use std::f32::consts::{PI, TAU};

/// Vertices are position, normal and texture coordinate: eight numbers each.
#[derive(Default)]
pub struct Shape {
    pub vertices: Vec<f32>,
    pub indices: Vec<u32>,
}

impl Shape {
    fn point(&mut self, at: Vec3, normal: Vec3, uv: Vec2) -> u32 {
        self.vertices.extend([at.x, at.y, at.z, normal.x, normal.y, normal.z, uv.x, uv.y]);
        self.vertices.len() as u32 / 8 - 1
    }

    /// Triangles from a middle point to the `n` points of the edge that follow it.
    fn fan(&mut self, first: u32, n: u32, reverse: bool) {
        for j in 0..n {
            let (a, b) = (first + j, first + (j + 1) % n);
            self.indices.extend(if reverse { [first - 1, b, a] } else { [first - 1, a, b] });
        }
    }

    /// Adds another shape, moved into place.
    fn add(&mut self, other: &Shape, place: Mat4) {
        let first = self.vertices.len() as u32 / 8;
        let turn = Mat3::from_mat4(place).inverse().transpose();
        for v in other.vertices.chunks_exact(8) {
            let at = place.transform_point3(vec3(v[0], v[1], v[2]));
            let normal = (turn * vec3(v[3], v[4], v[5])).normalize_or_zero();
            self.point(at, normal, vec2(v[6], v[7]));
        }
        self.indices.extend(other.indices.iter().map(|i| i + first));
    }
}

/// A rounded rectangle, counter-clockwise: each point and the way it faces.
fn outline(w: f32, h: f32, r: f32, steps: u32) -> Vec<(Vec2, Vec2)> {
    let (x, y) = (w / 2.0 - r, h / 2.0 - r);
    let corners = [(vec2(x, -y), -PI / 2.0), (vec2(x, y), 0.0), (vec2(-x, y), PI / 2.0), (vec2(-x, -y), PI)];
    let mut points = Vec::new();
    for (centre, from) in corners {
        for s in 0..=steps {
            let out = Vec2::from_angle(from + PI / 2.0 * s as f32 / steps as f32);
            points.push((centre + out * r, out));
        }
    }
    points
}

/// A slab standing in the xy plane, centred, with softly rounded edges that catch the light.
pub fn slab(w: f32, h: f32, r: f32, depth: f32, bevel: f32) -> Shape {
    slab_with(w, h, r, depth, bevel, 14, 4)
}

fn slab_with(w: f32, h: f32, r: f32, depth: f32, bevel: f32, steps: u32, rounds: u32) -> Shape {
    let edge = outline(w - bevel * 2.0, h - bevel * 2.0, (r - bevel).max(0.001), steps);
    let mut shape = Shape::default();
    // Rings from the front edge, out over the bevel, back along the side and in over the back bevel.
    let ring = |k: u32, side: f32| -> Vec<Vec3> {
        let (out, up) = (PI / 2.0 * k as f32 / rounds as f32).sin_cos();
        edge.iter().map(|(at, facing)| (*at + *facing * bevel * out).extend(side * (depth / 2.0 - bevel + bevel * up))).collect()
    };
    let rings: Vec<Vec<Vec3>> = (0..=rounds).map(|k| ring(k, 1.0)).chain((0..=rounds).rev().map(|k| ring(k, -1.0))).collect();
    for pair in rings.windows(2) {
        for j in 0..edge.len() {
            let next = (j + 1) % edge.len();
            // Flat facets: each catches the light as one piece.
            let corners = [pair[0][j], pair[1][j], pair[1][next], pair[0][next]];
            let normal = (corners[2] - corners[0]).cross(corners[3] - corners[1]).normalize_or_zero();
            let [a, b, c, d] = corners.map(|corner| shape.point(corner, normal, Vec2::ZERO));
            shape.indices.extend([a, b, c, a, c, d]);
        }
    }
    for side in [1.0, -1.0] {
        let normal = vec3(0.0, 0.0, side);
        let first = shape.point(normal * depth / 2.0, normal, Vec2::ZERO) + 1;
        for (at, _) in &edge {
            shape.point(at.extend(side * depth / 2.0), normal, Vec2::ZERO);
        }
        shape.fan(first, edge.len() as u32, side < 0.0);
    }
    shape
}

/// The whole of a picture, as a crop of a 1000 × 625 screenshot: left, top, right, bottom.
pub const WHOLE: [f32; 4] = [0.0, 0.0, 1000.0, 625.0];

/// A flat rounded face showing one crop of a picture.
pub fn face(w: f32, h: f32, r: f32, crop: [f32; 4]) -> Shape {
    let [left, top, right, bottom] = crop;
    let uv = |p: Vec2| {
        let (u, v) = (p.x / w + 0.5, p.y / h + 0.5);
        vec2((left + (right - left) * u) / 1000.0, 1.0 - (bottom - (bottom - top) * v) / 625.0)
    };
    let mut shape = Shape::default();
    let edge = outline(w, h, r, if r > 0.0 { 14 } else { 1 });
    let first = shape.point(Vec3::ZERO, Vec3::Z, uv(Vec2::ZERO)) + 1;
    for (at, _) in &edge {
        shape.point(at.extend(0.0), Vec3::Z, uv(*at));
    }
    shape.fan(first, edge.len() as u32, false);
    shape
}

/// The laptop's keys, all in one shape.
pub fn keyboard() -> Shape {
    let key = slab_with(1.0, 1.0, 0.12, 0.2, 0.06, 3, 2);
    let mut keys = Shape::default();
    for (row, n) in [14, 14, 13, 12, 9].into_iter().enumerate() {
        let pitch = 2.78 / n as f32;
        let small = (n as f32 - 3.4) / (n as f32 - 1.0);
        for i in 0..n {
            // The last row has a wide space bar in the middle.
            let (left, width) = match (row, i) {
                (4, 4) => (4.0 * small, 3.4),
                (4, _) if i < 4 => (i as f32 * small, small),
                (4, _) => ((i as f32 - 1.0) * small + 3.4, small),
                _ => (i as f32, 1.0),
            };
            let at = vec3(-1.39 + (left + width / 2.0) * pitch, 0.058, -0.77 + row as f32 * 0.2);
            let size = vec3(pitch * width - 0.028, 0.168, 0.12);
            keys.add(&key, Mat4::from_translation(at) * Mat4::from_rotation_x(-PI / 2.0) * Mat4::from_scale(size));
        }
    }
    keys
}

pub fn ball(r: f32) -> Shape {
    let (across, down) = (20u32, 14u32);
    let mut shape = Shape::default();
    for j in 0..=down {
        let (ring, y) = (PI * j as f32 / down as f32).sin_cos();
        for i in 0..=across {
            let (z, x) = (TAU * i as f32 / across as f32).sin_cos();
            let out = vec3(-x * ring, y, z * ring);
            shape.point(out * r, out, Vec2::ZERO);
        }
    }
    for j in 0..down {
        for i in 0..across {
            let a = j * (across + 1) + i;
            let b = a + across + 1;
            shape.indices.extend([a, b, b + 1, a, b + 1, a + 1]);
        }
    }
    shape
}

/// A smooth path through some points (a centripetal Catmull-Rom curve).
pub struct Route {
    points: Vec<Vec3>,
    /// The distance covered after each of 200 equal steps of the curve.
    lengths: Vec<f32>,
}

impl Route {
    pub fn new(points: Vec<Vec3>) -> Route {
        let mut route = Route { points, lengths: vec![0.0] };
        let mut last = route.curve(0.0);
        for i in 1..=200 {
            let at = route.curve(i as f32 / 200.0);
            route.lengths.push(route.lengths[i - 1] + at.distance(last));
            last = at;
        }
        route
    }

    fn curve(&self, t: f32) -> Vec3 {
        let p = &self.points;
        let l = p.len();
        let place = (l - 1) as f32 * t;
        let i = (place as usize).min(l - 2);
        let weight = place - i as f32;
        let (p1, p2) = (p[i], p[i + 1]);
        let p0 = if i > 0 { p[i - 1] } else { p1 * 2.0 - p2 };
        let p3 = if i + 2 < l { p[i + 2] } else { p2 * 2.0 - p1 };
        let gap = |a: Vec3, b: Vec3| a.distance_squared(b).powf(0.25).max(1e-4);
        let (d0, d1, d2) = (gap(p0, p1), gap(p1, p2), gap(p2, p3));
        let t1 = ((p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1) * d1;
        let t2 = ((p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2) * d1;
        let c2 = p1 * -3.0 + p2 * 3.0 - t1 * 2.0 - t2;
        let c3 = p1 * 2.0 - p2 * 2.0 + t1 + t2;
        p1 + (t1 + (c2 + c3 * weight) * weight) * weight
    }

    /// The point a share of the way along, at an even speed.
    pub fn at(&self, share: f32) -> Vec3 {
        let goal = share.clamp(0.0, 1.0) * self.lengths[200];
        let i = self.lengths.partition_point(|l| *l < goal).clamp(1, 200);
        let (a, b) = (self.lengths[i - 1], self.lengths[i]);
        self.curve((i as f32 - 1.0 + (goal - a) / (b - a).max(1e-6)) / 200.0)
    }

    /// A thin tube along the whole path.
    pub fn tube(&self, r: f32) -> Shape {
        let (long, round) = (180u32, 8u32);
        let mut shape = Shape::default();
        let along = |u: f32| (self.at((u + 1e-3).min(1.0)) - self.at((u - 1e-3).max(0.0))).normalize_or_zero();
        let mut side = along(0.0).any_orthonormal_vector();
        for i in 0..=long {
            let u = i as f32 / long as f32;
            let ahead = along(u);
            // Carry the last side along, so that the tube never twists.
            side = (side - ahead * side.dot(ahead)).normalize_or_zero();
            let up = ahead.cross(side);
            for j in 0..round {
                let (s, c) = (TAU * j as f32 / round as f32).sin_cos();
                let out = side * c + up * s;
                shape.point(self.at(u) + out * r, out, Vec2::ZERO);
            }
        }
        for i in 0..long {
            for j in 0..round {
                let next = (j + 1) % round;
                let (a, b) = (i * round + j, (i + 1) * round + j);
                let (c, d) = ((i + 1) * round + next, i * round + next);
                shape.indices.extend([a, d, c, a, c, b]);
            }
        }
        shape
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Every triangle must face the way its corners' normals do, or it would be invisible.
    fn faces_out(name: &str, shape: &Shape) {
        let at = |i: u32| {
            let v = &shape.vertices[i as usize * 8..];
            (vec3(v[0], v[1], v[2]), vec3(v[3], v[4], v[5]))
        };
        for t in shape.indices.chunks_exact(3) {
            let [(a, na), (b, nb), (c, nc)] = [at(t[0]), at(t[1]), at(t[2])];
            let facing = (b - a).cross(c - a);
            assert!(facing.length() < 1e-7 || facing.dot(na + nb + nc) > 0.0, "{name}: a triangle faces inwards");
        }
    }

    #[test]
    fn shapes_face_outwards() {
        faces_out("slab", &slab(3.3, 2.16, 0.12, 0.055, 0.018));
        faces_out("face", &face(2.0, 1.0, 0.1, WHOLE));
        faces_out("plane", &face(2.0, 1.0, 0.0, WHOLE));
        faces_out("keyboard", &keyboard());
        faces_out("ball", &ball(0.06));
        faces_out("tube", &Route::new(vec![Vec3::ZERO, Vec3::X, vec3(1.0, 1.0, 0.5), Vec3::Y]).tube(0.02));
    }

    #[test]
    fn slab_has_the_asked_size() {
        let shape = slab(3.0, 2.0, 0.1, 0.4, 0.05);
        let most = |k: usize| shape.vertices.chunks_exact(8).map(|v| v[k]).fold(f32::MIN, f32::max);
        for (k, size) in [(0, 1.5), (1, 1.0), (2, 0.2)] {
            assert!((most(k) - size).abs() < 1e-4, "axis {k}: {}", most(k));
        }
    }

    #[test]
    fn whole_face_shows_the_whole_picture() {
        let shape = face(2.0, 1.0, 0.0, WHOLE);
        for v in shape.vertices.chunks_exact(8) {
            assert!((v[6] - (v[0] / 2.0 + 0.5)).abs() < 1e-5 && (v[7] - (v[1] + 0.5)).abs() < 1e-5);
        }
    }

    #[test]
    fn route_runs_from_end_to_end_at_an_even_speed() {
        let ends = (vec3(-1.42, 1.6, -0.3), vec3(1.3, 1.6, -0.15));
        let route = Route::new(vec![ends.0, vec3(-0.8, 2.0, -0.1), vec3(0.1, 1.72, 0.05), ends.1]);
        assert!(route.at(0.0).distance(ends.0) < 1e-4 && route.at(1.0).distance(ends.1) < 1e-4);
        let steps: Vec<f32> = (0..20).map(|i| route.at(i as f32 / 20.0).distance(route.at((i + 1) as f32 / 20.0))).collect();
        let (low, high) = steps.iter().fold((f32::MAX, 0.0f32), |(a, b), s| (a.min(*s), b.max(*s)));
        assert!(high / low < 1.05, "steps from {low} to {high}");
    }
}
