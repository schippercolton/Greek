import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { frontColumns, GROUND } from "./temple";
import type { Rand } from "./build";
import { Carpet, Crowd, type Level } from "./lod";

// Sprig rectangles inside sprigs.webp: u0, u1, height
const SPRIGS = [[0, 0.184, 0.71], [0.222, 0.416, 0.76], [0.5, 0.712, 1], [0.71, 1, 0.99]] as const;

type Wind = { value: number };

export const sway = (mat: THREE.Material, wind: Wind, amount: number) => {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uWind = wind;
    s.vertexShader = "uniform float uWind;\n" + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wp = (instanceMatrix * vec4(position, 1.0)).xyz;
      #else
        vec3 wp = position;
      #endif
      float gust = sin(uWind * 1.3 + wp.x * .35 + wp.z * .3) + .5 * sin(uWind * 3.1 + wp.x * 1.7 + wp.y * 2.);
      transformed.xz += gust * ${amount.toFixed(3)} * smoothstep(0., 2., position.y + .4);`,
    );
  };
  return mat;
};

/** One leaf card. Normals point away from the canopy centre, for soft volume shading. */
const card = (rand: Rand, at: THREE.Vector3, out: THREE.Vector3, size: number) => {
  const [u0, u1, h] = SPRIGS[Math.floor(rand() * SPRIGS.length)];
  const w = (u1 - u0) * 2.66 * size;
  const g = new THREE.PlaneGeometry(w, h * size, 1, 1).translate(0, h * size * 0.4, 0);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), uv.getY(i) * h);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6.3));
  g.applyQuaternion(q).translate(at.x, at.y, at.z);
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, out.x, out.y, out.z);
  return g.toNonIndexed();
};

const jitter = (rand: Rand, v: THREE.Vector3, k: number) =>
  v.set(v.x + (rand() - 0.5) * k, v.y + (rand() - 0.5) * k, v.z + (rand() - 0.5) * k).normalize();

const canopy = (rand: Rand, blobs: number[][], count: number, size: number, lift = 0.25) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const [x, y, z, rx, ry] = blobs[i % blobs.length];
    const dir = new THREE.Vector3(rand() - 0.5, rand() - 0.42, rand() - 0.5).normalize();
    const r = 0.55 + 0.45 * Math.sqrt(rand());
    const at = new THREE.Vector3(x + dir.x * rx * r, y + dir.y * ry * r, z + dir.z * rx * r);
    dir.y += lift;
    parts.push(card(rand, at, jitter(rand, dir, 0.9), size * (0.7 + rand() * 0.6)));
  }
  return mergeGeometries(parts);
};

const trunk = (rand: Rand) => {
  const parts: THREE.BufferGeometry[] = [];
  const limb = (pts: number[][], r: number, taper: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const g = new THREE.TubeGeometry(curve, 14, r, 12);
    const p = g.attributes.position, uv = g.attributes.uv, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const t = uv.getX(i), a = uv.getY(i) * Math.PI * 2;
      curve.getPointAt(Math.min(1, t), c);
      const k = (1 - t * taper) * (1 + 0.16 * Math.sin(a * 3 + t * 9) + 0.08 * Math.sin(a * 7 - t * 5)) * (1 + Math.max(0, 0.18 - t) * 3);
      v.fromBufferAttribute(p, i).sub(c).multiplyScalar(k).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
      uv.setXY(i, uv.getY(i) * 2, t * 3);
    }
    g.computeVertexNormals();
    parts.push(g);
  };
  limb([[0, -0.3, 0], [0.18, 0.7, 0.1], [-0.12, 1.5, 0], [0.1, 2.3, 0.1]], 0.4, 0.45);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + rand() * 0.5;
    limb([[0.05, 1.7, 0.05], [Math.cos(a) * 0.7, 2.6, Math.sin(a) * 0.7], [Math.cos(a) * 1.5, 3.7 + rand() * 0.5, Math.sin(a) * 1.5]], 0.17, 0.75);
  }
  return mergeGeometries(parts);
};

export const buildFlora = (
  tex: { sprigs: THREE.Texture; bark: THREE.Texture; barkN: THREE.Texture },
  blooms: { pink: THREE.Mesh[]; orange: THREE.Mesh[] },
  wind: Wind, rand: Rand, heightAt: (x: number, z: number) => number, lite: boolean,
) => {
  const group = new THREE.Group();
  const leaves = (tint: number, amount = 0.05) => sway(new THREE.MeshStandardMaterial({
    map: tex.sprigs, alphaTest: 0.42, side: THREE.DoubleSide, color: tint, roughness: 1, envMapIntensity: 0.55,
  }), wind, amount);

  const layers: Array<Crowd | Carpet> = [];
  const add = (layer: Crowd | Carpet) => { layers.push(layer); group.add(layer.group); };
  const scatter = (levels: Level[], mat: THREE.Material, spots: number[][], shadow = true) => {
    const o = new THREE.Object3D();
    const matrices: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
    for (const [x, z, s, y] of spots) {
      o.position.set(x, y ?? heightAt(x, z), z);
      o.rotation.y = rand() * 6.3;
      o.scale.set(s, s * (0.92 + rand() * 0.16), s);
      o.updateMatrix();
      matrices.push(o.matrix.clone());
      colors.push(new THREE.Color().setHSL(0.12 + rand() * 0.04, 0.25, 0.82 + rand() * 0.14));
    }
    add(new Crowd(levels, mat, matrices, colors, shadow));
  };
  const everywhere = (geometry: THREE.BufferGeometry): Level[] => [{ geometry, upTo: Infinity }];

  // Olive trees
  const olives = [
    [-15, 15, 1.25], [18, 13, 1.3], [-21, 25, 1.5], [22, 27, 1.55], [-14, 33, 1.3], [17.5, 34, 1.35], [-30, 12, 1.4], [31, 13, 1.5],
    [-38, 30, 1.6], [37, 36, 1.5], [-28, -18, 1.3], [29, -22, 1.4], [-31, -44, 1.5], [33, -50, 1.4], [-24, 46, 1.5], [25, 50, 1.5],
  ];
  const crown = [[0, 4.3, 0, 1.9, 1.3], [1.5, 3.9, 0.5, 1.4, 1.1], [-1.4, 4, 0.6, 1.4, 1.1], [0.3, 3.8, -1.5, 1.4, 1.1], [-0.5, 3.7, 1.5, 1.3, 1]];
  scatter([
    { geometry: canopy(rand, crown, lite ? 420 : 1300, 0.74), upTo: 30 },
    { geometry: canopy(rand, crown, 330, 1.3), upTo: Infinity },
  ], leaves(0xb4bf78), olives);
  scatter(everywhere(trunk(rand)), new THREE.MeshStandardMaterial({ map: tex.bark, normalMap: tex.barkN, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.95 }), olives);

  // Cypresses
  const blobs = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    return [0, 0.8 + t * 9.6, 0, 1.15 * Math.sin(Math.PI * (0.22 + t * 0.74)) + 0.08, 0.8];
  });
  scatter([
    { geometry: canopy(rand, blobs, lite ? 500 : 1300, 0.68, 1.5), upTo: 34 },
    { geometry: canopy(rand, blobs, 360, 1.2, 1.5), upTo: Infinity },
  ], leaves(0x5f7a3c, 0.03), [
    [-20, 6, 1.05], [20.5, 5, 1.1], [-25, -4, 1.2], [25, -7, 1.15], [-42, 8, 1.3], [43, 4, 1.25], [-34, -8, 1.2], [36, -12, 1.3],
    [-17, 48, 1.1], [18, 52, 1.1], [-46, -28, 1.3], [47, -34, 1.3], [-50, 22, 1.2], [52, 24, 1.2],
  ]);

  // Clipped hedges along the processional way, with flowers in front
  const clump = [[0, 0.3, 0, 0.75, 0.5], [0, 0.3, 0.9, 0.75, 0.5]];
  const hedge: Level[] = [
    { geometry: canopy(rand, clump, 190, 0.44), upTo: 20 },
    { geometry: canopy(rand, clump, 48, 0.85), upTo: Infinity },
  ];
  const hedgeSpots: number[][] = [];
  for (let z = 7; z < 60; z += 1.5) for (const s of [-1, 1]) hedgeSpots.push([s * 6.1, z, 1, GROUND]);
  scatter(hedge, leaves(0x8fae52, 0.02), hedgeSpots);

  const plant = (meshes: THREE.Mesh[], spots: number[][]) => meshes.forEach((m, k) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.transparent = false;
    mat.alphaTest = 0.4;
    mat.depthWrite = true;
    mat.side = THREE.DoubleSide;
    m.geometry.computeBoundingBox();
    // Scanned plants are detailed, so only the ones near the camera are drawn
    scatter([{ geometry: m.geometry, upTo: 17 }], mat, spots.filter((_, i) => i % meshes.length === k), false);
  });
  const beds: number[][] = [], wild: number[][] = [];
  for (let i = 0; i < (lite ? 120 : 300); i++) beds.push([(rand() < 0.5 ? -1 : 1) * (5 + rand() * 0.45), 6 + rand() * 40, 1.7 + rand() * 1.1, GROUND]);
  for (let i = 0; i < (lite ? 80 : 240); i++) {
    const s = rand() < 0.5 ? -1 : 1;
    wild.push([s * (7.6 + rand() * 18), 4 + rand() * 42, 2 + rand() * 1.6]);
  }
  plant(blooms.pink, beds);
  plant(blooms.orange, wild);

  // Ivy climbing the front columns, and laurel garlands between them
  const vine: THREE.BufferGeometry[] = [], petals: number[][] = [];
  for (const [i, c] of frontColumns.entries()) {
    if (![0, 1, 6, 7].includes(i)) continue;
    const top = i === 0 || i === 7 ? 7.6 : 4.6;
    for (let y = 0; y < top; y += 0.045) {
      for (const phase of [0, 2.4]) {
        const a = y * 1.15 + phase + i, r = 0.93 - y * 0.02;
        const out = new THREE.Vector3(Math.cos(a), 0.45, Math.sin(a));
        const at = new THREE.Vector3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r);
        vine.push(card(rand, at, jitter(rand, out, 1.1), 0.5 + rand() * 0.24));
        if (rand() < 0.07) petals.push([at.x + out.x * 0.12, at.z + out.z * 0.12, 0.75, y]);
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = frontColumns[i], b = frontColumns[i + 1];
    for (let t = 0; t <= 1; t += 0.008) {
      const y = 9.35 - Math.sin(t * Math.PI) * 1.25;
      const at = new THREE.Vector3(THREE.MathUtils.lerp(a.x, b.x, t), y, a.z + 0.95);
      vine.push(card(rand, at, jitter(rand, new THREE.Vector3(0, -0.4, 1), 2), 0.58));
      if (rand() < 0.16) petals.push([at.x, at.z + 0.12, 0.85, y - 0.1]);
    }
  }
  const ivy = new THREE.Mesh(mergeGeometries(vine), leaves(0xa2c25c, 0.008));
  ivy.castShadow = ivy.receiveShadow = true;
  group.add(ivy);

  // Bougainvillea blossoms on the vines, garlands and hedges
  for (let i = 0; i < (lite ? 900 : 2600); i++) {
    petals.push([(rand() < 0.5 ? -1 : 1) * (5.45 + rand() * 1.3), 6.4 + rand() * 53, 0.8 + rand() * 0.5, GROUND + 0.5 + rand() * 0.42]);
  }
  const bract = mergeGeometries([0, 1, 2, 3, 4].map((i) => {
    const g = new THREE.PlaneGeometry(0.07, 0.1, 2, 1).translate(0, 0.055, 0), p = g.attributes.position, c: number[] = [];
    for (let v = 0; v < p.count; v++) {
      const y = p.getY(v), edge = Math.abs(p.getX(v)) / 0.035;
      p.setX(v, p.getX(v) * (y > 0.09 ? 0.15 : y < 0.02 ? 0.3 : 1));
      p.setZ(v, edge * edge * 0.018 + y * 0.35);
      const k = y / 0.11;
      c.push(0.95, 0.5 - k * 0.42, 0.35 + k * 0.12);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    g.rotateX(0.5).rotateY((i * Math.PI * 2) / 5);
    g.computeVertexNormals();
    return g;
  }));
  const bloomMat = sway(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, emissive: 0x3a0414 }), wind, 0.01);
  const blossoms: THREE.Matrix4[] = [];
  const b = new THREE.Object3D();
  for (let i = 0; i < petals.length * 2; i++) {
    const [x, z, s, y] = petals[i >> 1];
    b.position.set(x + (rand() - 0.5) * 0.25, y + (rand() - 0.5) * 0.2, z + (rand() - 0.5) * 0.25);
    b.rotation.set((rand() - 0.2) * 1.9, rand() * 6.3, (rand() - 0.5) * 1.4);
    b.scale.setScalar(s * (0.9 + rand() * 0.7));
    b.updateMatrix();
    blossoms.push(b.matrix.clone());
  }
  add(new Carpet(bract, bloomMat, blossoms, 6, [60, 130]));

  // Grass
  const blade = mergeGeometries([0, 1, 2, 3, 4].map((i) => {
    const g = new THREE.BufferGeometry(), a = i * 1.3, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05, h = 0.22 + (i % 3) * 0.08;
    g.setAttribute("position", new THREE.Float32BufferAttribute([x - 0.012, 0, z, x + 0.012, 0, z, x * 2.6, h, z * 2.6], 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0.2, 0, 1, 0.2, 0, 1, 0.2], 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute([0.045, 0.07, 0.015, 0.045, 0.07, 0.015, 0.34, 0.36, 0.09], 3));
    return g;
  }));
  const tufts = lite ? 9000 : 46000;
  const grassMat = sway(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), wind, 0.25);
  const grass: THREE.Matrix4[] = [];
  const o = new THREE.Object3D();
  for (let i = 0; i < tufts; i++) {
    const s = rand() < 0.5 ? -1 : 1, x = s * (6.9 + Math.pow(rand(), 1.5) * 34), z = 1 + rand() * 54;
    o.position.set(x, heightAt(x, z) - 0.02, z);
    o.rotation.y = rand() * 6.3;
    o.scale.setScalar(0.7 + rand() * 1.1);
    o.updateMatrix();
    grass.push(o.matrix.clone());
  }
  add(new Carpet(blade, grassMat, grass, 7, [10, 52]));
  return { group, update: (eye: THREE.Vector3) => layers.forEach((l) => l.update(eye)) };
};
