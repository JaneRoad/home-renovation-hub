import type { MeshStandardMaterial, PointLight, Scene } from 'three';

export const LIGHT_ROOMS: Readonly<Record<string, string>>;
export function lightLevels(altitude: number, overrides: Record<string, number>): Record<string, number>;
export function fixtureRoom(x: number, z: number): string;
export function installRoomLights(scene: Scene, emissiveMaterials: MeshStandardMaterial[]): {
  fridgeLamp: PointLight;
  setWest: (west: boolean) => void;
  update: (levels: Record<string, number>) => void;
};
