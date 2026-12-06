import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';

/**
 * 公开仓库脱敏扫描：仓库里（除 node_modules、dist、data、.git）不能出现任何私人信息，
 * 也不能有私人照片、视频、PDF 等媒体文件。
 *
 * 关键词按片段拼接，保证这个测试文件自己不会被自己扫到。
 */
const k = (...parts: string[]) => parts.join('');

const SENSITIVE: string[] = [
  // 地名与楼盘
  k('朗', '香府'),
  k('朗', '香郡'),
  k('青', '山湖'),
  k('临', '安'),
  k('旭', '辉'),
  k('中', '粮'),
  k('杭', '州'),
  k('星', '颂府'),
  k('耦', '贤里'),
  // 房号与车位
  k('7', '幢'),
  k('7', '栋'),
  k('8', '01'),
  k('6', '44'),
  k('一', '6', '44'),
  k('143', '㎡'),
  k('143', '平'),
  k('138', '.89'),
  k('139', '㎡'),
  // 个人、宠物、口令、账号、路径、服务器
  k('啾', '啾'),
  k('wmy', 'ljn'),
  k('design', '8', '01'),
  k('34.84', '.66.59'),
  k('janrowe', '556'),
  k('425999', '212'),
  k('JianNan', 'Lu'),
  k('jane', 'road'),
  k('/Volumes', '/Road'),
  k('project-', '11e283aa'),
  k('01F1A1', '-3EBEBE'),
  k('dev', '-box'),
  k('langxiang', 'fu'),
  k('lxf', '8', '01'),
].map((w) => w.toLowerCase());

const FORBIDDEN_MEDIA = ['.jpg', '.jpeg', '.png', '.webp', '.mp4', '.mov', '.pdf', '.heic', '.gif'];
/** 经审图脱敏且构图已核验的意式极简 AI 意向效果图（不含任何真实窗外小区或隐私信息） */
const ALLOWED_CONCEPT_RENDERS = new Set([
  'public/renders/01-wide-hall-behind-sofa.webp',
  'public/renders/02-dining-coffee-bar-kitchen.webp',
  'public/renders/03-study-guest-bedroom.webp',
  'public/renders/04-power-gym-room.webp',
  'public/renders/05-master-suite-dressing-vanity.webp',
  'public/renders/06-balcony-glass-cat-room.webp',
]);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'dist-pages', 'data', '.git']);

function listRepoFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    if (e.isDirectory()) {
      out.push(...listRepoFiles(path.join(dir, e.name)));
    } else if (e.isFile() || e.isSymbolicLink()) {
      out.push(path.join(dir, e.name));
    }
  }
  return out;
}

const files = listRepoFiles(ROOT);
const rel = (f: string) => path.relative(ROOT, f).split(path.sep).join('/');

describe('公开仓库脱敏', () => {
  it('扫描到了仓库里的源码、测试、文档、配置和脚本', () => {
    const names = files.map(rel);
    for (const must of ['README.md', 'package.json', 'Dockerfile', 'server/seed.ts', 'src/App.tsx', 'tests/public-sanitization.test.ts', '.env.example']) {
      expect(names, must).toContain(must);
    }
    expect(files.length).toBeGreaterThan(50);
  });

  it('关键词片段拼接后确实是完整关键词（防止扫描规则本身失效）', () => {
    expect(SENSITIVE.length).toBe(32);
    expect(SENSITIVE.every((w) => w.length >= 2)).toBe(true);
  });

  it('任何文件内容和路径里都没有私人关键词', () => {
    const hits: string[] = [];
    for (const f of files) {
      const name = rel(f);
      const lowerName = name.toLowerCase();
      for (const w of SENSITIVE) if (lowerName.includes(w)) hits.push(`${name}（路径）: ${w}`);
      const text = fs.readFileSync(f).toString('utf8').toLowerCase();
      for (const w of SENSITIVE) {
        const i = text.indexOf(w);
        if (i > -1) {
          const line = text.slice(0, i).split('\n').length;
          hits.push(`${name}:${line}: ${w}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('没有任何私人照片、视频或 PDF 文件，示例图只允许 SVG（仅放行 6 张经审图脱敏的 AI 意向图）', () => {
    const media = files
      .map(rel)
      .filter((n) => FORBIDDEN_MEDIA.some((ext) => n.toLowerCase().endsWith(ext)))
      .filter((n) => !ALLOWED_CONCEPT_RENDERS.has(n));
    expect(media).toEqual([]);
    for (const renderRel of ALLOWED_CONCEPT_RENDERS) {
      const full = path.join(ROOT, renderRel);
      expect(fs.existsSync(full), renderRel).toBe(true);
      expect(fs.statSync(full).size, `${renderRel} 应合理压缩`).toBeLessThan(200 * 1024);
    }
    const seedAssets = fs.readdirSync(path.join(ROOT, 'seed-assets'));
    expect(seedAssets.length).toBeGreaterThan(0);
    expect(seedAssets.every((n) => n.endsWith('.svg'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'public', 'plans'))).toBe(false);
  });

  it('.gitignore 排除了数据目录、环境变量和媒体文件', () => {
    const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').split('\n').map((l) => l.trim());
    for (const must of ['node_modules/', 'dist/', 'data/', '.env', '*.jpg', '*.png', '*.mp4', '*.pdf']) expect(gi, must).toContain(must);
  });

  it('开发默认家人口令是通用示例口令', async () => {
    const { DEV_EDITOR_PASSCODE } = await import('../server/config');
    expect(DEV_EDITOR_PASSCODE).toBe('demo-family-pass');
  });
});
