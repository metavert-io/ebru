// what lies where on the bath: rgb the colour, a how much of it covers the bath. (Daedala's marblingWGSL stands before this: the list, the film's maps, and marble_whence)
struct Film { size: vec4f, more: vec4f, // more.w: how many of the oldest are already in the kept picture
 paint: array<vec4f, 10> };   // size: tray w, h, ops, pictures so far; more: shift of the sample (texels), texel size, see above
@group(0) @binding(0) var<uniform> F: Film; @group(0) @binding(4) var kept: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4. - 1., f32(i >> 1u) * 4. - 1., 0., 1.); }
fn hash(p: vec2f) -> f32 { let q = fract(vec3f(p.xyx) * .1031); let r = q + dot(q, q.yzx + 33.33); return fract((r.x + r.y) * r.z); }
fn noise(p: vec2f) -> f32 { let i = floor(p); let f = p - i; let u = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2f(1., 0.)), u.x), mix(hash(i + vec2f(0., 1.)), hash(i + 1.), u.x), u.y); }
@fragment fn fs(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let p = ((at.xy + F.more.xy) * F.more.z) - .5 * F.size.xy; let w = marble_whence(p, i32(F.size.z), i32(F.more.w)); if (w.colour < 0) { if (F.more.w > .5 && w.colour == -1) { return textureSampleLevel(kept, marble_sampler, w.at / F.size.xy + .5, 0.); } return vec4f(0.); } let c = F.paint[w.colour];
  // the pigment is ground, not dyed: it lies unevenly, and draws out with the film; it is a little thicker at a drop's rim
  let q = length(w.at); let g = noise(w.at * 7. + w.seed * 91.) * .6 + noise(w.at * 26. + w.seed * 37.) * .4; let thick = c.a * (.80 + .3 * g + .1 * smoothstep(.8, 1., q)); let a = clamp(thick, 0., 1.);
  return vec4f(c.rgb * (1.2 - .4 * g) * a, a); }
@group(0) @binding(2) var whole: texture_2d<f32>; @group(0) @binding(3) var smp: sampler;
@fragment fn soft(@builtin(position) at: vec4f) -> @location(0) vec4f { let n = vec2f(192., 134.); var s = vec4f(0.); for (var i = 0; i < 64; i++) { let a = f32(i) * 2.39996; s += textureSampleLevel(whole, smp, at.xy / n + vec2f(cos(a), sin(a) * 1.43) * sqrt((f32(i) + .5) / 64.) * .012, 0.); } return s / 64.; }
