import * as THREE from 'three';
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
  for (const b of BATH.people) {
    const x = b.x0 + 0.3;
    box(pair, b.x0, 0.02, b.z0, b.x1, 0.032, b.z1, person);
    cyl(pair, x, 0.86, 5.98, 0.253, 0.17, 1.38, person).scale.z = 0.68;
    cyl(pair, x, 1.65, 5.96, 0.106, 0.116, 0.21, person);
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
