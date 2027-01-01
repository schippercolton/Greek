import * as THREE from "three";

export interface Level { geometry: THREE.BufferGeometry; upTo: number }

/**
 * Many copies of one object, each drawn at the detail its distance deserves.
 * Past the last level's range a copy isn't drawn at all.
 */
export class Crowd {
  readonly group = new THREE.Group();
  private meshes: THREE.InstancedMesh[];
  private matrices: THREE.Matrix4[];
  private colors: THREE.Color[];
  private spots: THREE.Vector3[];
  private levels: Level[];

  constructor(levels: Level[], material: THREE.Material, matrices: THREE.Matrix4[], colors: THREE.Color[], castShadow: boolean) {
    this.levels = levels;
    this.matrices = matrices;
    this.colors = colors;
    this.spots = matrices.map((m) => new THREE.Vector3().setFromMatrixPosition(m));
    this.meshes = levels.map(({ geometry }) => {
      const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      mesh.count = 0;
      colors.forEach((c, i) => mesh.setColorAt(i, c));
      this.group.add(mesh);
      return mesh;
    });
    // Start with everything in full detail: that is what the one shadow render sees
    matrices.forEach((m, i) => this.meshes[0].setMatrixAt(i, m));
    this.meshes[0].count = matrices.length;
    this.meshes[0].computeBoundingSphere();
  }

  update(eye: THREE.Vector3) {
    this.meshes.forEach((m) => { m.count = 0; });
    this.spots.forEach((p, i) => {
      const d = p.distanceTo(eye);
      const level = this.levels.findIndex((l) => d < l.upTo);
      if (level < 0) return;
      const mesh = this.meshes[level];
      mesh.setMatrixAt(mesh.count, this.matrices[i]);
      mesh.setColorAt(mesh.count, this.colors[i]);
      mesh.count++;
    });
    for (const m of this.meshes) {
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      if (m.visible) m.computeBoundingSphere();
    }
  }
}

/** Ground cover in square patches that thin out with distance, then vanish. */
export class Carpet {
  readonly group = new THREE.Group();
  private patches: Array<{ mesh: THREE.InstancedMesh; center: THREE.Vector3; full: number }> = [];
  private fade: [number, number];

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, matrices: THREE.Matrix4[], size: number, fade: [number, number]) {
    this.fade = fade;
    const cells = new Map<string, THREE.Matrix4[]>(), p = new THREE.Vector3();
    for (const m of matrices) {
      p.setFromMatrixPosition(m);
      const key = `${Math.floor(p.x / size)},${Math.floor(p.z / size)}`;
      cells.get(key)?.push(m) ?? cells.set(key, [m]);
    }
    for (const list of cells.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      this.patches.push({ mesh, center: mesh.boundingSphere!.center.clone(), full: list.length });
      this.group.add(mesh);
    }
  }

  update(eye: THREE.Vector3) {
    const [near, far] = this.fade;
    for (const { mesh, center, full } of this.patches) {
      mesh.count = Math.round(full * THREE.MathUtils.clamp((far - center.distanceTo(eye)) / (far - near), 0, 1));
      mesh.visible = mesh.count > 0;
    }
  }
}
