import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/**
 * Temporal upsampling. The scene is drawn slightly offset every frame, and the
 * frames are merged at full screen resolution. Depth tells us where each pixel
 * was last frame, so detail survives camera movement.
 */
const RESOLVE = `
precision highp float;
uniform sampler2D now, depth, past, crease; uniform vec2 creaseTexel; uniform vec2 lowSize, size, jitter; uniform mat4 unproject, before; uniform float reset, ratio; varying vec2 vUv;
vec3 squash(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); }
vec3 expand(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
vec3 history(vec2 uv){ // Catmull-Rom in five reads: keeps moving images sharp
  vec2 p = uv * size, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, t0 = (c - 1.) / size, t3 = (c + 2.) / size, t12 = (c + w2 / w12) / size;
  vec4 r = vec4(texture2D(past, vec2(t12.x, t0.y)).rgb, 1.) * w12.x * w0.y + vec4(texture2D(past, vec2(t0.x, t12.y)).rgb, 1.) * w0.x * w12.y
    + vec4(texture2D(past, t12).rgb, 1.) * w12.x * w12.y + vec4(texture2D(past, vec2(t3.x, t12.y)).rgb, 1.) * w3.x * w12.y + vec4(texture2D(past, vec2(t12.x, t3.y)).rgb, 1.) * w12.x * w3.y;
  return max(r.rgb / r.a, 0.);
}
void main(){
  float ao = 0.; for (int y = -1; y <= 1; y += 2) for (int x = -1; x <= 1; x += 2) ao += texture2D(crease, vUv + vec2(x, y) * creaseTexel).r * .25;
  vec2 p = vUv * lowSize; vec2 cell = floor(p - jitter);
  vec3 sum = vec3(0.), m1 = vec3(0.), m2 = vec3(0.); float weight = 0., best = 0., near = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = cell + vec2(x, y) + .5; vec2 uv = clamp(c / lowSize, .5 / lowSize, 1. - .5 / lowSize);
    vec3 s = squash(min(texture2D(now, uv).rgb * ao, 60.)); vec2 d = (c + jitter - p) * ratio;
    float w = exp(-2.2 * dot(d, d)); sum += s * w; weight += w; best = max(best, w); m1 += s; m2 += s * s;
    near = min(near, texture2D(depth, uv).r);
  }
  vec3 cur = sum / weight;
  vec4 world = unproject * vec4(vUv * 2. - 1., near * 2. - 1., 1.); vec4 old = before * world; vec2 uv = old.xy / old.w * .5 + .5;
  if (reset > .5 || uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(expand(cur), 1.); return; }
  m1 /= 9.; vec3 dev = sqrt(max(m2 / 9. - m1 * m1, 0.)) * 1.25;
  vec3 h = clamp(squash(history(uv)), m1 - dev, m1 + dev);
  float speed = length((uv - vUv) * size);
  float a = clamp(mix(.07, .16, clamp(speed * .25, 0., 1.)) * mix(.35, 1., best), .02, 1.);
  gl_FragColor = vec4(expand(mix(h, cur, a)), 1.);
}`;

/** Contact shadows: darkens creases and corners where less sky can reach. */
const CREASE = `
uniform sampler2D depth; uniform vec2 lens, tanFov, texel; uniform float seed; varying vec2 vUv;
float dist(vec2 uv){ float z = textureLod(depth, uv, 0.).r; return lens.x * lens.y / (lens.y - z * (lens.y - lens.x)); }
vec3 place(vec2 uv){ float d = dist(uv); return vec3((uv * 2. - 1.) * tanFov * d, -d); }
void main(){
  vec3 p = place(vUv); if (-p.z > 90.) { gl_FragColor = vec4(1.); return; }
  vec3 r = place(vUv + vec2(texel.x, 0.)) - p, l = p - place(vUv - vec2(texel.x, 0.)), u = place(vUv + vec2(0., texel.y)) - p, d = p - place(vUv - vec2(0., texel.y));
  vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  vec2 g = floor(gl_FragCoord.xy); float spin = fract(52.9829189 * fract(dot(g, vec2(.06711056, .00583715))) + seed) * 6.2831853;
  float reach = 1.1, shade = 0.; vec2 size = reach / tanFov / -p.z * .5; size *= min(1., .12 / size.x);
  for (int i = 0; i < 9; i++) {
    float k = (float(i) + .5) / 9., a = spin + float(i) * 2.3999632;
    vec3 v = place(clamp(vUv + vec2(cos(a), sin(a)) * size * k, 0., 1.)) - p; float q = dot(v, v);
    shade += max(dot(v, n) - .02 + p.z * .0012, 0.) / (q + .03) * max(0., 1. - q / (reach * reach)) * .5;
  }
  gl_FragColor = vec4(vec3(mix(clamp(1. - shade / 9. * 3.4, .15, 1.), 1., smoothstep(50., 90., -p.z))), 1.);
}`;

const LENS = `uniform vec2 lens; uniform vec3 focus;
float unfocus(float z){ float d = lens.x * lens.y / (lens.y - z * (lens.y - lens.x)); return max(smoothstep(focus.y, focus.z, d) * .85, 1. - smoothstep(focus.x * .35, focus.x, d)); }
`;

// Each colour is weighted by how out of focus it is, so sharp things never smear into the blur around them
const SOFTEN = `uniform sampler2D map, depth; uniform vec2 texel; varying vec2 vUv;
${LENS}
void main(){ vec4 c = vec4(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 uv = vUv + (vec2(x, y) * 2. - 1.) * texel; float w = unfocus(texture2D(depth, uv).r) + .0005; c += vec4(min(texture2D(map, uv).rgb, 12.) * w, w); }
  gl_FragColor = c * .25; }`;

const BRIGHT = `uniform sampler2D map; uniform vec2 texel; varying vec2 vUv;
void main(){ vec3 c = vec3(0.); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) c += min(texture2D(map, vUv + (vec2(x, y) - 1.5) * 2. * texel).rgb, 12.);
  c /= 16.; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(l - 1.15, 0.) / max(l, .001), 1.); }`;

const BLUR = `uniform sampler2D map; uniform vec2 dir; varying vec2 vUv;
void main(){ vec4 c = texture2D(map, vUv) * .2270270; c += (texture2D(map, vUv + dir * 1.3846) + texture2D(map, vUv - dir * 1.3846)) * .3162162;
  c += (texture2D(map, vUv + dir * 3.2308) + texture2D(map, vUv - dir * 3.2308)) * .0702703; gl_FragColor = c; }`;

/** Focus, bloom, light shafts, sharpening and colour, in one pass. */
const FINISH = `
uniform sampler2D map, depth, soft, glow; uniform vec2 texel; uniform vec3 sun; uniform float time, sharpen; varying vec2 vUv;
${LENS}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5453); }
void main(){
  vec3 c = texture2D(map, vUv).rgb;
  vec3 a = texture2D(map, vUv + vec2(texel.x, 0.)).rgb, b = texture2D(map, vUv - vec2(texel.x, 0.)).rgb, d = texture2D(map, vUv + vec2(0., texel.y)).rgb, e = texture2D(map, vUv - vec2(0., texel.y)).rgb;
  vec3 lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e)));
  c = clamp(c + (c - (a + b + d + e) * .25) * sharpen, lo * .9, hi * 1.08);
  vec4 haze = texture2D(soft, vUv); c = mix(c, haze.rgb / haze.a, unfocus(texture2D(depth, vUv).r));
  c += texture2D(glow, vUv).rgb * .32;
  if (sun.z > .01) {
    vec2 s = (sun.xy - vUv) * .9 / 14., p = vUv + s * hash(vUv * 913. + fract(time)); vec3 acc = vec3(0.); float w = 1.;
    for (int i = 0; i < 14; i++) { acc += min(textureLod(glow, clamp(p, 0., 1.), 0.).rgb, 2.) * w; w *= .91; p += s; }
    c += acc / 14. * vec3(1., .72, .4) * .5 * sun.z;
  }
  vec2 q = vUv - .5; c *= 1. - dot(q, q) * .8; c = mix(c, c * vec3(1.1, .99, .72), .8);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(vUv * 731. + fract(time)) - .5) / 255.;
}`;

const pass = (fragmentShader: string, uniforms: Record<string, unknown>) =>
  new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
  }));
const inputs = (q: FullScreenQuad) => (q.material as THREE.ShaderMaterial).uniforms;

const halton = (i: number, base: number) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); }
  return r;
};

export class Pipeline {
  /** Distances in metres: closer than x blurs, past y starts to blur, z is fully soft. */
  readonly focus = new THREE.Vector3(1, 80, 260);
  readonly sun = new THREE.Vector3();
  private low: THREE.WebGLRenderTarget;
  private frames: THREE.WebGLRenderTarget[];
  private soft: THREE.WebGLRenderTarget[];
  private glow: THREE.WebGLRenderTarget[];
  private crease: THREE.WebGLRenderTarget;
  private resolve = pass(RESOLVE, {
    now: null, depth: null, past: null, lowSize: new THREE.Vector2(), size: new THREE.Vector2(), jitter: new THREE.Vector2(),
    crease: null, creaseTexel: new THREE.Vector2(), unproject: new THREE.Matrix4(), before: new THREE.Matrix4(), reset: 1, ratio: 1,
  });
  private lens = new THREE.Vector2();
  private darken = pass(CREASE, { depth: null, lens: this.lens, tanFov: new THREE.Vector2(), texel: new THREE.Vector2(), seed: 0 });
  private soften = pass(SOFTEN, { map: null, depth: null, texel: new THREE.Vector2(), lens: this.lens, focus: this.focus });
  private bright = pass(BRIGHT, { map: null, texel: new THREE.Vector2() });
  private blur = pass(BLUR, { map: null, dir: new THREE.Vector2() });
  private finish = pass(FINISH, {
    map: null, depth: null, soft: null, glow: null, texel: new THREE.Vector2(), lens: this.lens, sun: this.sun, focus: this.focus, time: 0, sharpen: 0.55,
  });
  private count = 0;
  private fresh = true;
  private view = new THREE.Matrix4();
  private lastView = new THREE.Matrix4();
  private renderer: THREE.WebGLRenderer;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    const make = (depthBuffer = false) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer });
    this.low = make(true);
    this.low.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    this.frames = [make(), make()];
    this.soft = [make(), make()];
    this.glow = [make(), make()];
    this.crease = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  }

  /** width and height are real screen pixels; scale is how much of that the scene is drawn at. */
  setSize(width: number, height: number, scale: number) {
    const part = (k: number) => [Math.max(1, Math.round(width * k)), Math.max(1, Math.round(height * k))] as const;
    this.low.setSize(...part(scale));
    this.frames.forEach((t) => t.setSize(width, height));
    this.soft.forEach((t) => t.setSize(...part(1 / 3)));
    this.glow.forEach((t) => t.setSize(...part(1 / 8)));
    this.crease.setSize(...part(scale / 2));
    this.fresh = true;
  }

  private draw(q: FullScreenQuad, to: THREE.WebGLRenderTarget | null) {
    this.renderer.setRenderTarget(to);
    q.render(this.renderer);
  }

  private smooth(pair: THREE.WebGLRenderTarget[], rounds: number) {
    const u = inputs(this.blur);
    for (let i = 0; i < rounds; i++) {
      u.map.value = pair[0].texture;
      u.dir.value.set((1 + i) / pair[0].width, 0);
      this.draw(this.blur, pair[1]);
      u.map.value = pair[1].texture;
      u.dir.value.set(0, (1 + i) / pair[0].height);
      this.draw(this.blur, pair[0]);
    }
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, time: number) {
    const { low, renderer } = this;
    const [out, past] = this.frames;
    this.view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);

    // Nudge the camera by less than a pixel, in a different direction each frame
    const i = (this.count++ % 32) + 1, jx = halton(i, 2) - 0.5, jy = halton(i, 3) - 0.5;
    const e = camera.projectionMatrix.elements, ex = e[8], ey = e[9];
    e[8] += (2 * jx) / low.width;
    e[9] += (2 * jy) / low.height;
    renderer.setRenderTarget(low);
    renderer.render(scene, camera);
    e[8] = ex;
    e[9] = ey;

    this.lens.set(camera.near, camera.far);
    const o = inputs(this.darken), tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    o.depth.value = low.depthTexture;
    o.tanFov.value.set(tan * camera.aspect, tan);
    o.texel.value.set(1 / low.width, 1 / low.height);
    o.seed.value = halton(i, 5);
    this.draw(this.darken, this.crease);

    const r = inputs(this.resolve);
    r.crease.value = this.crease.texture;
    r.creaseTexel.value.set(0.75 / this.crease.width, 0.75 / this.crease.height);
    r.now.value = low.texture;
    r.depth.value = low.depthTexture;
    r.past.value = past.texture;
    r.lowSize.value.set(low.width, low.height);
    r.size.value.set(out.width, out.height);
    r.jitter.value.set(jx, jy);
    r.ratio.value = out.width / low.width;
    r.unproject.value.copy(this.view).invert();
    r.before.value.copy(this.lastView);
    r.reset.value = this.fresh ? 1 : 0;
    this.draw(this.resolve, out);
    this.lastView.copy(this.view);
    this.fresh = false;

    const s = inputs(this.soften);
    s.map.value = out.texture;
    s.depth.value = low.depthTexture;
    s.texel.value.set(0.75 / out.width, 0.75 / out.height);
    this.draw(this.soften, this.soft[0]);
    this.smooth(this.soft, 1);
    const b = inputs(this.bright);
    b.map.value = out.texture;
    b.texel.value.set(1 / out.width, 1 / out.height);
    this.draw(this.bright, this.glow[0]);
    this.smooth(this.glow, 2);

    const f = inputs(this.finish);
    f.map.value = out.texture;
    f.depth.value = low.depthTexture;
    f.soft.value = this.soft[0].texture;
    f.glow.value = this.glow[0].texture;
    f.texel.value.set(1 / out.width, 1 / out.height);
    f.time.value = time;
    this.draw(this.finish, null);
    this.frames.reverse();
  }

  dispose() {
    [this.low, this.crease, ...this.frames, ...this.soft, ...this.glow].forEach((t) => t.dispose());
    [this.darken, this.resolve, this.soften, this.bright, this.blur, this.finish].forEach((q) => { q.material.dispose(); q.dispose(); });
  }
}
