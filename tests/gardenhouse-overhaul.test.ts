import { describe, expect, it } from 'vitest';
import { createPbrTextureLibrary, PBR_TEXTURE_KEYS } from '../shared/pbr-textures.mjs';
import {
  BLUEPRINT_SPEC,
  COLLISION_WALLS,
  FLOOR_ZONES,
  SOFA_BED_OPEN_BOX,
  WALK_WAYPOINTS,
  computeLightingProfile,
  createBlueprintSvgElement,
  isPointInsideFloorZones,
  resolveWalkMovement,
} from '../shared/floorplan-geometry.mjs';
import { FLOORPLAN_3D_VIEWS, INTERIOR_CAMERA_VIEWS, mountFloorPlan3D } from '../shared/floorplan3d-engine.mjs';

/** Minimal lightweight SVG DOM mock for Node unit testing createBlueprintSvgElement */
function createMockSvgDocument() {
  const nodes: Array<{ tag: string; attrs: Record<string, string>; textContent: string; children: unknown[] }> = [];
  function makeNode(tag: string) {
    const node = {
      tag,
      attrs: {} as Record<string, string>,
      textContent: '',
      children: [] as unknown[],
      setAttribute(k: string, v: string) {
        this.attrs[k] = v;
      },
      appendChild(child: unknown) {
        this.children.push(child);
        return child;
      },
    };
    nodes.push(node);
    return node;
  }
  return {
    doc: {
      createElementNS(_ns: string, tag: string) {
        return makeNode(tag);
      },
    } as unknown as Document,
    nodes,
  };
}

describe('PBR 程序化材质库（Node 安全降级）', () => {
  it('在无浏览器 DOM 的 Node 单测环境下不抛错，提供完整键位与安全 dispose()', () => {
    expect(PBR_TEXTURE_KEYS).toEqual([
      'tileLight',
      'tileBath',
      'walnutPlank',
      'walnutFluted',
      'linenFabric',
      'gymRubber',
      'plasterWall',
    ]);
    const lib = createPbrTextureLibrary({ size: 256, maxAnisotropy: 4 });
    expect(lib.hasCanvasTextures).toBe(false);
    for (const key of PBR_TEXTURE_KEYS) {
      expect(lib.textures[key as keyof typeof lib.textures]).toEqual({ map: null, bumpMap: null });
    }
    expect(lib.cloneRepeat(lib.textures.tileLight, 2, 2)).toEqual({ map: null, bumpMap: null });
    expect(() => lib.dispose()).not.toThrow();
  });
});

describe('全天候日夜光影曲线（06:00 – 21:00）与 3500K 暖灯联动', () => {
  it('3D 日间（10:30）启用纯净画室白底，19:00 暮色自动点亮室内 3500K 暖灯并切暮色穹顶', () => {
    const day3d = computeLightingProfile(10.5, '3d');
    expect(day3d.phase).toBe('day');
    expect(day3d.useStudioBackdrop).toBe(true);
    expect(day3d.sunIntensity).toBeGreaterThan(1.7);
    expect(day3d.lampFactor).toBeLessThan(0.2);

    const duskInterior = computeLightingProfile(19.0, 'interior');
    expect(duskInterior.phase).toBe('dusk');
    expect(duskInterior.useStudioBackdrop).toBe(false);
    expect(duskInterior.lampFactor).toBeGreaterThan(0.85);
    expect(duskInterior.pointLightIntensity).toBeGreaterThan(1.2);
    expect(duskInterior.emissiveBoost).toBeGreaterThan(2.0);
    expect(duskInterior.hemiIntensity).toBeGreaterThanOrEqual(0.75);
    expect(duskInterior.ambientIntensity).toBeGreaterThanOrEqual(0.30);

    const nightWalk = computeLightingProfile(20.5, 'walk');
    expect(nightWalk.phase).toBe('night');
    expect(nightWalk.lampFactor).toBe(1.0);
    expect(nightWalk.exposure).toBeGreaterThan(0.9);

    const dawn = computeLightingProfile(6.5, 'interior');
    expect(dawn.phase).toBe('dawn');
    expect(dawn.lampFactor).toBeGreaterThan(0.3);
  });
});

describe('Walk 第一人称漫游碰撞检测、门洞通行与 10 大直达锚点', () => {
  it('全部 10 个直达房间锚点均位于合法室内净空区域且不与实心墙重叠', () => {
    expect(WALK_WAYPOINTS).toHaveLength(10);
    for (const wp of WALK_WAYPOINTS) {
      expect(isPointInsideFloorZones(wp.x, wp.z), wp.id).toBe(true);
      const stay = resolveWalkMovement({ x: wp.x, z: wp.z }, 0.01, 0.01);
      expect(stay.x).toBeCloseTo(wp.x + 0.01, 2);
    }
  });

  it('实心外墙与内墙严格拦截穿墙，撞墙时沿墙面切线顺滑滑行', () => {
    expect(COLLISION_WALLS.length).toBeGreaterThan(25);
    expect(FLOOR_ZONES).toHaveLength(12);

    // 尝试穿透最西侧卧室 D 外墙（x=0）并同时向南滑动
    const westPush = resolveWalkMovement({ x: 0.45, z: 9.0 }, -1.2, 0.6);
    expect(westPush.hitX).toBe(true);
    expect(westPush.x).toBeGreaterThanOrEqual(0.35);
    expect(westPush.z).toBeGreaterThan(9.4); // 沿墙顺滑向南移动

    // 尝试穿透客厅东墙电视墙实体段（x=6.62, z=9.50）进入主卧睡眠区
    const tvWallPush = resolveWalkMovement({ x: 6.20, z: 9.50 }, 1.2, 0);
    expect(tvWallPush.hitX).toBe(true);
    expect(tvWallPush.x).toBeLessThan(6.48);
  });

  it('所有门洞（中厨三联动、卧室 A、卧室 B、主卧门、主卫门）均畅通步入', () => {
    // 从餐厅步入中厨（x=5.0, z=3.9 -> z=2.8）
    const intoKitchen = resolveWalkMovement({ x: 5.0, z: 3.9 }, 0, -1.1);
    expect(intoKitchen.z).toBeLessThan(3.0);

    // 从过道经主卧门洞（z=7.50）步入主卧更衣区（x=6.2 -> x=7.3）
    const intoMaster = resolveWalkMovement({ x: 6.2, z: 7.50 }, 1.1, 0);
    expect(intoMaster.x).toBeGreaterThan(7.1);

    // 从主卧更衣区经主卫门洞（x=7.76）步入主卫（z=7.4 -> z=6.4）
    const intoMasterBath = resolveWalkMovement({ x: 7.76, z: 7.4 }, 0, -1.0);
    expect(intoMasterBath.z).toBeLessThan(6.6);

    // 从东北过道经卧室 B 西南门洞（z=4.02）步入卧室 B（x=8.0 -> x=9.1）
    const intoBedroomB = resolveWalkMovement({ x: 8.0, z: 4.02 }, 1.1, 0);
    expect(intoBedroomB.x).toBeGreaterThan(8.9);

    // 隐藏轨道移门闭合时阻挡客厅与卧室 D 穿行，敞开时畅通
    const openHall = resolveWalkMovement({ x: 2.5, z: 9.5 }, 1.0, 0, { glassDoorClosed: false });
    expect(openHall.x).toBeGreaterThan(3.3);
    const closedHall = resolveWalkMovement({ x: 2.5, z: 9.5 }, 1.0, 0, { glassDoorClosed: true });
    expect(closedHall.hitX).toBe(true);
    expect(closedHall.x).toBeLessThan(2.8);

    // 北次卧折叠沙发床展开后：阻止穿入 1.50m×2.00m 客床碰撞盒，同时保留西南入口净距畅通
    const studyWp = WALK_WAYPOINTS.find((w) => w.id === 'study')!;
    const walkFolded = resolveWalkMovement({ x: studyWp.x, z: studyWp.z }, 1.0, 0, { sofaBedOpen: false });
    expect(walkFolded.x).toBeGreaterThan(9.8);
    const walkExpanded = resolveWalkMovement({ x: studyWp.x, z: studyWp.z }, 1.0, 0, { sofaBedOpen: true });
    expect(walkExpanded.hitX).toBe(true);
    expect(walkExpanded.x).toBeLessThan(SOFA_BED_OPEN_BOX.x0);
    // 展开态下，西南门角站位本身不与床体碰撞，仍可自由出入卧室 B
    const exitStudy = resolveWalkMovement({ x: studyWp.x, z: studyWp.z }, -0.8, 0, { sofaBedOpen: true });
    expect(exitStudy.x).toBeLessThan(8.3);
  });
});

describe('北次卧折叠沙发床一键切换 + 建筑广角与真实净高参数', () => {
  it('2D 蓝图默认标注 1.5m 折叠沙发床，展开态切换为 1.5×2.0m 客床线框并标出净距', () => {
    const folded = createMockSvgDocument();
    createBlueprintSvgElement(folded.doc, { showFurniture: true, showDimensions: true, sofaBedOpen: false });
    const foldedTexts = folded.nodes.filter((n) => n.tag === 'text').map((n) => n.textContent);
    expect(foldedTexts.some((t) => t.includes('1.5m 折叠沙发床'))).toBe(true);
    expect(foldedTexts.some((t) => t.includes('1.5×2.0m 客床展开'))).toBe(false);

    const expanded = createMockSvgDocument();
    createBlueprintSvgElement(expanded.doc, { showFurniture: true, showDimensions: true, sofaBedOpen: true });
    const expandedTexts = expanded.nodes.filter((n) => n.tag === 'text').map((n) => n.textContent);
    expect(expandedTexts.some((t) => t.includes('1.5×2.0m 客床展开'))).toBe(true);
    expect(expandedTexts.some((t) => t.includes('净距 0.85m'))).toBe(true);
    expect(expandedTexts.some((t) => t.includes('净距 0.34m'))).toBe(true);
  });

  it('3D 引擎采用 2.95m 真实净高、72–75° 建筑广角与紧凑剖面视距，并支持 setSofaBedOpen', () => {
    expect(FLOORPLAN_3D_VIEWS[0].dist).toBeLessThanOrEqual(18.0);
    for (const cam of INTERIOR_CAMERA_VIEWS) {
      expect(cam.fov).toBeGreaterThanOrEqual(72);
      expect(cam.fov).toBeLessThanOrEqual(75);
    }
    const src = mountFloorPlan3D.toString();
    expect(src).toContain('WALL_FULL_H = 2.95');
    expect(src).toContain('setSofaBedOpen');
    expect(src).toContain('sofaBedOpenGroup');
  });
});

describe('同源 2D 建筑蓝图 SVG 生成器', () => {
  it('输出精确建筑尺寸、家具开关、尺寸开关、比例尺与指北针，且零 innerHTML', () => {
    expect(BLUEPRINT_SPEC.viewBoxW).toBeGreaterThan(900);
    const full = createMockSvgDocument();
    const svg = createBlueprintSvgElement(full.doc, { showFurniture: true, showDimensions: true, glassDoor: false });
    expect(svg).toBeTruthy();
    const allTexts = full.nodes.filter((n) => n.tag === 'text').map((n) => n.textContent);
    expect(allTexts).toContain('6.68 m');
    expect(allTexts).toContain('3.75 m');
    expect(allTexts).toContain('5.12 m');
    expect(allTexts).toContain('3.41 m');
    expect(allTexts).toContain('3.44 m');
    expect(allTexts).toContain('3 m');
    expect(allTexts).toContain('N');
    expect(allTexts.some((t) => t.includes('主卧睡眠区'))).toBe(true);
    expect(allTexts.some((t) => t.includes('卧室 B'))).toBe(true);

    // 关闭尺寸与家具时节点数量显著减少且保留外墙与比例尺
    const bare = createMockSvgDocument();
    createBlueprintSvgElement(bare.doc, { showFurniture: false, showDimensions: false, glassDoor: true });
    const bareTexts = bare.nodes.filter((n) => n.tag === 'text').map((n) => n.textContent);
    expect(bareTexts).not.toContain('6.68 m');
    expect(bareTexts).toContain('N');
    expect(bare.nodes.length).toBeLessThan(full.nodes.length);
  });

  it('3D 引擎在 Node 环境无 WebGL 时安全返回空操作控制器', () => {
    const ctrl = mountFloorPlan3D(null as unknown as HTMLCanvasElement, { views: [], rooms: [] });
    expect(ctrl.getZoomPercent()).toBe(100);
    expect(() => {
      ctrl.setMode('walk');
      ctrl.setSofaBedOpen(true);
      ctrl.setTimeOfDay(19.0);
      ctrl.setShowFurniture(false);
      ctrl.destroy();
    }).not.toThrow();
  });
});
