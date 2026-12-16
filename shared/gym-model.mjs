import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
import { gymPose } from './trial-layout.mjs';

// Local illustration textures, shared by the walk and overhead model.
export function display(kind) {
  const portrait = kind === 'stretch';
  const canvas = document.createElement('canvas');
  canvas.width = portrait ? 320 : 640;
  canvas.height = portrait ? 520 : 360;
  const c = canvas.getContext('2d');
  const bg = c.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, portrait ? '#1e4243' : '#17263f');
  bg.addColorStop(1, portrait ? '#376b67' : '#b78281');
  c.fillStyle = bg;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#ffd598';
  c.beginPath();
  c.arc(portrait ? 158 : 429, portrait ? 167 : 131, portrait ? 24 : 49, 0, Math.PI * 2);
  c.fill();
  if (portrait) {
    c.fillStyle = '#fff';
    c.font = 'bold 30px sans-serif';
    c.fillText('侧弓步伸展', 24, 56);
    c.font = '22px monospace';
    c.fillText('03 / 08     00:30', 24, 96);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 24;
    c.strokeStyle = '#ffc383';
    c.stroke(new Path2D('M45 365 L78 274 L171 286 L274 365 M171 286 L155 211 M45 192 L155 211 L272 169'));
    c.fillStyle = '#abdfd5';
    c.fillRect(24, 390, 272, 8);
    c.fillRect(24, 465, 100, 6);
  } else {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ['#846781', '#534e72', '#303d55', '#162939'][i];
      c.beginPath();
      c.moveTo(0, 360);
      for (let x = 0; x <= 640; x += 40) c.lineTo(x, 165 + i * 46 + 45 * Math.sin(x / 102 + i) + 12 * Math.sin(x / 22));
      c.lineTo(640, 360);
      c.fill();
    }
    if (kind !== 'landscape') {
      c.fillStyle = '#132439df';
      c.fillRect(36, 34, 298, 282);
      c.fillStyle = '#eee';
      c.font = 'bold 22px sans-serif';
      c.fillText(kind, 62, 79);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 3 ? '#7caaa9' : '#ffc88b';
        c.fillRect(62, 110 + i * 26, 95 + 115 * Math.abs(Math.sin(i * 7)), 8);
      }
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, toneMapped: false });
}

export function buildGym(parent, mats, box, cyl) {
  const fixed = new THREE.Group();
  const { frameBlack: steel, chrome, walnut, ceramic, ledWarm, brass } = mats;
  const finish = (color, roughness = 0.68) => new THREE.MeshStandardMaterial({ color, roughness });
  const rubber = finish('#282a2b'), leather = finish('#a46140', 0.42);
  const mint = finish('#63a499'), ochre = finish('#df962f'), red = finish('#b94c39');
  function bar(g, x, y, z, r, length, mat, sides = 18) {
    cyl(g, x, y, z, r, r, length, mat, sides).rotation.z = Math.PI / 2;
  }
  function plate(x, y, z, r, color) {
    bar(fixed, x, y, z, r, 0.044, rubber, 32);
    bar(fixed, x, y, z, r * 0.80, 0.047, color, 32);
    bar(fixed, x, y, z, r * 0.67, 0.049, rubber, 32);
    bar(fixed, x, y, z, 0.046, 0.052, chrome);
  }
  for (const side of [-1, 1]) {
    const x = 2.68 + side * 0.51;
    for (const z of [0.47, 1.42]) {
      box(fixed, x - 0.04, 0.02, z - 0.04, x + 0.04, 2.14, z + 0.04, steel);
      box(fixed, x - 0.053, 0.01, z - 0.051, x + 0.053, 0.08, z + 0.051, rubber);
      for (let j = 0; j < 18; j++) {
        cyl(fixed, x, 0.4 + j * 0.085, z + 0.041, 0.011, 0.011, 0.004, mats.darkMetal, 8).rotation.x = Math.PI / 2;
      }
    }
    for (const y of [0.065, 0.60, 2.08]) box(fixed, x - 0.028, y, 0.50, x + 0.028, y + 0.055, 1.39, steel);
    box(fixed, x - 0.033, 0.655, 0.56, x + 0.033, 0.68, 1.35, leather);
    box(fixed, x - 0.043, 0.88, 1.27, x + 0.043, 0.93, 1.46, ochre);
    box(fixed, x - 0.043, 0.93, 1.27, x + 0.043, 0.97, 1.29, ochre);
    bar(fixed, 2.68 + side * 0.69, 0.95, 1.32, 0.027, 0.29, chrome);
    plate(2.68 + side * 0.67, 0.95, 1.32, 0.20, red);
    for (const [i, color] of [mint, ochre, red].entries()) {
      const y = 0.34 + i * 0.44;
      bar(fixed, x + side * 0.15, y, 0.63, 0.025, 0.25, chrome);
      box(fixed, x - 0.02, y - 0.03, 0.49, x + 0.02, y + 0.03, 0.66, steel);
      for (const d of [0.10, 0.17]) plate(x + side * d, y, 0.63, 0.20 - 0.034 * i, color);
    }
  }
  bar(fixed, 2.68, 0.95, 1.32, 0.017, 1.68, chrome);
  bar(fixed, 2.68, 2.09, 1.41, 0.024, 1.04, steel);
  box(fixed, 2.17, 2.054, 0.43, 3.19, 2.14, 0.51, steel);
  // A wheeled peg panel shares the footprint of the two-tier weight cart.
  box(fixed, 1.36, 0.10, 2.02, 1.39, 1.98, 3.12, walnut);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 9; j++) {
    bar(fixed, 1.391, 0.91 + j * 0.12, 2.07 + i * 0.10, 0.011, 0.006, rubber, 8);
  }
  for (const [i, color] of [mint, ochre, red].entries()) {
    const z = 2.16 + 0.18 * i;
    bar(fixed, 1.45, 1.74, z, 0.019, 0.12, brass);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.067, 0.009, 6, 36), color);
    loop.rotation.y = Math.PI / 2;
    loop.position.set(1.46, 1.48, z);
    loop.scale.y = 4.1;
    fixed.add(loop);
  }
  for (const z of [2.07, 3.07]) {
    box(fixed, 1.51, 0.08, z - 0.025, 1.57, 0.72, z + 0.025, steel);
    for (const x of [1.41, 1.70]) bar(fixed, x, 0.055, z, 0.045, 0.037, rubber);
    box(fixed, 1.36, 0.085, z - 0.025, 1.75, 0.14, z + 0.025, steel);
  }
  for (const y of [0.31, 0.65]) {
    box(fixed, 1.39, y - 0.04, 2.02, 1.75, y, 3.12, steel);
    for (let j = 0; j < 4; j++) {
      const z = 2.18 + j * 0.26, r = (y < 0.5 ? 0.095 : 0.066) + (j > 1 ? 0.012 : 0);
      bar(fixed, 1.59, y + r, z, 0.017, 0.26, chrome);
      for (const x of [1.48, 1.70]) bar(fixed, x, y + r, z, r, 0.078, rubber, 6);
      bar(fixed, 1.74, y + r, z, r * 0.56, 0.009, y < 0.5 ? ochre : mint, 6);
    }
  }
  box(fixed, 1.39, 1.14, 2.68, 1.60, 1.17, 3.08, walnut);
  cyl(fixed, 1.5, 1.30, 2.77, 0.04, 0.04, 0.26, mint);
  cyl(fixed, 1.5, 1.45, 2.77, 0.03, 0.03, 0.04, steel);
  box(fixed, 1.42, 1.17, 2.86, 1.61, 1.24, 3.04, mats.pillowCream);
  box(fixed, 1.58, 0.95, 2.86, 1.61, 1.21, 3.04, mats.pillowCream);

  // Removable mirror panels with edge lighting. Leave the window wall bare.
  const mirror = new THREE.Group();
  parent.add(mirror);
  // The three leaves share one planar pass. A backing remains for the
  // cutaway, while the live reflection only runs near this wall in first person.
  const reflection = new Reflector(new THREE.PlaneGeometry(2.03, 2.09), {
    textureWidth: 512, textureHeight: 512, multisample: 0, color: 0xbac3c7, clipBias: 0.002,
  });
  reflection.rotation.y = -Math.PI / 2;
  reflection.position.set(4.009, 1.175, 1.615);
  mirror.add(reflection);
  box(mirror, 4.011, 0.13, 0.60, 4.046, 2.22, 2.63, mats.mirror);
  for (const z of [1.275, 1.955]) box(mirror, 4.005, 0.13, z, 4.011, 2.22, z + 0.005, chrome);
  for (const z of [0.58, 2.63]) {
    box(mirror, 4.001, 0.12, z, 4.05, 2.24, z + 0.02, ledWarm);
  }
  box(mirror, 4.006, 2.22, 0.60, 4.05, 2.24, 2.63, ledWarm);
  box(mirror, 4.005, 0.11, 0.58, 4.05, 0.13, 2.65, chrome);
  for (let z = 0.84; z < 3.27; z += 0.62) box(fixed, 1.32, 0.006, z, 4.05, 0.009, z + 0.005, steel);
  for (let x = 1.77; x < 4.05; x += 0.62) box(fixed, x, 0.006, 0.2, x + 0.005, 0.009, 3.27, steel);

  const bench = new THREE.Group(), screen = new THREE.Group();
  parent.add(bench, screen);
  for (const z of [-0.43, 0.43]) {
    box(bench, -0.19, 0.02, z - 0.03, 0.19, 0.074, z + 0.03, rubber);
    box(bench, -0.03, 0.07, z - 0.022, 0.03, 0.33, z + 0.022, steel);
  }
  box(bench, -0.04, 0.23, -0.5, 0.04, 0.28, 0.48, steel);
  for (let z = -0.45; z < 0; z += 0.08) box(bench, -0.055, 0.28, z, 0.055, 0.32, z + 0.02, chrome);
  bar(bench, 0, 0.34, 0.21, 0.047, 0.22, ochre);
  box(bench, -0.155, 0.35, -0.55, 0.155, 0.44, 0.19, leather);
  box(bench, -0.14, 0.35, 0.22, 0.14, 0.44, 0.55, leather);
  const mat = box(parent, 0, 0.012, 1.93, 1, 0.022, 2.53, mint);
  const roll = cyl(parent, 1.87, 0.074, 2.23, 0.06, 0.06, 0.6, mint);
  roll.rotation.x = Math.PI / 2;
  for (const dx of [-0.094, 0.094]) for (const dz of [-0.093, 0.093]) {
    const x = 3.84 + dx, z = 2.15 + dz;
    bar(fixed, x, 0.043, z, 0.038, 0.034, rubber);
    bar(fixed, x, 0.043, z, 0.015, 0.043, chrome);
    box(fixed, x - 0.012, 0.08, z - 0.01, x + 0.012, 0.10, z + 0.01, steel);
  }
  cyl(fixed, 3.84, 0.12, 2.15, 0.147, 0.15, 0.042, ceramic, 32);
  cyl(fixed, 3.84, 0.153, 2.15, 0.035, 0.045, 0.025, chrome);
  cyl(fixed, 3.84, 0.69, 2.15, 0.017, 0.022, 1.10, chrome);
  screen.position.set(3.84, 1.24, 2.15);
  // Pivot, bracket, housing and pixels in increasing local Z. The post
  // stays behind the entire housing for both swivel extremes.
  bar(screen, 0, 0, 0, 0.033, 0.082, steel);
  box(screen, -0.044, -0.065, 0.021, 0.044, 0.065, 0.055, chrome);
  box(screen, -0.17, -0.28, 0.055, 0.17, 0.28, 0.089, ceramic);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.52), display('stretch'));
  face.position.z = 0.091;
  screen.add(face);

  // Batch repeated parts by material so the peg holes and weights cost
  // one draw per finish, not one per component.
  const batches = new Map();
  for (const mesh of fixed.children) {
    if (!batches.has(mesh.material)) batches.set(mesh.material, []);
    mesh.updateMatrix();
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    geometry.applyMatrix4(mesh.matrix);
    batches.get(mesh.material).push(geometry);
    mesh.geometry.dispose();
  }
  for (const [material, parts] of batches) {
    const merged = mergeGeometries(parts);
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
  return {
    mirror, reflection,
    apply(value) {
      const g = gymPose(value);
      bench.position.set(g.x, 0, g.z);
      bench.rotation.y = g.angle;
      screen.rotation.y = g.swivel;
      mat.scale.x = g.roll - 1.81;
      mat.position.x = (1.81 + g.roll) / 2;
      roll.position.x = g.roll;
      roll.scale.x = roll.scale.z = 1 - g.mat * 0.84;
      roll.position.y = 0.022 + 0.06 * roll.scale.x;
    },
  };
}
