import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { HubState, PublicFileView, StyleBrief } from '../shared/types';
import { HOUSE_FIELDS, visibleHouseFields } from '../shared/constants';
import { planImages } from '../shared/media';
import { buildBriefText, buildContextMarkdown } from '../server/markdown';
import { SEED_ASSETS, createSeedState } from '../server/seed';
import { toBriefView } from '../server/views';
import { PlanFigures } from '../src/components/Media';
import { HouseFacts } from '../src/sections/House';
import { StyleBlock } from '../src/sections/Style';

/**
 * 站点只管装修本身：房屋参数只留装修用得到的几项，不展示购房费用，
 * 宠物板块只在写过内容时出现，单张户型图居中大图展示。
 */
const noop = () => undefined;
const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(el);

function plan(id: string, name: string): PublicFileView {
  return {
    id,
    category: '02-户型与复尺',
    name,
    note: '',
    mime: 'image/svg+xml',
    size: 100,
    available: true,
    url: `/api/files/${id}/content`,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

describe('房屋基本情况只保留装修参数', () => {
  const seed = createSeedState();

  it('核心参数是面积、格局、楼层、交付现状、常住成员', () => {
    expect(HOUSE_FIELDS.map((f) => f.label)).toEqual(['面积', '格局', '楼层', '交付现状', '常住成员']);
    expect(visibleHouseFields(seed.house).map((f) => f.key)).toEqual(['area', 'layout', 'floor', 'handover', 'household']);
  });

  it('阅读模式不渲染空的小区、房号、车位，也没有购房费用', () => {
    const out = html(createElement(HouseFacts, { house: seed.house }));
    expect(out).toContain('140㎡');
    expect(out).toContain('交付现状');
    for (const gone of ['小区', '楼栋房号', '车位', '购房', '成交价', '物业费']) expect(out).not.toContain(gone);
  });

  it('编辑模式没有小区、房号、车位输入框和购房费用表单', () => {
    const out = html(createElement(HouseFacts, { house: seed.house, edit: true, onChange: noop }));
    expect(out).toContain('常住成员');
    for (const gone of ['小区', '楼栋房号', '车位', '购房', '成交价', '物业费']) expect(out).not.toContain(gone);
  });

  it('旧数据里填过的位置信息：阅读时照常显示，编辑时折叠起来方便清空', () => {
    const house = { ...seed.house, community: '旧版小区名', parking: '' };
    expect(html(createElement(HouseFacts, { house }))).toContain('旧版小区名');
    const edit = html(createElement(HouseFacts, { house, edit: true, onChange: noop }));
    expect(edit).toContain('<details');
    expect(edit).toContain('旧版小区名');
    expect(edit).not.toContain('车位');
  });

  it('设计师纯文本不出现空字段留下的多余逗号', () => {
    const text = buildBriefText(toBriefView(seed, () => true));
    expect(text).toContain('高层中间楼层，四房两厅两卫，毛坯交付。');
    expect(text).not.toMatch(/，，|^，/m);
    expect(text).not.toContain('宠物');
  });
});

describe('单张官方户型图', () => {
  it('只有一张时单列居中展示，不出现双列网格', () => {
    const out = html(createElement(PlanFigures, { files: [plan('a', '官方户型图.svg')] }));
    expect(out).toContain('data-plan-layout="single"');
    expect(out).toContain('mx-auto');
    expect(out).not.toContain('grid-cols-2');
    for (const gone of ['镜像', '翻转', '朝向']) expect(out).not.toContain(gone);
  });

  it('两张及以上自动切双列网格', () => {
    const out = html(createElement(PlanFigures, { files: [plan('a', '户型图一.svg'), plan('b', '户型图二.svg')] }));
    expect(out).toContain('data-plan-layout="grid"');
    expect(out).toContain('sm:grid-cols-2');
  });
});

describe('宠物板块只在写过内容时出现', () => {
  const base = createSeedState().style;
  const withPets: StyleBrief = { ...base, catFriendly: ['沙发选耐抓面料'] };

  it('catFriendly 为空：阅读、编辑都不渲染宠物板块', () => {
    expect(base.catFriendly).toEqual([]);
    expect(html(createElement(StyleBlock, { style: base }))).not.toContain('宠物');
    expect(html(createElement(StyleBlock, { style: base, edit: true, onChange: noop }))).not.toContain('宠物');
  });

  it('已有内容时照常显示并可编辑', () => {
    expect(html(createElement(StyleBlock, { style: withPets }))).toContain('宠物友好');
    expect(html(createElement(StyleBlock, { style: withPets, edit: true, onChange: noop }))).toContain('宠物友好');
  });

  it('Markdown 导出和设计师纯文本跟着内容走', () => {
    const seed = createSeedState();
    const opts = { publicBaseUrl: '', storageMode: 'local' as const };
    expect(buildContextMarkdown(seed, opts)).not.toContain('宠物');
    const pets: HubState = { ...seed, style: withPets };
    expect(buildContextMarkdown(pets, opts)).toContain('宠物友好：');
    expect(buildBriefText(toBriefView(pets, () => true))).toContain('宠物：沙发选耐抓面料');
  });
});

describe('通用示例数据更克制', () => {
  const seed = createSeedState();

  it('没有小区名、房号、车位、购房费用和宠物条目', () => {
    expect(seed.house.community).toBe('');
    expect(seed.house.unit).toBe('');
    expect(seed.house.parking).toBe('');
    expect(seed.housePrivate).toEqual({ price: '', contract: '', propertyFee: '', notes: '' });
    expect(seed.style.catFriendly).toEqual([]);
    const all = JSON.stringify(seed);
    for (const gone of ['购房', '车位', '宠物', '物业费']) expect(all).not.toContain(gone);
  });

  it('只有一张通用示例 SVG 户型图', () => {
    const plans = SEED_ASSETS.filter((a) => a.entry.category === '02-户型与复尺');
    expect(plans).toHaveLength(1);
    expect(plans[0].source.endsWith('.svg')).toBe(true);
    expect(planImages(SEED_ASSETS.map((a) => ({ ...a.entry, available: true })))).toHaveLength(1);
  });

  it('40 万软硬装全包，地暖、中央空调、新风都在', () => {
    expect(seed.budget.target).toContain('40 万');
    expect(seed.budget.target).toContain('软硬装全包');
    const included = seed.systems.filter((s) => s.included).map((s) => s.label).join('、');
    for (const must of ['地暖', '中央空调', '新风']) expect(included).toContain(must);
  });
});
