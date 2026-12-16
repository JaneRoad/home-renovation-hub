import * as THREE from 'three';
import { K, fridgeLeaves, washerPose, PASSING, prepPosition, dishPosition, slidingLeaves } from './trial-layout.mjs';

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
  const modules = new THREE.Group();
  furniture.add(modules);
  shadow(5.40, 1.23, 2.78, 1.02);
  shadow(4.52, 2.38, 1.02, 2.10);
  shadow(6.26, 2.38, 1.02, 2.10);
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

  const woodTop = mats.walnut;
  const green = mats.pillowSage;
  const orange = mats.pillowTerra;
  const basin = group(modules, 'tap');
  // 600 return, 740 uninterrupted prep, then a 95 drop before the 180 buffer.
  box(modules, K.west, 0.08, K.north, 4.98, 0.89, K.corner, ivory);
  box(modules, 5.38, 0.08, K.north, K.east, 0.89, K.corner, ivory);
  for (const [x0, z0, x1, z1] of [
    [K.west, K.north, 4.89, K.corner], [5.55, K.north, K.east, K.corner],
    [4.89, K.north, 5.55, 1.03], [4.89, 1.43, 5.55, K.corner],
  ]) box(modules, x0, 0.895, z0, x1, 0.94, z1, stone);
  box(basin, 4.89, 0.88, 1.03, 5.55, 0.896, 1.43, steel);
  cyl(basin, K.sink, 0.9, 1.16, 0.04, 0.04, 0.007, black);
  cyl(basin, K.sink, 1.085, 0.99, 0.015, 0.018, 0.29, black);
  box(basin, 5.205, 1.2, 0.98, 5.235, 1.23, 1.21, black);
  const water = new THREE.MeshBasicMaterial({ color: '#65c5dc', transparent: true, opacity: 0.7 });
  const stream = cyl(basin, K.sink, 1.049, 1.19, 0.01, 0.013, 0.30, water);
  for (let i = 0; i < 10; i++) box(modules, 5.58 + i * 0.043, 0.942, 1.02, 5.59 + i * 0.043, 0.962, 1.44, chrome);
  const waste = group(modules, 'cabinet');
  box(waste, 4.99, 0.09, 1.49, 5.37, 0.88, 1.52, wood);
  box(waste, 5.02, 0.16, 1.17, 5.34, 0.57, 1.48, steel);
  box(waste, 5.04, 0.57, 1.19, 5.32, 0.58, 1.46, black);

  box(modules, K.hot, 0.895, K.corner, K.east, 0.94, K.step, stone);
  box(modules, K.hot, 0.08, K.corner, K.east, 0.48, K.step, ivory);
  box(modules, 6.53, 0.49, K.corner, K.east, 0.89, K.step, inside);
  box(modules, 6.09, 0.942, 1.54, 6.51, 0.975, 2.02, woodTop);
  for (const x of [6.19, 6.41]) {
    cyl(modules, x, 0.984, 2.135, 0.092, 0.062, 0.084, ceramic);
    cyl(modules, x, 1.026, 2.135, 0.078, 0.078, 0.005, x < 6.3 ? green : orange);
  }
  const bowls = group(modules, 'drawer');
  box(bowls, K.hot, 0.49, 1.58, 6.05, 0.886, 2.2, wood);
  box(bowls, 6.05, 0.5, 1.59, 6.52, 0.54, 2.19, inside);
  for (const z of [1.74, 2.04]) for (let i = 0; i < 4; i++) cyl(bowls, 6.24, 0.58 + i * 0.032, z, 0.126, 0.08, 0.074, ceramic);

  box(modules, K.hot, 0.08, K.step, K.east, 0.8, K.south, ivory);
  box(modules, K.hot, 0.805, K.step, K.east, 0.845, K.south, stone);
  const hob = group(modules, 'hob');
  box(hob, 6.08, 0.846, K.hob, 6.54, 0.865, K.plate, black);
  const fire = group(hob, 'hob');
  for (const z of K.burners) {
    cyl(hob, 6.31, 0.877, z, 0.106, 0.11, 0.02, steel);
    cyl(fire, 6.31, 0.907, z, 0.123, 0.105, 0.038, water);
    cyl(hob, 6.31, 0.97, z, 0.15, 0.10, 0.08, mats.darkMetal);
    cyl(hob, 6.31, 1.011, z, 0.138, 0.135, 0.005, black);
    for (const sign of [-1, 1]) box(hob, 6.31 + sign * 0.14, 0.99, z - 0.04, 6.31 + sign * 0.185, 1.014, z + 0.04, wood);
  }
  for (const z of [2.305, 2.395]) {
    cyl(modules, 6.52, 0.934, z, 0.036, 0.04, 0.172, steel);
    cyl(modules, 6.52, 1.04, z, 0.021, 0.021, 0.04, brass);
  }
  upper.push(box(modules, 6.29, 1.64, 1.54, 6.61, 2.90, 2.25, ivory),
    box(modules, 6.29, 1.61, 1.57, 6.32, 1.635, 2.22, mats.ledWarm),
    box(modules, 6.39, 1.56, 2.34, 6.61, 2.24, 3.14, black),
    box(modules, 6.17, 2.21, 2.34, 6.61, 2.29, 3.14, black));
  const produce = group(modules, 'prep');
  for (let i = -1; i <= 1; i++) {
    cyl(produce, i * 0.068, 0.033, 0, 0.032, 0.029, 0.125, i === 0 ? orange : green).rotation.x = Math.PI / 2;
  }
  const passing = group(modules, 'passing');
  const ghost = new THREE.MeshStandardMaterial({ color: '#267b74', transparent: true, opacity: 0.48 });
  for (const x of PASSING) {
    cyl(passing, x, 0.026, 2.82, 0.275, 0.275, 0.025, ghost, 32);
    cyl(passing, x, 0.82, 2.82, 0.275, 0.17, 1.32, ghost).scale.z = 0.72;
    cyl(passing, x, 1.61, 2.82, 0.11, 0.11, 0.22, ghost);
  }
  const dish = group(furniture, 'serve');
  cyl(dish, 0, 0, 0, 0.13, 0.109, 0.026, ceramic);
  const food = group(dish, 'serve');
  for (let i = 0; i < 6; i++) cyl(food, Math.cos(i) * 0.06, 0.03, Math.sin(i) * 0.06, 0.033, 0.04, 0.027, i % 2 ? green : orange);

  // Clear landing over a 600 appliance bay. The basket slides after the flap.
  box(modules, K.west, 0.895, K.corner, K.front, 0.94, K.fridge, stone);
  box(modules, K.west, 0.08, 2.19, K.front, 0.89, K.fridge, ivory);
  const machine = group(modules, 'washer');
  box(machine, K.west, 0.08, K.washer, 4.245, 0.89, 2.18, black);
  box(machine, 4.25, 0.79, K.washer, K.front, 0.89, 2.18, steel);
  box(machine, 4.25, 0.04, K.washer, K.front, 0.10, 2.18, black);
  const flap = group(machine, 'washer', 4.77, K.washer);
  flap.position.y = 0.11;
  box(flap, -0.02, 0, 0, 0.02, 0.676, 0.6, steel);
  const basket = group(machine, 'washer');
  box(basket, 4.26, 0.23, 1.61, 4.74, 0.26, 2.15, chrome);
  for (let i = 0; i < 6; i++) cyl(basket, 4.52, 0.382, 1.69 + i * 0.072, 0.125, 0.114, 0.022, ceramic).rotation.x = Math.PI / 2;

  const fridge = group(modules, 'fridge');
  box(fridge, K.west, 0.025, K.fridge, 4.26, 2.08, 3.18, lining);
  for (const z of [2.38, 3.15]) box(fridge, 4.26, 0.03, z, 4.79, 2.08, z + 0.03, steel);
  for (const y of [0.7, 1.14, 1.58, 2.045]) box(fridge, 4.26, y, 2.41, 4.79, y + 0.035, 3.15, steel);
  for (const z of [2.54, 2.78, 3.02]) cyl(fridge, 4.6, 1.234, z, 0.096, 0.064, 0.11, ceramic);
  const leavesDoor = fridgeLeaves(0).map(({ sign, z }) => {
    const leaf = group(fridge, 'fridge', 4.82, z);
    box(leaf, -0.02, 0.71, 0, 0.02, 2.08, sign * 0.387, steel);
    return leaf;
  });
  const freezer = group(modules, 'freezer');
  box(freezer, 4.8, 0.04, 2.39, K.cold, 0.696, 3.17, steel);
  box(freezer, 4.3, 0.1, 2.42, 4.8, 0.5, 3.14, lining);
  return {
    apply(p, west) {
      modules.scale.x = west ? -1 : 1;
      modules.position.x = west ? K.west + K.east : 0;
      slidingLeaves(p.slide).forEach(({ x }, i) => { leaves[i].position.x = x; });
      fridgeLeaves(p.fridge).forEach(({ angle }, i) => { leavesDoor[i].rotation.y = angle; });
      lining.emissiveIntensity = p.fridge * 0.52;
      freezer.position.x = p.freezer * 0.48;
      bowls.position.x = -p.drawer * 0.43;
      waste.position.z = p.cabinet * 0.36;
      const wash = washerPose(p.washer);
      flap.rotation.z = -wash.angle;
      basket.position.x = wash.rack;
      stream.visible = p.tap > 0;
      fire.visible = p.hob > 0;
      passing.visible = !!p.passing;
      produce.position.set(...prepPosition(p.prep));
      // The guided walk starts with the vegetables on the fridge shelf.
      // Clear the open leaves before moving sideways to the landing.
      if (p.fetch !== undefined && p.fetch < 1) {
        const t = p.fetch * 3;
        if (t < 1) produce.position.set(4.60 + t * 0.75, 1.30, 2.78);
        else if (t < 2) produce.position.set(5.35, 1.30, 2.78 - (t - 1) * 0.62);
        else produce.position.set(5.35 - (t - 2) * 0.82, 1.30 - (t - 2) * 0.354, 2.16);
      }
      if (p.pan) produce.position.set(6.28 + p.pan * 0.03, 0.98 + p.pan * 0.04 + Math.sin(p.pan * Math.PI) * 0.19, 1.78 + p.pan * 0.79);
      food.visible = !p.clear;
      dish.position.set(...dishPosition(p, west));
    },
    flow(now) {
      stream.scale.x = 1 + Math.sin(now / 65) * 0.18;
      for (const flame of fire.children) flame.scale.y = 1 + Math.sin(now / 60) * 0.24;
    },
    dispose() { mask.dispose(); },
  };
}
