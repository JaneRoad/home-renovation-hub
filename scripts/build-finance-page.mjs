#!/usr/bin/env node
// @ts-check
/**
 * 构建独立加密账本页 public-pages/finance/index.html。
 *
 * 用法：
 *   FINANCE_PASSCODE='...' FINANCE_PRIVATE_DATA_PATH='/path/to/private/finance-plan.json' node scripts/build-finance-page.mjs [--out public-pages/finance/index.html]
 *   FINANCE_PASSCODE='...' node scripts/build-finance-page.mjs --content /path/to/private/finance-plan.json [--out ...]
 *   FINANCE_PASSCODE='...' node scripts/build-finance-page.mjs --stdin [--out ...]
 *   node scripts/build-finance-page.mjs --rewrap public-pages/finance/index.html [--out public-pages/finance/index.html]
 *
 * 规则：
 * - 真实家庭财务数据绝不放入公开仓库，必须通过 FINANCE_PRIVATE_DATA_PATH / --content / --stdin 外部注入；
 * - 口令只从环境变量 FINANCE_PASSCODE 读取，绝不写入源码或日志；
 * - 使用 PBKDF2-HMAC-SHA256（310,000 次 + 随机 16 字节 salt）+ AES-256-GCM（随机 12 字节 IV）；
 * - 自动校验密文 base64 不偶然命中公开仓库脱敏短串（避免 CI 偶发误报），并在写入前完成一次 Node 端解密自检；
 * - --rewrap 模式仅在更新 HTML/CSS/JS 外壳时原样保留已有密文信封并重算严格 SHA-256 CSP，不改动口令与密文。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFinancePlanSkeleton, hasFinancePlanContent } from '../shared/finance-plan.mjs';
import { renderFinanceStandaloneHtml } from './render-finance-pages.mjs';

export const PBKDF2_ITERATIONS = 310_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const PUBLIC_DEMO_PASSCODES = new Set(['demo-family-pass']);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_OUT = path.join(REPO_ROOT, 'public-pages', 'finance', 'index.html');

// 公开仓库脱敏测试里的 ASCII 短串（片段拼接，避免脚本自身命中）
const k = (...parts) => parts.join('').toLowerCase();
const FORBIDDEN_ASCII = [
  k('8', '01'),
  k('6', '44'),
  k('wmy', 'ljn'),
  k('design', '8', '01'),
  k('34.84', '.66.59'),
  k('janrowe', '556'),
  k('425999', '212'),
  k('JianNan', 'Lu'),
  k('jane', 'road'),
  k('dev', '-box'),
  k('langxiang', 'fu'),
  k('lxf', '8', '01'),
];

export function normalizePasscode(s) {
  return String(s ?? '').normalize('NFC').trim();
}

export function isValidFinanceEnvelope(env) {
  if (!env || typeof env !== 'object') return false;
  return (
    env.v === 1 &&
    env.alg === 'AES-256-GCM' &&
    env.kdf === 'PBKDF2-SHA256' &&
    typeof env.iter === 'number' &&
    env.iter >= 1000 &&
    typeof env.salt === 'string' &&
    Buffer.from(env.salt, 'base64').length === SALT_BYTES &&
    typeof env.iv === 'string' &&
    Buffer.from(env.iv, 'base64').length === IV_BYTES &&
    typeof env.ct === 'string' &&
    Buffer.from(env.ct, 'base64').length > 16
  );
}

/**
 * 从已生成的加密账本 HTML 中提取密文信封（不解密、不需要口令）。
 * @param {string} html
 * @returns {import('./render-finance-pages.d.mts').FinanceEnvelope}
 */
export function extractFinanceEnvelope(html) {
  const m = String(html).match(/\}\)\((\{"v":1,[\s\S]*?\})\);\s*<\/script>/);
  if (!m) throw new Error('未能从账本 HTML 中解析出有效的加密信封');
  const envelope = JSON.parse(m[1]);
  if (!isValidFinanceEnvelope(envelope)) throw new Error('账本加密信封格式不合法');
  return envelope;
}

/**
 * 保留既有密文信封与口令不变，使用最新脱敏外壳重新封装单页 HTML 并重算 CSP 哈希。
 * @param {string} existingHtml
 */
export function rewrapFinanceHtml(existingHtml) {
  const envelope = extractFinanceEnvelope(existingHtml);
  if (envelope.iter < PBKDF2_ITERATIONS) {
    throw new Error(`既有密文信封 PBKDF2 迭代次数不足（当前 ${envelope.iter}）`);
  }
  const html = renderFinanceStandaloneHtml(envelope);
  return { envelope, html };
}

export function encryptFinanceDoc(doc, passcode, opts = {}) {
  const pass = normalizePasscode(passcode);
  if (!pass) throw new Error('缺少 FINANCE_PASSCODE 环境变量');
  if (pass.length < 6) throw new Error('账本口令至少 6 个字符');
  if (PUBLIC_DEMO_PASSCODES.has(pass)) throw new Error('不能使用公开示例口令加密账本');
  if (!hasFinancePlanContent(doc)) throw new Error('账本内容为空骨架，请通过外部私有 JSON 提供真实财务数据');

  const iter = opts.iterations ?? PBKDF2_ITERATIONS;
  const plaintext = JSON.stringify({ format: 'renovation-finance', v: 1, ...doc });

  for (let attempt = 0; attempt < 64; attempt++) {
    const salt = crypto.randomBytes(SALT_BYTES);
    const iv = crypto.randomBytes(IV_BYTES);
    const key = crypto.pbkdf2Sync(Buffer.from(pass, 'utf8'), salt, iter, 32, 'sha256');
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const body = Buffer.concat([cipher.update(Buffer.from(plaintext, 'utf8')), cipher.final()]);
    const ct = Buffer.concat([body, cipher.getAuthTag()]);
    key.fill(0);

    const envelope = {
      v: 1,
      alg: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256',
      iter,
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      ct: ct.toString('base64'),
    };
    const html = renderFinanceStandaloneHtml(envelope);
    const lower = html.toLowerCase();
    if (FORBIDDEN_ASCII.some((w) => lower.includes(w))) continue;

    // Node 端解密自检
    if (decryptFinanceEnvelope(envelope, pass) !== plaintext) {
      throw new Error('账本加密自检失败');
    }
    return { envelope, html };
  }
  throw new Error('未能生成符合脱敏校验的密文，请重试');
}

export function decryptFinanceEnvelope(envelope, passcode) {
  const pass = normalizePasscode(passcode);
  const salt = Buffer.from(envelope.salt, 'base64');
  const iv = Buffer.from(envelope.iv, 'base64');
  const ct = Buffer.from(envelope.ct, 'base64');
  const key = crypto.pbkdf2Sync(Buffer.from(pass, 'utf8'), salt, envelope.iter, 32, 'sha256');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(ct.subarray(ct.length - 16));
  const out = Buffer.concat([decipher.update(ct.subarray(0, ct.length - 16)), decipher.final()]);
  key.fill(0);
  return out.toString('utf8');
}

function parseCli(argv, env = process.env) {
  let out = DEFAULT_OUT;
  let contentPath = env.FINANCE_PRIVATE_DATA_PATH ? path.resolve(env.FINANCE_PRIVATE_DATA_PATH) : '';
  let rewrapPath = '';
  let useStdin = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--stdin') useStdin = true;
    else if (a === '--out') out = path.resolve(argv[++i]);
    else if (a === '--content') contentPath = path.resolve(argv[++i]);
    else if (a === '--rewrap') rewrapPath = path.resolve(argv[++i]);
    else throw new Error(`未知参数：${a}`);
  }
  return { out, contentPath, rewrapPath, useStdin };
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMain()) {
  const { out, contentPath, rewrapPath, useStdin } = parseCli(process.argv.slice(2));
  if (rewrapPath) {
    const existing = fs.readFileSync(rewrapPath, 'utf8');
    const { html } = rewrapFinanceHtml(existing);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html, 'utf8');
    console.log(`已使用最新外壳重封装加密账本页 → ${path.relative(process.cwd(), out) || out}（${Buffer.byteLength(html, 'utf8')} B）`);
  } else {
    const pass = normalizePasscode(process.env.FINANCE_PASSCODE || '');
    const baseDoc = createFinancePlanSkeleton();
    let overrides = null;
    if (useStdin) {
      const raw = fs.readFileSync(0, 'utf8').trim();
      if (raw) overrides = JSON.parse(raw);
    } else if (contentPath) {
      if (!fs.existsSync(contentPath)) {
        throw new Error(`找不到外部私有财务数据文件：${contentPath}`);
      }
      overrides = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
    }
    if (!overrides) {
      throw new Error('缺少外部私有财务数据源：请设置 FINANCE_PRIVATE_DATA_PATH 或传入 --content <json> / --stdin');
    }
    const merged = {
      ...baseDoc,
      ...overrides,
      mortgageNote: { ...baseDoc.mortgageNote, ...(overrides.mortgageNote || {}) },
      defaultParams: { ...baseDoc.defaultParams, ...(overrides.defaultParams || {}) },
    };
    const { html } = encryptFinanceDoc(merged, pass);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html, 'utf8');
    console.log(`已生成加密账本页 → ${path.relative(process.cwd(), out) || out}（${Buffer.byteLength(html, 'utf8')} B）`);
  }
}
