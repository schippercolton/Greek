import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Small deterministic random, so the temple looks the same on every visit. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

export type Rand = () => number;
type V3 = [number, number, number];

/** Collects geometry so each material costs one draw call. */
export class Batch {
  private parts: THREE.BufferGeometry[] = [];

  add(geo: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], shade = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...pos),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    const n = g.attributes.position.count;
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(shade), 3));
    for (const name of Object.keys(g.attributes)) {
      if (!["position", "normal", "uv", "color"].includes(name)) g.deleteAttribute(name);
    }
    this.parts.push(g);
    return this;
  }

  mesh(material: THREE.Material) {
    const m = new THREE.Mesh(mergeGeometries(this.parts), material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** A box whose UVs are in metres, so textures keep their real scale. */
export const block = (w: number, h: number, d: number, tile = 3, jitter = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const u = ax > 0.5 ? p.getZ(i) : p.getX(i);
    const v = ay > 0.5 ? p.getZ(i) : p.getY(i);
    uv.setXY(i, u / tile + jitter, v / tile + jitter * 1.7);
  }
  return g;
};

/** A run of separate stone blocks with hairline joints and slight tone changes. */
export const courses = (
  batch: Batch, rand: Rand, size: V3, center: V3, axis: "x" | "z", blockLength: number,
) => {
  const total = axis === "x" ? size[0] : size[2];
  const count = Math.max(1, Math.round(total / blockLength));
  const len = total / count;
  for (let i = 0; i < count; i++) {
    const o = -total / 2 + len * (i + 0.5);
    const g = axis === "x"
      ? block(len - 0.025, size[1], size[2], 3, rand())
      : block(size[0], size[1], len - 0.025, 3, rand());
    batch.add(
      g,
      axis === "x" ? [center[0] + o, center[1], center[2]] : [center[0], center[1], center[2] + o],
      [0, 0, 0],
      0.86 + rand() * 0.16,
    );
  }
};

/** Doric shaft: 20 flutes, taper, entasis, and drum joints. */
export const fluted = (height: number, r0: number, r1: number) => {
  const flutes = 20, seg = 5, around = flutes * seg, drums = 11;
  const rows: Array<[number, number]> = [];
  for (let d = 0; d < drums; d++) {
    const a = d / drums, b = (d + 1) / drums;
    rows.push([a + 0.0008, 0], [a + 0.0028, 1], [b - 0.0028, 1], [b - 0.0008, 0]);
  }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const [t, full] of rows) {
    const r = THREE.MathUtils.lerp(r0, r1, t) + Math.sin(t * Math.PI) * 0.022 - (full ? 0 : 0.012);
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      const hollow = Math.sin(((i % seg) / seg) * Math.PI) * r * 0.075;
      pos.push(Math.cos(a) * (r - hollow), t * height, Math.sin(a) * (r - hollow));
      uv.push((i / around) * 2, (t * height) / 3);
    }
  }
  const w = around + 1;
  for (let y = 0; y < rows.length - 1; y++) {
    for (let i = 0; i < around; i++) {
      const a = y * w + i;
      idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pos.length).fill(1), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** Draws a height image and turns it into colour and normal maps. */
export const relief = (
  w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, strength = 3,
) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);
  c.filter = "blur(1.2px)";
  draw(c);
  const src = c.getImageData(0, 0, w, h).data;
  const at = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  const out = new Uint8Array(w * h * 4);
  const mask = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = ((h - 1 - y) * w + x) * 4;
      out.set([(dx / l) * 127 + 128, (dy / l) * 127 + 128, (1 / l) * 127 + 128, 255], i);
      const a = at(x, y) * 255;
      mask.set([a, a, a, 255], i);
    }
  }
  const tex = (data: Uint8Array<ArrayBuffer>) => {
    const t = new THREE.DataTexture(data, w, h);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  return { normal: tex(out), mask: tex(mask) };
};

/** Palmette ornament (the fan-shaped leaf on Greek roof corners). */
export const palmette = (size: number) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = -3; i <= 3; i++) {
    const len = size * (1 - Math.abs(i) * 0.13);
    const wide = size * 0.11;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(wide, len * 0.3, wide * 1.7, len * 0.8, 0, len);
    s.bezierCurveTo(-wide * 1.7, len * 0.8, -wide, len * 0.3, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: size * 0.07, bevelEnabled: true, bevelSize: size * 0.02, bevelThickness: size * 0.03, bevelSegments: 2, curveSegments: 6,
    });
    g.rotateZ(-i * 0.36);
    parts.push(g);
  }
  for (const side of [-1, 1]) {
    const g = new THREE.TorusGeometry(size * 0.17, size * 0.05, 8, 20, Math.PI * 1.6);
    g.rotateZ(side > 0 ? -0.6 : Math.PI * 0.6);
    g.translate(side * size * 0.24, size * 0.02, size * 0.04);
    parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
};
