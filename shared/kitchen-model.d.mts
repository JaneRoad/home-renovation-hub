import type { Group, Material, Mesh, Object3D } from 'three';
type Shape = (parent: Object3D, a: number, b: number, c: number, d: number, e: number, f: number, mat: Material) => Mesh;
export function buildKitchen(parts: {
  walls: Group; furniture: Group; box: Shape; cyl: Shape; cut: Shape;
  mats: Record<string, Material>; upper: Mesh[];
}): {
  apply(pose: Record<string, number>, west: boolean): void;
  flow(now: number): void;
  dispose(): void;
};
