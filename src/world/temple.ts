import * as THREE from "three";
import { Batch, block, courses, fluted, palmette, relief, type Rand } from "./build";
import { Crowd } from "./lod";

export interface Materials {
  marble: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
}

// Real Parthenon proportions, in metres. The east front faces +z and the
// temple floor is y = 0.
export const W = 30.9, D = 69.5, H = 10.4, GROUND = -1.65;
const FRONT = -1.25, BACK = -D + 1.25, SIDE = W / 2 - 1.25;
const columnX = Array.from({ length: 8 }, (_, i) => -SIDE + (i * SIDE * 2) / 7);
const columnZ = Array.from({ length: 17 }, (_, i) => FRONT + (i * (BACK - FRONT)) / 16);
export const frontColumns = columnX.map((x) => new THREE.Vector3(x, 0, FRONT));

const meander = (c: CanvasRenderingContext2D) => {
  c.strokeStyle = "#fff";
  c.lineWidth = 11;
  c.beginPath();
  c.moveTo(0, 104);
  c.lineTo(104, 104); c.lineTo(104, 24); c.lineTo(24, 24); c.lineTo(24, 78); c.lineTo(78, 78); c.lineTo(78, 50); c.lineTo(50, 50);
  c.moveTo(104, 104); c.lineTo(128, 104);
  c.stroke();
};

const rosette = (c: CanvasRenderingContext2D) => {
  c.translate(128, 128);
  c.fillStyle = "#777";
  c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fill();
  c.strokeStyle = "#fff";
  c.lineWidth = 9;
  c.beginPath(); c.arc(0, 0, 112, 0, 7); c.stroke();
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    const g = c.createRadialGradient(0, 62, 2, 0, 62, 40);
    g.addColorStop(0, "#fff"); g.addColorStop(1, "#888");
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, 62, 14, 38, 0, 0, 7); c.fill();
  }
  c.fillStyle = "#fff";
  c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill();
};

export const buildTemple = (mat: Materials, rand: Rand) => {
  const group = new THREE.Group();
  const stone = new Batch(), floor = new Batch(), gold = new Batch(), blue = new Batch(), red = new Batch();

  // Three-step platform
  for (let s = 0; s < 3; s++) {
    const grow = s * 0.72, y = -0.275 - s * 0.55, w = W + grow * 2, d = D + grow * 2, z = -D / 2;
    courses(stone, rand, [w, 0.55, 2.6], [0, y, z + d / 2 - 1.3], "x", 1.9);
    courses(stone, rand, [w, 0.55, 2.6], [0, y, z - d / 2 + 1.3], "x", 1.9);
    for (const side of [-1, 1]) {
      courses(stone, rand, [2.6, 0.55, d - 5.2], [side * (w / 2 - 1.3), y, z], "z", 1.9);
    }
  }
  floor.add(block(W - 5.1, 0.3, D - 5.1, 4), [0, -0.152, -D / 2]);

  // Columns
  const spots: Array<[number, number, number]> = [];
  for (const x of columnX) spots.push([x, FRONT, 1], [x, BACK, 1]);
  for (const z of columnZ.slice(1, -1)) spots.push([-SIDE, z, 1], [SIDE, z, 1]);
  for (let i = 0; i < 6; i++) spots.push([-8.6 + i * 3.44, -7.4, 0.9]);
  const shafts: THREE.Matrix4[] = [], tones: THREE.Color[] = [];
  const echinus = new THREE.LatheGeometry(
    [[0.72, 0], [0.76, 0.06], [0.74, 0.09], [0.8, 0.14], [0.95, 0.32], [1.0, 0.42], [0.96, 0.46]].map(([x, y]) => new THREE.Vector2(x, y)), 40,
  );
  spots.forEach(([x, z, s]) => {
    const m = new THREE.Matrix4();
    m.makeRotationY(Math.floor(rand() * 20) * (Math.PI / 10));
    m.scale(new THREE.Vector3(s, 1, s));
    m.setPosition(x, 0, z);
    shafts.push(m);
    tones.push(new THREE.Color().setScalar(0.9 + rand() * 0.12));
    stone.add(echinus, [x, 9.55, z]);
    stone.add(block(2.06, 0.4, 2.06), [x, 10.2, z]);
    for (const y of [9.5, 9.6]) gold.add(new THREE.TorusGeometry(0.765 * s, 0.028, 6, 40), [x, y, z], [Math.PI / 2, 0, 0]);
  });
  const columns = new Crowd([
    { geometry: fluted(9.55, 0.95, 0.74), upTo: 34 },
    { geometry: fluted(9.55, 0.95, 0.74, 3), upTo: Infinity },
  ], mat.marble, shafts, tones, true);
  group.add(columns.group);

  // Entablature: architrave, painted frieze, cornice
  const key = relief(128, 128, meander, 4);
  const shield = relief(256, 256, rosette, 4);
  const keyMat = new THREE.MeshStandardMaterial({
    color: 0xffc25a, metalness: 1, roughness: 0.3, normalMap: key.normal, alphaMap: key.mask, alphaTest: 0.35,
  });
  const shieldMat = new THREE.MeshStandardMaterial({ color: 0xffc25a, metalness: 1, roughness: 0.32, normalMap: shield.normal });
  const shieldGeo = new THREE.CircleGeometry(0.5, 32);
  const shields: THREE.Object3D[] = [];
  const band = (len: number, pos: [number, number, number], ry: number, h = 0.62) => {
    const g = new THREE.PlaneGeometry(len, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * Math.round(len / h));
    const b = new THREE.Mesh(g, keyMat);
    b.position.set(...pos);
    b.rotation.y = ry;
    b.receiveShadow = true;
    group.add(b);
  };
  const runs: Array<{ axis: "x" | "z"; len: number; at: [number, number, number]; out: number; ry: number }> = [
    { axis: "x", len: W - 0.7, at: [0, 0, FRONT], out: 1, ry: 0 },
    { axis: "x", len: W - 0.7, at: [0, 0, BACK], out: -1, ry: Math.PI },
    { axis: "z", len: D - 4.3, at: [-SIDE, 0, -D / 2], out: -1, ry: -Math.PI / 2 },
    { axis: "z", len: D - 4.3, at: [SIDE, 0, -D / 2], out: 1, ry: Math.PI / 2 },
  ];
  for (const { axis, len, at, out, ry } of runs) {
    const thick = 1.8, face = thick / 2;
    const place = (along: number, y: number, outward: number): [number, number, number] =>
      axis === "x" ? [at[0] + along, y, at[2] + out * outward] : [at[0] + out * outward, y, at[2] + along];
    const size = (l: number, h: number, t: number): [number, number, number] => (axis === "x" ? [l, h, t] : [t, h, l]);
    courses(stone, rand, size(len, 1.35, thick), place(0, H + 0.675, 0), axis, 4.1);
    stone.add(block(...size(len + 0.1, 0.12, thick + 0.2)), place(0, H + 1.38, 0));
    red.add(block(...size(len - 0.1, 1.35, thick - 0.16)), place(0, H + 2.1, 0));
    const n = Math.round(len / 2.05);
    for (let i = 0; i <= n; i++) {
      const o = -len / 2 + 0.42 + (i * (len - 0.84)) / n;
      for (let k = -1; k <= 1; k++) blue.add(block(...size(0.2, 1.22, 0.2)), place(o + k * 0.27, H + 2.04, face - 0.04));
      blue.add(block(...size(0.84, 0.13, 0.22)), place(o, H + 2.71, face - 0.03));
      gold.add(block(...size(0.84, 0.07, 0.12)), place(o, H + 1.28, face + 0.04));
      if (i < n) {
        const mid = o + (len - 0.84) / n / 2;
        const disc = new THREE.Object3D();
        disc.position.set(...place(mid, H + 2.08, face - 0.06));
        disc.rotation.y = ry;
        shields.push(disc);
      }
    }
    courses(stone, rand, size(len + 1.2, 0.34, thick + 1.3), place(0, H + 2.95, 0.1), axis, 2.05);
    stone.add(block(...size(len + 1.5, 0.22, thick + 1.6)), place(0, H + 3.22, 0.12));
    gold.add(block(...size(len + 1.56, 0.05, 0.08)), place(0, H + 3.2, face + 0.94));
    band(len, place(0, H + 0.72, face + 0.012), ry);
  }
  const discs = new THREE.InstancedMesh(shieldGeo, shieldMat, shields.length);
  shields.forEach((s, i) => { s.updateMatrix(); discs.setMatrixAt(i, s.matrix); });
  discs.computeBoundingSphere();
  group.add(discs);

  // Pediments and roof
  const base = H + 3.33, rise = 4.1, half = W / 2 + 0.55;
  const slope = Math.atan2(rise, half), slant = Math.hypot(rise, half);
  for (const [z, dir] of [[FRONT, 1], [BACK, -1]] as const) {
    const tri = new THREE.Shape([new THREE.Vector2(-half + 1, 0), new THREE.Vector2(half - 1, 0), new THREE.Vector2(0, rise - 0.3)]);
    const g = new THREE.ShapeGeometry(tri);
    for (let i = 0, uv = g.attributes.uv; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.3, uv.getY(i) * 0.3);
    red.add(g, [0, base, z + dir * 0.15], [0, dir > 0 ? 0 : Math.PI, 0]);
    for (const side of [-1, 1]) {
      const c: [number, number, number] = [side * (half / 2), base + rise / 2 + 0.1, z + dir * 0.55];
      stone.add(block(slant + 0.3, 0.5, 2.1), c, [0, 0, -side * slope]);
      gold.add(block(slant + 0.35, 0.09, 0.1), [c[0], c[1] - 0.2, z + dir * 1.64], [0, 0, -side * slope]);
      gold.add(block(slant + 0.35, 0.06, 0.1), [c[0], c[1] + 0.2, z + dir * 1.64], [0, 0, -side * slope]);
      gold.add(palmette(1.15), [side * (half - 0.25), base + 0.35, z + dir * 1.3]);
    }
    gold.add(palmette(2.3), [0, base + rise + 0.45, z + dir * 1.2]);
  }
  const leaf = palmette(0.42);
  for (const side of [-1, 1]) {
    floor.add(block(slant + 0.5, 0.22, D - 1.5, 2.4), [side * (half / 2), base + rise / 2 + 0.24, -D / 2], [0, 0, -side * slope]);
    for (let z = -3; z > -D + 3; z -= 2.09) gold.add(leaf, [side * (half + 0.18), base + 0.28, z], [0, (side * Math.PI) / 2, 0]);
  }

  // Cella: inner hall with a tall gilded doorway, and a coffered porch ceiling
  const wallX = 9.9, hallFront = -11.2, hallBack = -58;
  for (const side of [-1, 1]) {
    for (let c = 0; c < 9; c++) {
      courses(stone, rand, [0.9, 1.14, hallFront - hallBack], [side * wallX, 0.58 + c * 1.155, (hallFront + hallBack) / 2], "z", 2.4 + (c % 2) * 0.35);
      courses(stone, rand, [wallX - 2.9, 1.14, 0.9], [side * (wallX / 2 + 1.45), 0.58 + c * 1.155, hallFront], "x", 2.2 + (c % 2) * 0.4);
    }
    gold.add(block(0.34, 8.6, 1.15), [side * 2.95, 4.3, hallFront]);
    for (let p = 0; p < 4; p++) {
      const door: [number, number, number] = [side * 3.35, 1.25 + p * 2.05, hallFront + 2.05];
      gold.add(block(0.14, 1.75, 2.3), door);
      gold.add(new THREE.SphereGeometry(0.28, 20, 12), [side * 3.27, door[1], door[2]]);
    }
    band(hallFront - hallBack, [side * (wallX + 0.46), 9.2, (hallFront + hallBack) / 2], (side * Math.PI) / 2, 0.8);
  }
  gold.add(block(6.6, 0.5, 1.2), [0, 8.85, hallFront]);
  stone.add(block(wallX * 2, 1.5, 0.9), [0, 9.85, hallFront]);
  stone.add(block(wallX * 2, 10.4, 0.9), [0, 5.2, -34]);
  floor.add(block(W - 2.5, 0.3, D - 2.5, 3), [0, H + 0.55, -D / 2]);
  for (let x = -12.3; x <= 12.4; x += 2.05) stone.add(block(0.34, 0.42, D - 3, 3), [x, H + 0.2, -D / 2]);
  for (let z = -4.3; z > -D + 3; z -= 2.05) {
    stone.add(block(W - 3.4, 0.4, 0.34, 3), [0, H + 0.19, z]);
    for (const x of [-12.3, 12.3]) gold.add(new THREE.SphereGeometry(0.16, 12, 8), [x + Math.sign(-x) * 1.02, H + 0.36, z + 1.02]);
  }

  // Processional way
  courses(stone, rand, [0.5, 0.34, 62], [-4.6, GROUND + 0.1, 33.5], "z", 2.2);
  courses(stone, rand, [0.5, 0.34, 62], [4.6, GROUND + 0.1, 33.5], "z", 2.2);
  floor.add(block(8.8, 0.3, 62, 3.2), [0, GROUND - 0.05, 33.5]);

  const paint = (color: number) => new THREE.MeshStandardMaterial({
    color, roughness: 0.75, normalMap: mat.marble.normalMap, vertexColors: true,
  });
  group.add(stone.mesh(mat.marble), floor.mesh(mat.floor), gold.mesh(mat.gold), blue.mesh(paint(0x1f4a86)), red.mesh(paint(0x8e2a1c)));
  return { group, update: (eye: THREE.Vector3) => columns.update(eye) };
};
