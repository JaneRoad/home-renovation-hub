/**
 * 文案红线：这些套话不应出现在站点文案、示例数据和导出内容里。
 * 想屏蔽自己的旧资料关键词，可以在部署时自行追加，但不要把真实信息提交到公开仓库。
 * 测试会扫描种子数据、渲染文案、导出 Markdown 和前端源码。
 */
export const BANNED_PHRASES = [
  '已知事实',
  '你的偏好',
  '设计假设',
  '现场核实',
  '尚未封口',
  '硬边界声明',
  '信息性质',
  '非施工依据',
  '条件性建议',
  '核心优势',
  '核心顾虑',
  '已验证事实',
  '控制场景',
  '参考资料边界',
  '让每一笔预算',
  '先把边界画清楚',
  '以光影勾勒',
  '服务真实生活',
];

export const BANNED_PATTERNS: RegExp[] = [
  /(?<![A-Za-z0-9])V\d+(?:\.\d+)?(?![0-9])/,
  /\/legacy(?![a-z])/,
  /\/viewings(?![a-z])/,
  /\/design(?![a-z])/,
  /\/home-model(?![a-z])/,
];

export function findRedlines(text: string): string[] {
  const hits: string[] = [];
  for (const p of BANNED_PHRASES) if (text.includes(p)) hits.push(p);
  for (const re of BANNED_PATTERNS) {
    const m = text.match(re);
    if (m) hits.push(m[0]);
  }
  return hits;
}
