import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { BATH, bathDoor } from './trial-layout.mjs';

export function buildBath({ furniture, box, cyl, mats, pane }) {
  const originalPane = pane.material;
  const trial = new THREE.Group();
  furniture.add(trial);
  const { chrome, walnut, ceramic, frameBlack: dark, glass, brass } = mats;
  function action(mesh, id) {
    mesh.userData.kitchen = id;
    return mesh;
  }
  const water = new THREE.MeshBasicMaterial({ color: '#52acd0', transparent: true, opacity: 0.6 });
  const night = new THREE.MeshBasicMaterial({ color: '#ffcb72' });
  const person = new THREE.MeshStandardMaterial({ color: '#2a867d', transparent: true, opacity: 0.48 });
  const { basin, wc, screen, feet } = BATH;
  box(trial, basin.x0, 0.22, basin.z0, basin.x1, 0.78, basin.z1, walnut);
  box(trial, basin.x0, 0.785, basin.z0, basin.x1, 0.83, basin.z1, mats.marbleTop);
  const strip = action(box(trial, 7.78, 0.20, 5.62, 9.28, 0.22, 5.67, night), 'night');
  const glow = box(trial, 7.79, 0.012, 5.67, 9.27, 0.015, 5.74, night);
  for (const { x0 } of BATH.people) {
    const x = x0 + 0.30;
    box(trial, x - 0.39, 1.07, 5.20, x + 0.39, 1.95, 5.31, walnut);
    box(trial, x - 0.38, 1.08, 5.31, x + 0.38, 1.94, 5.325, mats.mirror);
    box(trial, x - 0.36, 1.94, 5.31, x + 0.36, 1.965, 5.326, mats.ledWarm);
    box(trial, x - 0.245, 0.83, 5.335, x + 0.245, 0.88, 5.64, ceramic);
    box(trial, x - 0.22, 0.88, 5.36, x + 0.22, 0.884, 5.615, chrome);
    cyl(trial, x, 0.93, 5.295, 0.014, 0.02, 0.20, dark);
    box(trial, x - 0.014, 1.01, 5.29, x + 0.014, 1.036, 5.435, dark);
  }
  // Elongated seat, 380 x 680 overall including tank.
  box(trial, wc.x0, 0.03, wc.z0, wc.x1, 0.76, 5.405, ceramic);
  cyl(trial, 7.22, 0.24, 5.625, 0.19, 0.145, 0.42, ceramic, 32).scale.z = 1.34;
  cyl(trial, 7.22, 0.458, 5.625, 0.135, 0.135, 0.012, chrome, 32).scale.z = 1.39;
  const footprint = action(box(trial, feet.x0, 0.018, feet.z0, feet.x1, 0.032, feet.z1, person), 'seat');
  const shoes = [7.11, 7.33].map(x => box(trial, x - 0.06, 0.034, 6.02, x + 0.06, 0.105, 6.27, dark));
  const pair = action(new THREE.Group(), 'pair');
  trial.add(pair);
  const marks = new THREE.MeshBasicMaterial({ color: '#267466', transparent: true, opacity: 0.78 });
  for (const b of BATH.people) {
    const x = b.x0 + 0.3;
    // Keep the whole standing area in the collision model; show only
    // shoe marks on the floor so neither basin is hidden at eye level.
    for (const side of [-1, 1]) {
      const foot = x + side * 0.112;
      const sole = cyl(pair, foot, 0.021, 5.93, 0.054, 0.054, 0.008, marks);
      sole.scale.z = 1.65;
      sole.rotation.y = -side * 0.14;
      cyl(pair, foot - side * 0.016, 0.021, 6.07, 0.04, 0.04, 0.008, marks);
    }
  }
  const door = action(new THREE.Group(), 'bathDoor');
  trial.add(door);
  door.position.set(7.30, 0, 6.95);
  box(door, 0, 0.02, -0.018, 0.82, 2.22, 0.018, mats.frostedGlass);
  box(door, 0.79, 0.02, -0.021, 0.82, 2.22, 0.021, walnut);
  box(door, 0.66, 1, -0.074, 0.775, 1.03, 0.074, brass);
  action(box(trial, screen.x0, 0.025, screen.z0, screen.x1, 2.18, screen.z1, glass), 'screen');
  const panel = action(new THREE.Group(), 'screen');
  trial.add(panel);
  box(panel, 9.352, 0.03, 5.30, 9.368, 2.16, 6.10, glass);
  box(panel, 9.35, 0.03, 6.08, 9.37, 2.16, 6.1, dark);
  box(panel, 9.316, 0.86, 6.015, 9.39, 1.18, 6.035, brass);
  box(trial, 9.35, 0.006, 5.2, 10.22, 0.022, 6.90, mats.marbleTop);
  box(trial, 9.47, 0.023, 5.275, 10.10, 0.031, 5.33, dark);
  for (let i = 0; i < 16; i++) box(trial, 9.48 + i * 0.039, 0.032, 5.277, 9.5 + i * 0.039, 0.036, 5.328, chrome);
  box(trial, 8.70, 1.28, 6.80, 9.16, 1.305, 6.84, brass);
  box(trial, 8.76, 0.7, 6.79, 9.09, 1.31, 6.835, mats.pillowSage);
  // Both selectors are reachable from the dry side, on the south return.
  box(trial, 9.42, 0.93, 6.86, 9.66, 1.08, 6.91, dark);
  action(box(trial, 9.45, 0.96, 6.828, 9.52, 1.04, 6.86, chrome), 'hand');
  action(box(trial, 9.56, 0.96, 6.828, 9.63, 1.04, 6.86, brass), 'rain');
  cyl(trial, 9.98, 1.40, 6.84, 0.013, 0.013, 0.88, chrome);
  const sprayer = action(cyl(trial, 9.98, 1.51, 6.76, 0.054, 0.035, 0.12, dark), 'hand');
  box(trial, 9.776, 2.18, 6.36, 9.804, 2.21, 6.91, chrome);
  action(cyl(trial, 9.79, 2.16, 6.37, 0.15, 0.15, 0.033, dark, 32), 'rain');
  const jets = [];
  for (let i = 0; i < 10; i++) {
    jets.push(cyl(trial, 9.79 + 0.108 * Math.cos(i * 0.63), 1.09, 6.37 + 0.108 * Math.sin(i * 0.63), 0.004, 0.008, 2.10, water, 5));
  }
  const spray = cyl(trial, 9.98, 0.74, 6.62, 0.015, 0.092, 1.42, water, 12);
  spray.rotation.x = 0.18;
  return {
    apply(p, original) {
      trial.visible = !original;
      pane.material = original ? originalPane : mats.frostedGlass;
      pane.rotation.z = original ? 0 : p.window * 0.115;
      door.rotation.y = bathDoor(p.bathDoor).angle;
      panel.position.z = 0.8 * p.screen;
      pair.visible = !!p.pair;
      footprint.visible = !!p.seat;
      for (const shoe of shoes) shoe.visible = !!p.seat;
      strip.visible = glow.visible = !!p.night;
      sprayer.position.y = 1.51 - p.hand * 0.21;
      spray.visible = !!p.hand;
      spray.scale.y = 1 - p.hand * 0.15;
      spray.position.y = 0.74 - p.hand * 0.105;
      for (const jet of jets) jet.visible = !!p.rain;
    },
  };
}

// Public bath, unchanged cabinet, toilet and shower footprints.
export function buildPublicBath({ furniture, box, cyl, mats }) {
  const { chrome, ceramic, walnut, frameBlack: dark, ledWarm, glass, brass } = mats;
  const group = new THREE.Group();
  furniture.add(group);
  const glaze = new THREE.MeshStandardMaterial({ color: '#b6c7c9', roughness: 0.29 });
  const shade = new THREE.MeshStandardMaterial({ color: '#657d83', roughness: 0.37 });
  function tube(points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 8, false), material);
    group.add(tube);
  }
  // Revolve both the outside and the recessed inner face, leaving a rolled lip.
  function bowl(x, z, rx, rz, profile, material) {
    const shape = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(shape, 40), material);
    mesh.position.set(x, 0, z);
    mesh.scale.set(rx, 1, rz);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  function bottle(x, bottom, z, h, material) {
    cyl(group, x, bottom + h / 2, z, 0.031, 0.037, h, material);
    cyl(group, x, bottom + h + 0.014, z, 0.014, 0.014, 0.028, dark);
    box(group, x - 0.036, bottom + h + 0.026, z - 0.008, x + 0.01, bottom + h + 0.035, z + 0.008, dark);
  }

  box(group, 6.76, 0.42, 2.60, 7.21, 0.778, 3.36, walnut);
  box(group, 7.21, 0.61, 2.61, 7.214, 0.622, 3.35, mats.walnutDark);
  box(group, 6.76, 0.782, 2.60, 7.21, 0.820, 3.36, mats.marbleTop);
  bowl(7.01, 2.98, 0.15, 0.24, [[0.69, 0.82], [0.96, 0.88], [1, 0.912], [0.99, 0.925],
    [0.91, 0.925], [0.85, 0.89], [0.67, 0.856], [0.35, 0.841], [0, 0.836]], ceramic);
  cyl(group, 7.01, 0.842, 2.98, 0.023, 0.025, 0.009, chrome);
  tube([[6.824, 0.82, 2.98], [6.824, 1.045, 2.98], [6.85, 1.09, 2.98],
    [6.96, 1.09, 2.98], [6.98, 1.048, 2.98]], 0.014, dark);
  cyl(group, 6.824, 0.862, 2.98, 0.023, 0.023, 0.085, dark);
  box(group, 6.814, 0.895, 2.96, 6.834, 0.906, 3.058, brass);
  bottle(6.95, 0.821, 3.285, 0.135, mats.pillowSage);
  box(group, 6.75, 0.96, 2.62, 6.804, 1.80, 3.34, glaze);
  box(group, 6.805, 0.98, 2.64, 6.812, 1.78, 3.32, mats.mirror);
  const mirror = new Reflector(new THREE.PlaneGeometry(0.68, 0.80), {
    textureWidth: 320, textureHeight: 320, multisample: 0, color: 0xbac3c7, clipBias: 0.002,
  });
  mirror.rotation.y = Math.PI / 2;
  mirror.position.set(6.814, 1.38, 2.98);
  group.add(mirror);
  box(group, 6.813, 1.78, 2.62, 6.836, 1.81, 3.34, ledWarm);

  // Tank, flush button, tapered pedestal, seat ring and raised lid.
  const porcelain = new THREE.MeshStandardMaterial({ color: '#d8dedc', roughness: 0.25 });
  box(group, 6.78, 0.04, 1.78, 6.91, 0.75, 2.16, porcelain);
  box(group, 6.78, 0.752, 1.78, 6.917, 0.774, 2.16, ceramic);
  cyl(group, 6.843, 0.777, 1.97, 0.029, 0.029, 0.006, chrome);
  bowl(7.165, 1.97, 0.265, 0.188, [[0.64, 0.015], [0.59, 0.18], [0.92, 0.28], [1, 0.365],
    [0.99, 0.40], [0.74, 0.40], [0.63, 0.32], [0.42, 0.25], [0, 0.245]], ceramic);
  cyl(group, 7.165, 0.293, 1.97, 0.098, 0.09, 0.01, shade).scale.x = 1.5;
  bowl(7.165, 1.97, 0.26, 0.187, [[0.73, 0.408], [0.99, 0.408], [1, 0.427], [0.97, 0.44],
    [0.75, 0.44], [0.71, 0.43], [0.73, 0.408]], glaze);
  const lid = cyl(group, 6.947, 0.672, 1.97, 0.178, 0.178, 0.025, porcelain, 40);
  lid.scale.x = 1.34;
  lid.rotation.z = Math.PI / 2 + 0.06;
  const rim = cyl(group, 6.96, 0.672, 1.97, 0.152, 0.152, 0.005, ceramic, 40);
  rim.scale.x = 1.34;
  rim.rotation.z = lid.rotation.z;
  for (const z of [1.87, 2.07]) {
    cyl(group, 6.976, 0.765, z, 0.013, 0.013, 0.012, glaze).rotation.z = Math.PI / 2;
  }
  cyl(group, 6.962, 0.44, 1.97, 0.018, 0.018, 0.25, chrome).rotation.x = Math.PI / 2;

  box(group, 7.44, 0.04, 0.92, 7.49, 2.15, 1.64, glass, { castShadow: false });
  box(group, 7.45, 0.035, 1.624, 7.476, 2.15, 1.64, dark);
  box(group, 7.76, 0.016, 1.07, 8.13, 0.025, 1.12, mats.darkMetal);
  for (let i = 0; i < 9; i++) {
    const x = 7.78 + i * 0.04;
    box(group, x, 0.025, 1.073, x + 0.01, 0.027, 1.117, chrome);
  }
  // Mount the shelf on the glass return, clear of the entry.
  box(group, 7.49, 0.50, 0.93, 7.75, 0.524, 1.055, dark);
  bottle(7.56, 0.524, 0.99, 0.19, mats.pillowSage);
  bottle(7.68, 0.524, 0.99, 0.145, brass);
  cyl(group, 7.91, 2.10, 1.32, 0.128, 0.128, 0.027, dark, 32);
  cyl(group, 7.91, 2.084, 1.32, 0.113, 0.113, 0.006, chrome, 32);
  tube([[8.18, 1.04, 1.32], [8.18, 2.06, 1.32], [8.15, 2.14, 1.32],
    [7.93, 2.14, 1.32], [7.91, 2.11, 1.32]], 0.013, dark);
  for (const y of [1.07, 1.94]) box(group, 8.18, y, 1.305, 8.24, y + 0.03, 1.335, chrome);
  cyl(group, 8.176, 1.04, 1.32, 0.035, 0.035, 0.33, dark).rotation.x = Math.PI / 2;
  for (const z of [1.19, 1.45]) {
    cyl(group, 8.176, 1.04, z, 0.039, 0.039, 0.051, chrome).rotation.x = Math.PI / 2;
    box(group, 8.134, 1.04, z - 0.005, 8.15, 1.055, z + 0.005, brass);
  }
  box(group, 8.155, 1.40, 1.30, 8.197, 1.44, 1.515, dark);
  cyl(group, 8.169, 1.458, 1.505, 0.019, 0.014, 0.224, chrome);
  const handset = cyl(group, 8.161, 1.593, 1.505, 0.06, 0.058, 0.028, dark, 28);
  const aim = new THREE.Vector3(-0.78, -0.29, 0.56).normalize();
  handset.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
  const rose = cyl(group, 0, 0, 0, 0.051, 0.051, 0.006, glaze, 28);
  rose.quaternion.copy(handset.quaternion);
  rose.position.copy(handset.position).addScaledVector(aim, 0.017);
  const jets = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.003, 0.003, 0.004, 6), dark, 18);
  for (let i = 0; i < jets.count; i++) {
    const radius = i < 6 ? 0.019 : 0.038;
    const angle = i * Math.PI / (i < 6 ? 3 : 6);
    jets.setMatrixAt(i, new THREE.Matrix4().makeTranslation(radius * Math.sin(angle), 0.004, radius * Math.cos(angle)));
  }
  rose.add(jets);
  tube([[8.176, 1.02, 1.23], [8.15, 0.63, 1.25], [8.144, 0.51, 1.38],
    [8.146, 0.63, 1.49], [8.169, 1.36, 1.505]], 0.009, mats.darkMetal);
  return mirror;
}
