import * as THREE from 'three';
import { DRAWER_TRAVEL, HINGES, slidingLeaves } from './kitchen-simulation.mjs';

export function buildKitchen({ walls, furniture, box, cyl, cut, mats, upper }) {
  function group(parent, action, x = 0, z = 0) {
    const g = new THREE.Group();
    g.userData.kitchen = action;
    g.position.set(x, 0, z);
    parent.add(g);
    return g;
  }
  const { frameBlack: black, walnut: wood, marbleTop: stone, brass, chrome, ceramic } = mats;
  const ivory = new THREE.MeshStandardMaterial({ color: '#f1e8db', roughness: 0.46 });
  const steel = new THREE.MeshStandardMaterial({ color: '#b5b1a8', roughness: 0.32, metalness: 0.38 });
  const lining = new THREE.MeshStandardMaterial({ color: '#c6c3b8', emissive: '#e0f4ff', emissiveIntensity: 0 });
  const inside = new THREE.MeshStandardMaterial({ color: '#b59274', roughness: 0.68 });
  const led = new THREE.MeshBasicMaterial({ color: '#effaff' });

  // Contact shading with a shared feathered alpha texture, including under the island and chairs.
  const alpha = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < 64 * 64; i++) {
    const edge = Math.min(i % 64, 63 - i % 64, i >> 6, 63 - (i >> 6));
    alpha[4 * i + 3] = 255 * THREE.MathUtils.smoothstep(edge, 0, 13);
  }
  const mask = new THREE.DataTexture(alpha, 64, 64);
  mask.needsUpdate = true;
  mask.magFilter = THREE.LinearFilter;
  const shade = new THREE.MeshBasicMaterial({
    map: mask, color: '#000000', transparent: true, opacity: 0.32, depthWrite: false,
  });
  function shadow(x, z, w, d, y = 0.009) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shade);
    plane.position.set(x, y, z);
    plane.rotation.x = -Math.PI / 2;
    plane.userData.passThrough = true;
    furniture.add(plane);
  }
  shadow(5.40, 1.23, 2.78, 1.02);
  shadow(4.52, 2.30, 1.05, 1.98);
  shadow(6.26, 2.78, 1.05, 1.35);
  shadow(3.21, 4.93, 0.88, 1.72);
  shadow(5.10, 4.95, 1.38, 1.34);
  shadow(5.10, 6.05, 1.28, 1.97);
  for (const x of [4.44, 5.78]) for (const z of [5.77, 6.43]) shadow(x, z, 0.60, 0.62);

  const leaves = slidingLeaves(0).map(({ x, z, width }, i) => {
    const panel = group(walls, 'slide', x, z);
    cut(panel, 0.020, 0.044, -0.006, width - 0.020, 2.548, 0.006, mats.glass, 'interior', { castShadow: false });
    for (const end of [0, width - 0.019]) cut(panel, end, 0.044, -0.011, end + 0.019, 2.55, 0.011, black, 'interior');
    box(panel, 0, 0.016, -0.011, width, 0.042, 0.011, black);
    if (i === 2) box(panel, 0.034, 0.86, 0.014, 0.055, 1.27, 0.047, brass);
    return panel;
  });

  // North prep bench with a recessed basin and a rim made from four sections (non-coplanar clearances ≥ 0.004m).
  box(furniture, 4.21, 0.02, 0.92, 6.56, 0.096, 1.44, mats.walnutDark);
  box(furniture, 4.21, 0.10, 0.924, 5.784, 0.896, 1.474, inside);
  box(furniture, 4.21, 0.90, 0.92, 4.96, 0.945, 1.53, stone);
  box(furniture, 5.70, 0.90, 0.92, 6.59, 0.945, 1.53, stone);
  box(furniture, 4.96, 0.90, 0.92, 5.70, 0.945, 1.00, stone);
  box(furniture, 4.96, 0.90, 1.44, 5.70, 0.945, 1.53, stone);
  for (const x of [4.87, 5.33]) box(furniture, x, 0.108, 1.480, x + 0.452, 0.892, 1.522, ivory);
  const sink = group(furniture, 'tap');
  box(sink, 4.964, 0.901, 1.004, 5.696, 0.910, 1.436, steel);
  cyl(sink, 5.33, 0.914, 1.21, 0.046, 0.046, 0.004, black);
  for (const x of [4.964, 5.680]) box(sink, x, 0.912, 1.004, x + 0.016, 0.950, 1.436, chrome);
  for (const z of [1.004, 1.420]) box(sink, 4.982, 0.912, z, 5.678, 0.950, z + 0.016, chrome);
  const pipe = new THREE.CatmullRomCurve3([
    [5.33, 0.945, 0.97], [5.33, 1.20, 0.97], [5.33, 1.29, 1.08], [5.33, 1.25, 1.20], [5.33, 1.18, 1.21],
  ].map(p => new THREE.Vector3(...p)));
  sink.add(new THREE.Mesh(new THREE.TubeGeometry(pipe, 24, 0.015, 10, false), black));
  cyl(sink, 5.33, 1.18, 1.21, 0.019, 0.019, 0.045, brass);
  box(sink, 5.33, 1.01, 0.96, 5.43, 1.034, 0.98, brass);
  const aqua = new THREE.MeshBasicMaterial({ color: '#88d6eb', transparent: true, opacity: 0.76 });
  const stream = cyl(sink, 5.33, 1.037, 1.21, 0.009, 0.006, 0.244, aqua);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.052, 0.059, 24), aqua);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(5.33, 0.919, 1.21);
  sink.add(ripple);

  // East end of the north bench. Back, side panels and shelf stay put when the door rotates (zero coplanar faces).
  const cupboard = group(furniture, 'cabinet');
  box(cupboard, 5.828, 0.102, 0.924, 6.536, 0.896, 0.952, wood);
  for (const x of [5.79, 6.54]) box(cupboard, x, 0.102, 0.924, x + 0.035, 0.896, 1.490, wood);
  for (const y of [0.106, 0.48]) {
    box(cupboard, 5.828, y, 0.956, 6.536, y + 0.024, 1.486, inside);
    for (const x of [6.01, 6.32]) {
      for (let n = 0; n < 3; n++) cyl(cupboard, x, y + 0.07 + n * 0.033, 1.26, 0.119, 0.071, 0.075, ceramic);
    }
  }
  const door = group(cupboard, 'cabinet', HINGES.cabinet.x, HINGES.cabinet.z);
  box(door, -HINGES.cabinet.width, 0.106, -0.004, 0, 0.894, 0.022, ivory);
  box(door, -0.67, 0.75, 0.025, -0.43, 0.77, 0.050, brass);

  // West low bench. Side ivory cabinets and center drawer bay stay strictly separated (zero Z-fighting on z=3.05/1.53/x=4.21).
  box(furniture, 4.21, 0.02, 1.534, 4.75, 0.098, 3.03, mats.walnutDark);
  box(furniture, 4.216, 0.102, 1.986, 4.802, 0.506, 2.754, wood);
  box(furniture, 4.21, 0.805, 1.53, 4.85, 0.845, 3.06, stone);
  for (const [start, end] of [[1.53, 1.98], [2.76, 3.05]]) {
    box(furniture, 4.212, 0.104, start, 4.842, 0.800, end, ivory);
  }
  box(furniture, 4.810, 0.105, 1.99, 4.842, 0.504, 2.75, ivory);
  const drawer = group(furniture, 'drawer');
  box(drawer, 4.810, 0.515, 1.99, 4.842, 0.798, 2.75, wood);
  box(drawer, 4.846, 0.72, 2.18, 4.876, 0.738, 2.56, brass);
  box(drawer, 4.27, 0.53, 2.002, 4.804, 0.558, 2.738, inside);
  for (const z of [2.006, 2.24, 2.48, 2.718]) box(drawer, 4.274, 0.562, z, 4.802, 0.68, z + 0.015, wood);
  for (const z of [2.12, 2.36, 2.60]) {
    cyl(drawer, 4.61, 0.634, z, 0.082, 0.082, 0.148, z === 2.36 ? mats.pillowSage : ceramic);
    cyl(drawer, 4.61, 0.716, z, 0.084, 0.084, 0.016, wood);
    cyl(drawer, 4.61, 0.735, z, 0.016, 0.019, 0.023, brass);
  }
  const hob = group(furniture, 'hob');
  box(hob, 4.30, 0.849, 2, 4.74, 0.870, 2.74, black);
  const fire = group(hob, 'hob');
  const blue = new THREE.MeshBasicMaterial({
    color: '#4fbdff', toneMapped: false, transparent: true, opacity: 0.78, depthWrite: false,
  });
  for (const z of [2.21, 2.55]) {
    cyl(hob, 4.52, 0.88, z, 0.092, 0.102, 0.021, mats.darkMetal);
    cyl(hob, 4.52, 0.897, z, 0.069, 0.069, 0.014, black);
    cyl(hob, 4.70, 0.886, z, 0.025, 0.028, 0.035, steel);
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 6, 36), blue);
    core.rotation.x = Math.PI / 2;
    core.position.set(4.52, 0.898, z);
    fire.add(core);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      cyl(fire, 4.52 + Math.sin(a) * 0.085, 0.916, z + Math.cos(a) * 0.085, 0.001, 0.011, 0.044, blue, 6, false);
    }
    for (const offset of [-0.12, 0.12]) {
      box(hob, 4.51, 0.868, z + offset - 0.029, 4.53, 0.921, z + offset + 0.029, black);
    }
  }

  // Fridge shell opens west. All outer/inner panels strictly non-overlapping (zero Z-fighting).
  const fridge = group(furniture, 'fridge');
  box(fridge, 6.556, 0.02, 2.32, 6.58, 2.22, 3.22, steel);
  box(fridge, 6.544, 0.074, 2.364, 6.554, 2.166, 3.176, lining);
  for (const z of [2.32, 3.18]) box(fridge, 6.00, 0.02, z, 6.554, 2.22, z + 0.04, steel);
  for (const y of [0.02, 2.17]) box(fridge, 6.00, y, 2.362, 6.554, y + 0.05, 3.178, steel);
  const fridgeDoor = group(fridge, 'fridge', HINGES.fridge.x, HINGES.fridge.z);
  box(fridgeDoor, -0.02, 0.03, -HINGES.fridge.width, 0.018, 2.212, 0, steel);
  box(fridgeDoor, -0.048, 0.78, -0.82, -0.024, 1.66, -0.798, black);
  box(fridgeDoor, 0.022, 0.08, -0.83, 0.036, 2.16, -0.03, lining);
  const lamp = box(fridge, 6.12, 2.142, 2.46, 6.42, 2.166, 3.08, led);
  for (const y of [0.24, 0.61, 0.98, 1.35, 1.72]) {
    box(fridge, 6.136, y, 2.364, 6.542, y + 0.024, 3.176, lining);
    box(fridge, 6.122, y - 0.002, 2.364, 6.134, y + 0.028, 3.176, chrome);
    for (const z of [2.52, 2.72, 2.92]) {
      const color = z === 2.52 ? mats.pillowSage : z === 2.72 ? ceramic : mats.pillowTerra;
      cyl(fridge, 6.28, y + 0.116, z, 0.054, 0.067, 0.184, color);
      cyl(fridge, 6.28, y + 0.227, z, 0.031, 0.05, 0.046, color);
      cyl(fridge, 6.28, y + 0.263, z, 0.032, 0.032, 0.026, brass);
    }
  }
  for (const y of [0.36, 0.96, 1.56]) {
    for (const z of [-0.62, -0.48, -0.34]) {
      const tone = y === 0.96 ? mats.pillowSage : y === 1.56 ? ceramic : mats.pillowTerra;
      cyl(fridgeDoor, 0.085, y + 0.123, z, 0.038, 0.046, 0.19, tone);
      cyl(fridgeDoor, 0.085, y + 0.232, z, 0.032, 0.032, 0.03, brass);
    }
    box(fridgeDoor, 0.038, y, -0.76, 0.136, y + 0.026, -0.10, ivory);
    box(fridgeDoor, 0.138, y, -0.76, 0.150, y + 0.14, -0.10, mats.glass);
  }
  upper.push(box(furniture, 4.21, 1.624, 2.82, 4.52, 1.646, 3.04, mats.ledWarm));

  return {
    apply(p) {
      slidingLeaves(p.slide).forEach(({ x }, i) => { leaves[i].position.x = x; });
      drawer.position.x = p.drawer * DRAWER_TRAVEL;
      door.rotation.y = p.cabinet * HINGES.cabinet.angle;
      fridgeDoor.rotation.y = p.fridge * HINGES.fridge.angle;
      lining.emissiveIntensity = p.fridge * 0.52;
      lamp.visible = p.fridge > 0.05;
      stream.visible = ripple.visible = p.tap > 0;
      fire.visible = p.hob > 0;
    },
    flow(now) {
      ripple.scale.setScalar(0.25 + (now % 720) / 520);
      stream.scale.x = 1 + Math.sin(now / 65) * 0.18;
      for (let i = 0; i < fire.children.length; i++) fire.children[i].scale.y = 1 + Math.sin(i * 12 + now / 60) * 0.35;
    },
    dispose() { mask.dispose(); },
  };
}
