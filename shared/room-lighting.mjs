import * as THREE from 'three';

export const LIGHT_ROOMS = {
  kitchen: '中厨', dining: '餐厅水吧', living: '横厅', desk: '电竞区', balcony: '阳台',
  entry: '玄关', hall: '过道', bath: '公卫', study: '北次卧', gym: '健身房',
  master: '主卧', ensuite: '主卫',
};

// Light bounds at the centre lines of solid partitions, softer edges at open connections.
// Each source is kept in the scene when off so mode changes never recompile the shaders.
const rigs = {
  kitchen: [[4.13, 0.72, 6.68, 3.55], [[5.40, 2.36, 1.96, 3.1, 3.5], [6.1, 1.53, 1.92, 1.38, 0.60]]],
  dining: [[2.84, 3.32, 6.68, 7.8], [[5.1, 1.81, 5.47, 3.20, 2.05], [3.46, 1.43, 4.93, 1.72, 0.65], [4.7, 2.42, 4.1, 3.0, 1.75]]],
  living: [[2.45, 6.4, 6.68, 12.0], [[4.65, 2.43, 9.65, 4.3, 5.4]]],
  desk: [[0, 7.58, 3.45, 11.95], [[1.65, 2.40, 9.60, 3.8, 3.9]]],
  balcony: [[0, 11.24, 6.68, 13.22], [[3.40, 2.40, 12.15, 4.2, 3.35]]],
  entry: [[1.13, 5.55, 3.22, 7.04], [[2.10, 2.46, 6.28, 3.4, 2.8]]],
  hall: [[6.43, 3.40, 8.43, 5.13], [[7.55, 2.43, 4.15, 3.5, 2.8]]],
  bath: [[6.68, 0.72, 8.43, 3.52], [[7.55, 2.4, 2.3, 3.4, 3.1]]],
  study: [[8.43, 1.72, 11.56, 5.13], [[9.90, 2.45, 3.35, 3.9, 4.1]]],
  gym: [[1.13, 0, 4.13, 3.44], [[2.65, 2.44, 1.80, 3.9, 4.3]]],
  master: [[6.68, 6.98, 10.43, 12.1], [[8.30, 2.43, 10.35, 3.9, 3.9], [9.05, 2.45, 8.05, 3.35, 3.0]]],
  ensuite: [[6.68, 5.13, 10.43, 6.98], [[8.2, 2.45, 6.05, 3.7, 3.2]]],
};

export function lightLevels(altitude, overrides) {
  const auto = THREE.MathUtils.smoothstep(9 - altitude, 0, 11);
  return Object.fromEntries(Object.keys(LIGHT_ROOMS).map(id => [id, overrides[id] ?? auto]));
}

export function fixtureRoom(x, z) {
  if (z > 11.57 && x < 6.68) return 'balcony';
  if (x > 6.68) {
    if (z >= 6.98) return 'master';
    if (z > 5.13) return 'ensuite';
    if (x >= 8.43) return 'study';
    return z > 3.44 ? 'hall' : 'bath';
  }
  if (z < 3.44) return x < 4.13 ? 'gym' : 'kitchen';
  if (z < 7.58) return x < 2.85 ? 'entry' : 'dining';
  return x < 2.95 ? 'desk' : 'living';
}

// Three's unshadowed point lights use radial falloff even through walls. Apply a
// soft spatial mask per fragment (also works on one floor crossing two rooms).
function confineLights(shader, bounds) {
  shader.uniforms.roomBounds = { value: bounds };
  const chunk = THREE.ShaderChunk.lights_fragment_begin.replace(
    'getPointLightInfo( pointLight, geometryPosition, directLight );',
    `{
      getPointLightInfo( pointLight, geometryPosition, directLight );
      vec4 b = roomBounds[ i ];
      vec2 edge = min(planXZ - b.xy, b.zw - planXZ);
      directLight.color *= smoothstep(0.0, 0.21, min(edge.x, edge.y));
    }`,
  );
  shader.fragmentShader = 'uniform vec4 roomBounds[NUM_POINT_LIGHTS];\n' +
    shader.fragmentShader.replace('#include <lights_fragment_begin>',
      'vec2 planXZ = (cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz).xz;\n' + chunk);
}

export function installRoomLights(scene, emissiveMaterials) {
  const lights = [], bounds = [], bulbs = new Map();
  for (const [id, [box, sources]] of Object.entries(rigs)) {
    for (const [x, y, z, distance, power] of sources) {
      const lamp = new THREE.PointLight('#ffdaaa', 0, distance, 1.62);
      lamp.position.set(x, y, z);
      lights.push({ id, lamp, power });
      bounds.push(new THREE.Vector4(...box));
      scene.add(lamp);
    }
  }

  const prepLamp = lights.filter(light => light.id === 'kitchen')[1].lamp;
  const fridgeLamp = new THREE.PointLight('#ecf7ff', 0, 1.0, 1.1);
  fridgeLamp.position.set(4.73, 1.62, 2.76);
  bounds.push(new THREE.Vector4(4.19, 2.25, 6.62, 3.33));
  scene.add(fridgeLamp);

  // Share a single material per bulb style and circuit. Keep appliance LEDs independent.
  scene.updateMatrixWorld();
  scene.traverse(mesh => {
    if (!mesh.material?.isMeshStandardMaterial) return;
    if (emissiveMaterials.includes(mesh.material)) {
      const { x, z } = mesh.getWorldPosition(new THREE.Vector3());
      const id = fixtureRoom(x, z);
      const key = id + mesh.material.uuid;
      if (!bulbs.has(key)) bulbs.set(key, { id, material: mesh.material.clone() });
      mesh.material = bulbs.get(key).material;
    }
    mesh.material.onBeforeCompile = shader => confineLights(shader, bounds);
  });
  return {
    fridgeLamp,
    setWest(west) {
      fridgeLamp.position.x = west ? 6.08 : 4.73;
      prepLamp.position.x = west ? 4.71 : 6.1;
    },
    update(levels) {
      for (const { id, lamp, power } of lights) lamp.intensity = levels[id] * power;
      for (const { id, material } of bulbs.values()) material.emissiveIntensity = 2.2 * levels[id];
    },
  };
}
