import type * as THREE from 'three';

export interface PbrTexturePair {
  map: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
}

export interface PbrTextureLibrary {
  textures: {
    tileLight: PbrTexturePair;
    tileBath: PbrTexturePair;
    walnutPlank: PbrTexturePair;
    walnutFluted: PbrTexturePair;
    linenFabric: PbrTexturePair;
    gymRubber: PbrTexturePair;
    plasterWall: PbrTexturePair;
  };
  cloneRepeat: (pair: PbrTexturePair, rx: number, ry: number) => PbrTexturePair;
  dispose: () => void;
  hasCanvasTextures: boolean;
}

export const PBR_TEXTURE_KEYS: readonly string[];
export function createPbrTextureLibrary(opts?: { maxAnisotropy?: number; size?: number }): PbrTextureLibrary;
