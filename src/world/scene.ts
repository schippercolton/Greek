import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Batch, block, seeded } from "./build";
import { buildTemple, GROUND, H, type Materials } from "./temple";
import { buildFlora } from "./flora";
import { Pipeline } from "./pipeline";

/** Where the camera stands for each screen: [position, look-at]. */
const VIEWS: Record<string, [number[], number[]]> = {
  home: [[1.6, 0.9, 47], [0, 7.3, 0]],
  learn: [[-11.5, 2.2, -25], [-15.2, 3.4, 0]],
  gamedrag: [[-11.5, 0.2, 12.5], [3, 7.4, -5]],
  game: [[0, 1.5, 9], [0, 4.9, -18]],
  speedrun: [[2.6, -0.5, 24], [-1, 6.6, 0]],
  firstDeclLearn: [[10.5, 0.2, 33], [-9, 5.6, 0]],
  firstDeclGame: [[9.5, 2.4, -4.3], [-30, 3.6, -3]],
  omegaVerbLearn: [[46, 21, 44], [-4, 5, -16]],
  omegaVerbGame: [[-13, 11.5, 15], [1.5, 13.6, -1]],
  vocab: [[10.5, 0.7, 20], [-24, 6.6, 1]],
};

/** Depth of field: nearer than x is soft, y to z fades out. */
const FOCUS = { home: new THREE.Vector3(3.5, 75, 300), lesson: new THREE.Vector3(1.6, 48, 240), omegaVerbLearn: new THREE.Vector3(3, 110, 900) };

const SUN = new THREE.Vector3(-0.9, 0.105, 0.34).normalize();
const SUN_U = 0.6455078125; // where the sun sits across the sky photo

const SKY_VERT = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;
const SKY_FRAG = `
uniform sampler2D map; uniform vec3 sun; uniform float turn, gain, crop, forEnv; varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  float u = fract(atan(d.z, d.x) / 6.2831853 + .5 + turn);
  float v = asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5;
  vec3 c = textureGrad(map, vec2(u, clamp((v - crop) / (1. - crop), .002, .998)), vec2(.0004, 0.), vec2(0., .0004)).rgb;
  float s = max(dot(d, normalize(vec3(sun.x, .03, sun.z))), 0.);
  float low = exp(-max(d.y, 0.) * 2.1);
  float l = dot(c, vec3(.3, .55, .15));
  vec3 warm = l * mix(vec3(1.3, .7, .74), vec3(2.45, 1.02, .36), low);
  c = mix(c, warm, .5 + .42 * low * (.45 + .55 * s));
  c = pow(min(c, vec3(1.6)), vec3(1.3)) * gain * 1.75;
  c += vec3(1., .36, .1) * pow(s, 5.) * .36 * low + vec3(1., .5, .18) * pow(s, 60.) * 1.1 + vec3(1., .85, .6) * pow(s, 1400.) * 14. * (1. - forEnv);
  if (forEnv > .5) c = mix(vec3(.34, .24, .16), c, smoothstep(-.08, .02, d.y));
  gl_FragColor = vec4(c, 1.);
}`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const noise = (x: number, z: number) =>
  Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13) * 0.5 + Math.sin(x * 0.31 + z * 0.27) * 0.22 + Math.sin(x * 0.83 - z * 0.71) * 0.07;

/** Height of the Acropolis rock: flat at the temple and path, dropping off at the edges. */
const heightAt = (x: number, z: number) => {
  const nearTemple = THREE.MathUtils.smoothstep(Math.max(Math.abs(x) - 18, Math.abs(z + 35) - 38), 0, 10);
  const nearPath = z > -4 && z < 72 ? THREE.MathUtils.smoothstep(Math.abs(x), 6, 14) : 1;
  const flat = Math.min(nearTemple, nearPath);
  const r = Math.hypot(x * 1.05, (z + 8) * 0.82);
  const cliff = THREE.MathUtils.smoothstep(r + noise(x * 2, z * 2) * 6, 66, 104);
  return GROUND - 0.05 + noise(x, z) * 0.9 * flat - cliff * 46;
};

export interface World {
  setView(name: string): void;
  burst(strength: number): void;
  dispose(): void;
}

export const createWorld = async (
  canvas: HTMLCanvasElement, firstView: string, onProgress: (p: number) => void,
): Promise<World> => {
  const params = new URLSearchParams(location.search);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = params.has("lite") || Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // How much of the screen's resolution each frame draws. The pipeline rebuilds the rest over time.
  const best = lite ? 0.8 : 1, least = 0.58;
  let scale = best, raises = 0;

  // Assets
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, done, total) => onProgress(done / total);
  const dir = `${import.meta.env.BASE_URL}temple/`;
  const images = new THREE.TextureLoader(manager);
  const fine = new Set(lite ? [] : ["marble_c", "marble_n", "floor_c", "floor_n", "ground_c", "ground_n", "bark_c", "bark_n", "sky"]);
  const texture = async (name: string, color = false, repeat = true) => {
    const t = await images.loadAsync(`${dir}${fine.has(name) ? "hd/" : ""}${name}.webp`);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = lite ? 4 : 12;
    return t;
  };
  const models = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const model = async (name: string) => {
    const { scene: root } = await models.loadAsync(`${dir}${name}.glb`);
    root.updateMatrixWorld(true);
    const out: THREE.Mesh[] = [];
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const g = o.geometry.clone() as THREE.BufferGeometry;
      // Expand the compressed attributes, then bake in the node transform
      for (const key of ["position", "normal", "uv"]) {
        const a = g.attributes[key];
        if (!a) continue;
        const f = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k);
        g.setAttribute(key, new THREE.BufferAttribute(f, a.itemSize));
      }
      for (const key of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(key)) g.deleteAttribute(key);
      g.applyMatrix4(o.matrixWorld);
      out.push(new THREE.Mesh(g, o.material));
    });
    return out;
  };
  const [marbleC, marbleN, marbleR, floorC, floorN, floorR, groundC, groundN, bark, barkN, waterN, sprigs, sky, hdr, bust, horse, vase, pink, orange] =
    await Promise.all([
      texture("marble_c", true), texture("marble_n"), texture("marble_r"), texture("floor_c", true), texture("floor_n"), texture("floor_r"),
      texture("ground_c", true), texture("ground_n"), texture("bark_c", true), texture("bark_n"), texture("water_n"),
      texture("sprigs", true, false), texture("sky", true), new HDRLoader(manager).loadAsync(`${dir}sky.hdr`),
      model("marble_bust_01"), model("horse_statue_01"), model("brass_vase_01"), model("periwinkle_plant"), model("flower_ursinia"),
    ]);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.2, 4000);
  const rand = seeded(447);
  const clock = { value: 0 };

  // Sky and the light it casts
  const turn = SUN_U - (Math.atan2(SUN.z, SUN.x) / (Math.PI * 2) + 0.5);
  const dome = (map: THREE.Texture, gain: number, crop: number, forEnv: number) => {
    map.wrapS = THREE.RepeatWrapping;
    map.generateMipmaps = false;
    map.minFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, sun: { value: SUN }, turn: { value: turn }, gain: { value: gain }, crop: { value: crop }, forEnv: { value: forEnv } },
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
    }));
    m.frustumCulled = false;
    m.renderOrder = -1;
    return m;
  };
  const envScene = new THREE.Scene();
  envScene.add(dome(hdr, 1.5, 0, 1));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0, 0.1, 100).texture;
  scene.environmentIntensity = 0.46;
  pmrem.dispose();
  scene.add(dome(sky, 1.15, 0.47, 0));
  scene.fog = new THREE.FogExp2(0xc67a58, 0.0016);

  const sun = new THREE.DirectionalLight(0xff8430, 6.6);
  sun.position.copy(SUN).multiplyScalar(140).add(new THREE.Vector3(0, 0, 2));
  sun.target.position.set(0, 0, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 34, bottom: -26, near: 20, far: 280 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  // Stone, gold and temple
  const mat: Materials = {
    marble: new THREE.MeshStandardMaterial({
      map: marbleC, normalMap: marbleN, roughnessMap: marbleR, normalScale: new THREE.Vector2(1.15, 1.15), color: 0xe9d5b6, roughness: 0.9, vertexColors: true,
    }),
    floor: new THREE.MeshStandardMaterial({
      map: floorC, normalMap: floorN, roughnessMap: floorR, normalScale: new THREE.Vector2(1.3, 1.3), color: 0xf1dfc6, roughness: 0.62, vertexColors: true,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xffc052, metalness: 1, roughness: 0.27, normalMap: marbleN, normalScale: new THREE.Vector2(0.22, 0.22), vertexColors: true,
    }),
  };
  const temple = buildTemple(mat, rand);
  scene.add(temple.group);

  const statue = (meshes: THREE.Mesh[], scale: number, at: number[], ry: number, gilded: boolean) => {
    for (const src of meshes) {
      const m = new THREE.Mesh(src.geometry, gilded
        ? new THREE.MeshStandardMaterial({ color: 0xffbf50, metalness: 1, roughness: 0.3, normalMap: (src.material as THREE.MeshStandardMaterial).normalMap })
        : src.material);
      m.scale.setScalar(scale);
      m.position.set(at[0], at[1], at[2]);
      m.rotation.y = ry;
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
    }
  };
  const plinths = new Batch(), trims = new Batch();
  const plinth = (x: number, y: number, z: number, w: number, h: number) => {
    plinths.add(block(w, h, w), [x, y + h / 2, z]).add(block(w + 0.24, 0.16, w + 0.24), [x, y + h, z]).add(block(w + 0.3, 0.22, w + 0.3), [x, y + 0.11, z]);
    trims.add(block(w + 0.27, 0.04, w + 0.27), [x, y + h - 0.1, z]);
  };
  for (const s of [-1, 1]) {
    plinth(s * 7.7, GROUND, 4.3, 1.9, 1.7);
    statue(horse, 14.5, [s * 7.7, GROUND + 1.65, 4.3], s < 0 ? 0 : Math.PI, false);
    statue(vase, 3.1, [s * 4.7, 0, -9.9], 0, true);
    statue(vase, 2.5, [s * 5.35, GROUND, 2.6], 0, true);
    for (const [x, k] of [[2.4, 12.2], [5.6, 9.4], [8.4, 6.4], [10.6, 4]]) {
      statue(horse, k, [s * x, H + 3.33, -0.35], s < 0 ? 0 : Math.PI, true);
    }
  }
  statue(bust, 6.4, [0, H + 3.5, -0.35], 0, true);
  plinth(0, 0, -18.5, 3.2, 1.7);
  statue(bust, 11.5, [0, 2, -18.5], 0, true);

  // Braziers
  const flames: THREE.Mesh[] = [];
  const flameMat = new THREE.ShaderMaterial({
    uniforms: { t: clock }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying float vSeed; void main(){ vUv = uv; vec4 o = modelMatrix * vec4(0., 0., 0., 1.); vSeed = o.x + o.z;
      vec4 mv = viewMatrix * o; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float t; varying vec2 vUv; varying float vSeed;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 p = vUv; float a = t * 1.9 + vSeed;
        float w = n(vec2(p.x * 4., p.y * 3. - a * 1.7)) * .6 + n(vec2(p.x * 9., p.y * 7. - a * 3.)) * .4;
        float x = abs(p.x - .5 + (w - .5) * .5 * p.y) * 2.; float edge = .95 * pow(1. - p.y, .8) * smoothstep(-.12, .22, p.y); float body = 1. - smoothstep(edge * .25, edge + .001, x + w * .28);
        body *= smoothstep(1., .35, p.y + w * .3); vec3 c = mix(vec3(1., .16, .01), vec3(1., .62, .16), body * body) * body * 2.6; gl_FragColor = vec4(c, body); }`,
  });
  const glows: THREE.PointLight[] = [];
  const brazier = (x: number, y: number, z: number, s: number, light: number) => {
    const bowl = new THREE.LatheGeometry([[0.05, 0], [0.34, 0.03], [0.3, 0.1], [0.09, 0.2], [0.07, 0.9], [0.15, 1], [0.48, 1.15], [0.62, 1.36], [0.58, 1.38], [0.42, 1.22]]
      .map(([a, b]) => new THREE.Vector2(a * s, b * s)), 36);
    trims.add(bowl, [x, y, z]);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5 * s, 2.1 * s).translate(0, 0.85 * s, 0), flameMat);
    f.position.set(x, y + 1.3 * s, z);
    flames.push(f);
    scene.add(f);
    if (light) {
      const p = new THREE.PointLight(0xff8a30, light, 18, 1.8);
      p.position.set(x, y + 1.9 * s, z);
      glows.push(p);
      scene.add(p);
    }
  };
  for (const s of [-1, 1]) {
    brazier(s * 3.1, 0, -4.2, 1.05, 0);
    brazier(s * 4, 0, -15, 1, s > 0 ? 110 : 0);
    for (const z of [12, 24, 36]) brazier(s * 4.6, GROUND + 0.25, z, 0.9, 0);
  }
  scene.add(plinths.mesh(mat.marble), trims.mesh(mat.gold));

  // Rock, sea and far hills
  const land = new THREE.PlaneGeometry(300, 300, 220, 220).rotateX(-Math.PI / 2);
  const lp = land.attributes.position, luv = land.attributes.uv, tone = new Float32Array(lp.count * 3);
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i);
    lp.setY(i, heightAt(x, z));
    luv.setXY(i, x / 7, z / 7);
    const k = 0.8 + noise(x * 1.7, z * 1.7) * 0.3;
    tone.set([k * 1.05, k, k * 0.82], i * 3);
  }
  land.setAttribute("color", new THREE.BufferAttribute(tone, 3));
  land.computeVertexNormals();
  const ground = new THREE.Mesh(land, new THREE.MeshStandardMaterial({ map: groundC, normalMap: groundN, normalScale: new THREE.Vector2(1.5, 1.5), vertexColors: true, roughness: 1 }));
  ground.receiveShadow = true;
  scene.add(ground);

  waterN.repeat.set(260, 260);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
    color: 0x16364a, roughness: 0.16, metalness: 0.25, normalMap: waterN, normalScale: new THREE.Vector2(0.55, 0.55),
  }));
  sea.position.y = -44;
  scene.add(sea);
  for (const [radius, height, color, seed] of [[1500, 120, 0x74506a, 1], [2300, 230, 0xa86e70, 5]]) {
    const n = 300, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const gap = THREE.MathUtils.smoothstep(Math.abs(Math.sin((a - Math.atan2(SUN.z, SUN.x)) / 2)), 0.1, 0.34);
      const y = (0.45 + 0.3 * Math.sin(a * 5 + seed) + 0.17 * Math.sin(a * 13 + seed * 2) + 0.07 * Math.sin(a * 37) + 0.03 * Math.sin(a * 91)) * height * gap;
      pos.push(Math.cos(a) * radius, -46, Math.sin(a) * radius, Math.cos(a) * radius, -46 + Math.max(0, y), Math.sin(a) * radius);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false })));
  }

  const flora = buildFlora({ sprigs, bark, barkN }, { pink, orange }, clock, rand, heightAt, lite);
  scene.add(flora.group);

  // Drifting petals and glowing dust. Correct answers make them surge.
  const gust = { value: 0 };
  const count = lite ? 90 : 240;
  const petalGeo = new THREE.PlaneGeometry(0.075, 0.1, 2, 2);
  for (let i = 0, p = petalGeo.attributes.position; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 6);
  const petals = new THREE.InstancedMesh(petalGeo, new THREE.ShaderMaterial({
    uniforms: { t: clock, gust, eye: { value: camera.position } }, side: THREE.DoubleSide,
    vertexShader: `uniform float t, gust; uniform vec3 eye; attribute vec4 seed; varying vec3 vC; varying float vL; varying vec2 vP;
      void main(){ vP = uv; float k = t * (.35 + seed.w * .3); vec3 box = vec3(22., 12., 22.);
        vec3 o = seed.xyz * box + vec3(k * 2.2 + sin(k + seed.w * 9.) * .8, -k * 1.1, sin(k * .8 + seed.x * 20.));
        o = mod(o - eye + box * .5, box) - box * .5 + eye;
        float a = k * 3. + seed.x * 6., b = k * 2.3 + seed.y * 6.; vec3 p = position * (1. + gust * .7);
        p.yz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.yz; p.xz = mat2(cos(b), -sin(b), sin(b), cos(b)) * p.xz;
        vC = mix(mix(vec3(.95, .42, .5), vec3(1., .86, .8), seed.w), vec3(1.6, 1.05, .35), step(.72, seed.x) + gust * .5); vL = .75 + .4 * sin(a + b);
        gl_Position = projectionMatrix * viewMatrix * vec4(o + p * smoothstep(1., 2.6, distance(o, eye)), 1.); }`,
    fragmentShader: `varying vec3 vC; varying float vL; varying vec2 vP; void main(){ vec2 q = vP - vec2(.5, .42); q.x *= 1.25 - q.y * .5; if (length(q) > .5) discard; gl_FragColor = vec4(vC * vL, 1.); }`,
  }), count);
  petalGeo.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, rand), 4));
  petals.frustumCulled = false;
  scene.add(petals);

  const motes = new THREE.BufferGeometry();
  motes.setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: (lite ? 250 : 700) * 3 }, rand), 3));
  const dust = new THREE.Points(motes, new THREE.ShaderMaterial({
    uniforms: { t: clock, gust, eye: { value: camera.position }, px: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float t, gust, px; uniform vec3 eye; varying float vA; void main(){ vec3 box = vec3(18., 9., 18.);
      vec3 o = position * box + vec3(sin(t * .2 + position.y * 20.), t * .12, cos(t * .17 + position.x * 20.)); o = mod(o - eye + box * .5, box) - box * .5 + eye;
      vec4 mv = viewMatrix * vec4(o, 1.); vA = (.25 + .75 * pow(.5 + .5 * sin(t * 1.4 + position.z * 60.), 3.)) * (1. + gust * 2.) * smoothstep(.4, 2., -mv.z);
      gl_PointSize = px * (1. + gust) * 26. / max(-mv.z, .6); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .68, .28) * smoothstep(.5, 0., d) * vA * .55, 1.); }`,
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  const pipeline = new Pipeline(renderer);
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    // Full screen resolution, up to about 1440p
    const density = Math.min(devicePixelRatio, 2, Math.sqrt((lite ? 1.6e6 : 3.7e6) / (w * h)));
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    pipeline.setSize(canvas.width, canvas.height, scale);
    camera.aspect = w / h;
    camera.fov = w < h ? 62 : 40;
    camera.updateProjectionMatrix();
    (dust.material as THREE.ShaderMaterial).uniforms.px.value = density * scale;
  };
  addEventListener("resize", resize);
  resize();

  // Detail follows the camera; no need to redo it until the camera has moved a little
  const surveyed = new THREE.Vector3(Infinity, 0, 0);
  const survey = () => {
    if (surveyed.distanceToSquared(camera.position) < 0.6) return;
    surveyed.copy(camera.position);
    temple.update(surveyed);
    flora.update(surveyed);
  };

  // Camera flight
  const vec = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
  const at = vec((VIEWS[firstView] ?? VIEWS.home)[0]), look = vec((VIEWS[firstView] ?? VIEWS.home)[1]);
  let flight: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; la: THREE.Vector3; lb: THREE.Vector3; t: number; time: number } | null = null;
  const fly = (to: THREE.Vector3, lookTo: THREE.Vector3, time: number) => {
    const mid = at.clone().lerp(to, 0.5);
    // Swing out in front of the temple, so the path never cuts through a wall
    if (at.distanceTo(to) > 8) mid.z = Math.max(mid.z + 9, 15);
    flight = { a: at.clone(), b: mid, c: to, la: look.clone(), lb: lookTo, t: 0, time };
  };
  let current = VIEWS[firstView] ? firstView : "home";
  if (!calm && !params.has("still")) {
    const [p, l] = VIEWS[current];
    at.set(p[0] + 20, p[1] + 17, p[2] + 30);
    look.set(l[0], l[1] + 4, l[2]);
    fly(vec(p), vec(l), 4.2);
  }
  const mouse = new THREE.Vector2(), drift = new THREE.Vector2();
  const onMove = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  addEventListener("pointermove", onMove);

  let raf = 0, last = performance.now(), slow = 0, quick = 0, warm = 0, pace = 16, triangles = 0, alive = true;
  const sunAt = new THREE.Vector3(), forward = new THREE.Vector3(), right = new THREE.Vector3();
  const frame = (now: number) => {
    if (!alive || (params.has("still") && warm > 48)) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    const raw = now - last;
    last = now;
    pace += (raw - pace) * 0.05;
    if (!calm) clock.value += dt * (1 + gust.value * 2);
    gust.value *= Math.exp(-dt * 1.6);
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.time);
      const k = ease(flight.t), i = 1 - k;
      at.set(0, 0, 0).addScaledVector(flight.a, i * i).addScaledVector(flight.b, 2 * i * k).addScaledVector(flight.c, k * k);
      look.lerpVectors(flight.la, flight.lb, k);
      if (flight.t === 1) flight = null;
    }
    drift.lerp(calm ? drift : mouse, 1 - Math.exp(-dt * 2.5));
    camera.position.copy(at);
    camera.lookAt(look);
    right.setFromMatrixColumn(camera.matrix, 0);
    camera.position.addScaledVector(right, drift.x * 0.5).y -= drift.y * 0.22;
    camera.lookAt(look);
    camera.updateMatrixWorld();

    waterN.offset.set(clock.value * 0.012, clock.value * 0.008);
    glows.forEach((g, i) => { g.intensity = 110 * (0.88 + 0.12 * Math.sin(clock.value * 11 + i * 4) * Math.sin(clock.value * 7.3 + i)); });
    camera.getWorldDirection(forward);
    sunAt.set(SUN.x, 0.045, SUN.z).normalize();
    const facing = sunAt.dot(forward);
    sunAt.multiplyScalar(1000).add(camera.position).project(camera);
    pipeline.sun.set(sunAt.x * 0.5 + 0.5, sunAt.y * 0.5 + 0.5, THREE.MathUtils.smoothstep(facing, 0.35, 0.75));
    pipeline.focus.lerp(FOCUS[current in FOCUS ? (current as keyof typeof FOCUS) : "lesson"], 1 - Math.exp(-dt * 2));
    survey();
    renderer.info.reset();
    pipeline.render(scene, camera, clock.value);
    triangles = renderer.info.render.triangles;

    // On slower machines, draw fewer pixels per frame and let the pipeline fill in the rest
    if (++warm > 40 && raw < 400 && !params.has("still")) {
      slow = raw > 27 ? slow + 1 : Math.max(0, slow - 0.5);
      quick = raw < 18 ? quick + 1 : Math.max(0, quick - 4);
      if (slow > 25 && scale > least) { slow = 0; scale = Math.max(least, scale * 0.88); resize(); }
      else if (quick > 500 && scale < best && raises < 2) { quick = 0; raises++; scale = Math.min(best, scale * 1.12); resize(); }
    }
    if (params.has("stats") && warm % 30 === 0) {
      canvas.dataset.stats = `${Math.round(1000 / pace)}fps scale ${scale.toFixed(2)} ${canvas.width}x${canvas.height} ${Math.round(triangles / 1000)}k triangles`;
    }
  };
  camera.position.copy(at);
  camera.lookAt(look);
  await renderer.compileAsync(scene, camera);
  renderer.shadowMap.needsUpdate = true;
  pipeline.render(scene, camera, 0); // everything is at full detail here, for the shadows
  renderer.shadowMap.autoUpdate = false; // the sun never moves
  raf = requestAnimationFrame(frame);

  return {
    setView(name) {
      if (name === current || !VIEWS[name]) return;
      current = name;
      const [p, l] = VIEWS[name];
      if (calm || params.has("still")) { at.copy(vec(p)); look.copy(vec(l)); } else fly(vec(p), vec(l), 2.3);
    },
    burst(strength) { if (!calm) gust.value = Math.min(1.6, gust.value + strength); },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      pipeline.dispose();
      renderer.dispose();
    },
  };
};
