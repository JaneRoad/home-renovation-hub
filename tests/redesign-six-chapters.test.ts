import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createSeedState, SEED_ASSETS } from '../server/seed';
import { toBriefView, toFileView } from '../server/views';
import { DocumentPage } from '../src/pages/DocumentPage';
import { SidebarToc } from '../src/components/SidebarToc';
import { TOC_CHAPTERS } from '../src/components/toc';

const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(el);

describe('一页六章连续文档结构', () => {
  const seed = createSeedState();
  const files = SEED_ASSETS.map((a) => ({
    ...a.entry,
    size: 1000,
    storage: 'local' as const,
    source: 'seed' as const,
    createdAt: seed.updatedAt,
    updatedAt: seed.updatedAt,
  }));
  const familyState = {
    ...seed,
    files: files.map((f) => toFileView(f, () => true)),
  };
  const briefView = toBriefView({ ...seed, files }, () => true);

  it('左侧目录覆盖七章与全部 19 个编号子节（含 3D 户型模型、空间意向效果图与装修时间计划表）', () => {
    expect(TOC_CHAPTERS).toHaveLength(7);
    const subs = TOC_CHAPTERS.flatMap((c) => c.children ?? []);
    expect(subs).toHaveLength(19);
    expect(subs.map((s) => s.id)).toContain('sec-model-3d');
    expect(subs.map((s) => s.id)).toContain('sec-renders');
    expect(subs.map((s) => s.id)).toContain('sec-timeline-overview');
    expect(subs.map((s) => s.id)).toContain('sec-timeline-phases');
    const out = html(createElement(SidebarToc, { title: '示例新家', desktopOpen: true, mobileOpen: false, onCloseMobile: () => undefined }));
    for (const label of [
      '一、房屋介绍',
      '二、装修基本情况',
      '三、居住人口与生活画像',
      '四、全屋功能布局',
      '交互式 3D 户型示意模型',
      '五、风格、材质与软装诉求',
      '空间意向效果图',
      '六、装修时间计划表',
      '七、附录：进展与资料',
    ]) {
      expect(out).toContain(label);
    }
  });

  it('家人阅读模式渲染全部七章、交互式 3D 模型（含全屏与 6 机位）、三栏空间对照表、6 张意向效果图、装修时间计划表及分项预算表', () => {
    const out = html(createElement(DocumentPage, { mode: 'family', edit: false, familyState }));
    for (const must of [
      'id="sec-house"',
      'id="sec-basics"',
      'id="sec-people"',
      'id="sec-layout"',
      'id="sec-model-3d"',
      'id="sec-style"',
      'id="sec-renders"',
      'id="sec-timeline"',
      'id="sec-timeline-overview"',
      'id="sec-timeline-phases"',
      'id="sec-appendix"',
      '户型平面图与尺寸',
      '总预算与机电硬口径',
      '交互式 3D 户型示意模型',
      '完全敞开大横厅（沙发背长电竞桌）',
      '可选预留：极窄黑框隐藏轨道移门（默认敞开）',
      '全屏观看',
      '餐厨咖啡水吧 + 岛台',
      '室内人眼机位（6 个）',
      '按套内实测尺寸比例建模示意，非最终施工图',
      '各空间功能与避坑对照表',
      'data-room-plans',
      '方案 B2 · 静音 L 型双升降桌书房 + 1.5m 折叠沙发床 + 通顶换季衣柜',
      '方案 A1 · 传统 1.5m 固定齐边床 + 侧光办公桌',
      '水电预留、验房前置与全屋联动',
      '重点规避（装修避坑清单）',
      '重点规避（装修避坑项）',
      '避坑',
      '偏好勾选卡',
      '/renders/01-wide-hall-behind-sofa.webp',
      '/renders/02-dining-coffee-bar-kitchen.webp',
      '/renders/03-study-guest-bedroom.webp',
      '/renders/04-power-gym-room.webp',
      '/renders/05-master-suite-dressing-vanity.webp',
      '/renders/06-balcony-glass-cat-room.webp',
      '机位 01',
      '机位 02',
      '机位 06',
      '在 3D 中定位机位',
      '装修时间计划表',
      '年前锁图不砸墙',
      '春节停工窗',
      '江南梅雨高湿控湿提醒',
      '图纸与资料柜',
      '分项预算表',
      '<svg viewBox="0 0 100 100"',
      'stroke="#C84B31"',
      'bg-avoid-bg',
    ]) {
      expect(out, must).toContain(must);
    }
  });

  it('家人编辑模式出现就地编辑控件与预算汇总校验', () => {
    const out = html(createElement(DocumentPage, { mode: 'family', edit: true, familyState, onPatchSection: () => undefined }));
    expect(out).toContain('偏好勾选芯片（直接点击切换）');
    expect(out).toContain('分项预算明细');
    expect(out).toContain('添加常驻成员');
    expect(out).toContain('data-room-plans-editor');
    expect(out).toContain('并列方案对比');
    expect(out).toContain('加一个空间');
  });

  it('设计师只读模式不渲染分项预算表和内部备忘', () => {
    const out = html(createElement(DocumentPage, { mode: 'designer', briefView }));
    expect(out).toContain('装修设计需求文档 · 只读');
    expect(out).toContain('各空间功能与避坑对照表');
    expect(out).not.toContain('分项预算表');
    expect(out).not.toContain('内部备忘');
  });
});
