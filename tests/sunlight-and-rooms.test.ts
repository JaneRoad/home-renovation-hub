import { describe, expect, it } from 'vitest';
import {
  computeDaySummary,
  computeSunPath,
  computeSunPosition,
  createSunlightSim,
  evaluateSunlight,
  SOLAR_TERMS,
  SURROUNDING_BUILDINGS,
} from '../shared/sunlight-sim.mjs';
import { FLOORPLAN_3D_ROOMS, FLOORPLAN_3D_VIEWS, mountFloorPlan3D } from '../shared/floorplan3d-engine.mjs';
import { applyLatestLayoutDecisions } from '../server/migrations';
import { createSeedState } from '../server/seed';

describe('3D 动态日照模拟天文与周边楼体遮挡引擎', () => {
  it('四节气正午高度角与 3D 东西南北坐标系严格准确（绝不画反）', () => {
    expect(SOLAR_TERMS.map((t) => t.id)).toEqual([
      'spring-equinox',
      'summer-solstice',
      'autumn-equinox',
      'winter-solstice',
    ]);

    const springNoon = computeSunPosition('spring-equinox', 12.0);
    const summerNoon = computeSunPosition('summer-solstice', 12.0);
    const autumnNoon = computeSunPosition('autumn-equinox', 12.0);
    const winterNoon = computeSunPosition('winter-solstice', 12.0);

    // 北纬 30.26° 标准正午太阳高度角校验：冬至 ~36.3°，春秋分 ~59.7°，夏至 ~83.2°
    expect(winterNoon.altitudeDeg).toBeCloseTo(36.3, 1);
    expect(springNoon.altitudeDeg).toBeCloseTo(59.7, 1);
    expect(autumnNoon.altitudeDeg).toBeCloseTo(59.7, 1);
    expect(summerNoon.altitudeDeg).toBeCloseTo(83.2, 1);

    // 正午太阳在正南（方位角 ~180°，3D 引擎 +Z 为正南、+X 为正东、+Y 为上）
    for (const noon of [springNoon, summerNoon, autumnNoon, winterNoon]) {
      expect(Math.abs(noon.azimuthDeg - 180)).toBeLessThan(0.5);
      expect(Math.abs(noon.dirX)).toBeLessThan(0.02);
      expect(noon.dirY).toBeGreaterThan(0.5);
      expect(noon.dirZ).toBeGreaterThan(0.1);
    }

    // 上午在东侧（+X > 0, az < 180°），下午在西侧（+X < 0, az > 180°）
    for (const term of SOLAR_TERMS) {
      const morning = computeSunPosition(term.id, 8.5);
      const afternoon = computeSunPosition(term.id, 15.5);
      expect(morning.isDaylight).toBe(true);
      expect(afternoon.isDaylight).toBe(true);
      expect(morning.azimuthDeg).toBeLessThan(150);
      expect(morning.dirX).toBeGreaterThan(0.5);
      expect(afternoon.azimuthDeg).toBeGreaterThan(210);
      expect(afternoon.dirX).toBeLessThan(-0.5);
      // 上午与下午关于正午对称
      expect(morning.altitudeDeg).toBeCloseTo(afternoon.altitudeDeg, 0);
    }
  });

  it('冬至 08:30 东侧高层准确遮挡，12:00 越过正南同高洋房直射大横厅与主卧飘窗', () => {
    const morning = evaluateSunlight('winter-solstice', 8.5);
    const noon = evaluateSunlight('winter-solstice', 12.0);
    const afternoon = evaluateSunlight('winter-solstice', 15.5);

    const byId = (ev: ReturnType<typeof evaluateSunlight>) =>
      Object.fromEntries(ev.windows.map((w) => [w.id, w]));

    const m = byId(morning);
    expect(m['south-hall'].status).toBe('occluded');
    expect(m['south-hall'].statusLabel).toContain('东侧高层短暂遮挡');
    expect(m['master-bay'].status).toBe('occluded');
    expect(m['bedroom-b-ne'].status).toBe('occluded');
    expect(m['gym-north'].status).toBe('diffuse');

    const n = byId(noon);
    expect(n['south-hall'].status).toBe('direct');
    expect(n['south-hall'].statusLabel).toBe('阳光直射');
    expect(n['master-bay'].status).toBe('direct');
    expect(n['gym-north'].status).toBe('diffuse');

    const a = byId(afternoon);
    expect(a['south-hall'].status).toBe('direct');
    expect(a['master-bay'].status).toBe('direct');

    // 全天有效直射统计：冬至大横厅约 09:15–16:15（约 7.0h），主卧飘窗约 09:45–16:15（约 6.5h）
    const winterDay = computeDaySummary('winter-solstice');
    const hallSummary = winterDay.windows.find((w) => w.id === 'south-hall')!;
    const masterSummary = winterDay.windows.find((w) => w.id === 'master-bay')!;
    expect(hallSummary.rangeText).toContain('09:15–16:15');
    expect(hallSummary.totalHours).toBeGreaterThanOrEqual(6.5);
    expect(masterSummary.rangeText).toContain('09:45–16:15');
    expect(masterSummary.totalHours).toBeGreaterThanOrEqual(6.0);

    // 盛夏午后触发西向开阔西晒控热提示
    const summerPm = evaluateSunlight('summer-solstice', 15.5);
    expect(summerPm.westSunAlert).toBe(true);
    expect(noon.westSunAlert).toBe(false);
  });

  it('周边楼体与太阳轨迹完全脱敏，且 createSunlightSim 可独立 .toString() 内联至加密 Pages', () => {
    const allLabels = SURROUNDING_BUILDINGS.map((b) => `${b.label} ${b.shortLabel}`).join(' ');
    for (const forbidden of ['3#', '6#', '2#', '10#', '702']) {
      expect(allLabels).not.toContain(forbidden);
    }
    expect(computeSunPath('winter-solstice').length).toBeGreaterThan(30);
    expect(computeSunPath('summer-solstice').length).toBeGreaterThan(45);

    // 验证自包含序列化（与 build-gh-pages.mjs 内联机制一致）
    const standalone = new Function(`return (${createSunlightSim.toString()})();`)();
    const pos = standalone.computeSunPosition('winter-solstice', 12.0);
    expect(pos.altitudeDeg).toBeCloseTo(36.3, 1);
  });

  it('3D 引擎包含周边日照鸟瞰视角、setSunlight、卧室 A 闺蜜机与主卧西墙投影仪', () => {
    expect(FLOORPLAN_3D_VIEWS.some((v) => v.id === 'sunlight-context' && v.label.includes('周边日照鸟瞰'))).toBe(true);
    const byId = Object.fromEntries(FLOORPLAN_3D_ROOMS.map((r) => [r.id, r]));
    expect(byId['bedroom-a'].note).toContain('天猫精灵闺蜜机');
    expect(byId['bedroom-a'].note).toContain('30cm');
    expect(byId['master'].note).toContain('极简深胡桃木壁挂隔板');
    expect(byId['master'].note).toContain('3.4–3.5m');
    expect(byId['master'].note).toContain('100–120 寸');

    const src = mountFloorPlan3D.toString();
    expect(src).toContain('setSunlight');
    expect(src).toContain('天猫精灵闺蜜机');
    expect(src).toContain('极简深胡桃木壁挂隔板');
    expect(src).toContain('西墙上方正投投影仪');
  });
});

describe('卧室 A 天猫精灵闺蜜机 & 主卧东墙直投投影仪：默认口径与无损幂等迁移', () => {
  it('默认 seed 完整包含卧室 A 闺蜜机与主卧东墙直投投影仪细则及重点规避', () => {
    const seed = createSeedState();
    const roomA = seed.rooms.find((r) => r.id === 'r-bedroom-a')!;
    const textA = [roomA.summary, ...roomA.points, ...(roomA.avoid ?? [])].join(' ');
    expect(textA).toContain('天猫精灵闺蜜机');
    expect(textA).toContain('30cm');
    expect(textA).toContain('卡轮');
    expect(textA).toContain('独立网口');
    expect(textA).toContain('哑铃/杠铃安全半径');
    expect(textA).toContain('4K 直播跟练');

    const master = seed.rooms.find((r) => r.id === 'r-master')!;
    const textM = [master.summary, ...master.points, ...(master.avoid ?? []), master.pendingNote ?? ''].join(' ');
    expect(textM).toContain('彻底零衣柜');
    expect(textM).toContain('1.60m');
    expect(textM).toContain('壁挂隔板正投');
    expect(textM).toContain('3.4–3.5m');
    expect(textM).toContain('100–120 寸');
    expect(textM).toContain('2.1–2.2m');
    expect(textM).toContain('50 穿线管');
    expect(textM).toContain('3500K');
    expect(textM).toContain('画面出现波纹');
  });

  it('线上已有 hub-state.json 升级时无损补入卧室 A 闺蜜机与主卧投影仪，保留用户自定义编辑且 100% 幂等', () => {
    const online = createSeedState();
    // 模拟上一版本线上状态（已有卧室 B A1/B2、主卧方案 B、餐厨 A、时间轴，但尚无卧室 A 闺蜜机与主卧投影仪，且有用户自定义要点）
    const roomA = online.rooms.find((r) => r.id === 'r-bedroom-a')!;
    roomA.summary = '最终落位为独立力量健身房：专注紧凑型龙门架/深蹲架、杠铃片、哑铃架、卧推凳、配件洞洞板与整墙镜（跑步机等有氧器械放客厅，本房不再包含跑步机）。';
    roomA.points = [
      '全屋铺设专业高密度橡胶减振地垫，有效隔绝落杠震动；位于西北角远离主卧静区。',
      '用户自定义备注：准备先买可调哑铃和防滑镁粉架。',
      '不做不可逆固定木作，保留远期随时切换为普通卧室的完整弹性。',
    ];
    roomA.avoid = ['减振地垫厚度或密度不足导致震动传导至楼下'];

    const master = online.rooms.find((r) => r.id === 'r-master')!;
    master.summary = master.summary.replace(/，床头西墙上方[^；]+/g, '').replace('与东墙直投投影', '');
    master.points = master.points.filter((p) => !p.includes('壁挂隔板正投'));
    master.points.push('用户自定义备注：主卧窗帘盒深度复尺时留足 22cm。');
    master.avoid = (master.avoid ?? []).filter((a) => !a.includes('50 穿线管') && !a.includes('东侧留白直投实墙'));
    master.pendingNote = '主卧方案 B 已定型，待现场激光复尺核定。';

    const gymHab = online.livingHabits!.find((h) => h.id === 'hab-gym')!;
    gymHab.items[0] = '左上角卧室 A 明确为独立力量健身房，专注紧凑型龙门架/深蹲架。';
    const sleepHab = online.livingHabits!.find((h) => h.id === 'hab-sleep')!;
    sleepHab.items[0] = sleepHab.items[0].replace(/，床头西墙上方[^，]+/g, '');

    const first = applyLatestLayoutDecisions(online);
    expect(first.changed).toBe(true);

    const upgradedA = first.state.rooms.find((r) => r.id === 'r-bedroom-a')!;
    expect(upgradedA.points.some((p) => p.includes('用户自定义备注：准备先买可调哑铃'))).toBe(true);
    expect(upgradedA.points.some((p) => p.includes('天猫精灵闺蜜机') && p.includes('30cm') && p.includes('卡轮'))).toBe(true);
    expect(upgradedA.avoid!.some((a) => a.includes('天猫精灵闺蜜机'))).toBe(true);
    expect(upgradedA.avoid!.some((a) => a.includes('4K 直播跟练'))).toBe(true);

    const upgradedM = first.state.rooms.find((r) => r.id === 'r-master')!;
    expect(upgradedM.points.some((p) => p.includes('用户自定义备注：主卧窗帘盒深度'))).toBe(true);
    expect(upgradedM.points.some((p) => p.includes('壁挂隔板正投') && p.includes('50 穿线管') && p.includes('3.4–3.5m'))).toBe(true);
    expect(upgradedM.avoid!.some((a) => a.includes('50 穿线管'))).toBe(true);
    expect(upgradedM.avoid!.some((a) => a.includes('东侧留白直投实墙'))).toBe(true);

    // 卧室 B 方案 A1/B2、餐厨方案 A、猫房、时间计划表 100% 完整保留
    const roomB = first.state.rooms.find((r) => r.id === 'r-bedroom-b')!;
    expect(roomB.plans).toHaveLength(2);
    expect(first.state.timeline?.phases).toHaveLength(8);

    // 幂等性校验
    const second = applyLatestLayoutDecisions(first.state);
    expect(second.changed).toBe(false);
    expect(second.state).toEqual(first.state);
  });
});
