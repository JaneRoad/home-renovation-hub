#!/usr/bin/env node
/**
 * 构建 GitHub Pages 用的「真加密只读版」。
 *
 * 读取 DATA_DIR 里的 hub-state.json 和 uploads/，只挑装修公开内容（文字 + 图片），
 * 用 PBKDF2-HMAC-SHA256（310,000 次 + 随机 16 字节 salt）派生密钥，
 * 再用 AES-256-GCM（随机 12 字节 IV）整体加密成 payload.enc.json。
 *
 * 产物（默认 dist-pages/）：
 *   index.html         只有口令解锁界面和通用渲染代码，不含任何房屋内容
 *   payload.enc.json   { v, alg, kdf, iter, salt, iv, ct }，ct = 密文 + 16 字节 GCM tag
 *   .nojekyll          让 GitHub Pages 原样发布
 *
 * 浏览器输入口令后用 Web Crypto（crypto.subtle）在本地解密并渲染。
 *
 * 用法：
 *   PAGES_PASSCODE='足够长的口令' npm run pages:build -- --data ./data --repo owner/name
 *
 * 参数：
 *   --data <dir>          数据目录（或环境变量 DATA_DIR）
 *   --out <dir>           输出目录，默认 dist-pages
 *   --passcode <str>      口令（或 PAGES_PASSCODE / EDITOR_PASSCODE），建议用环境变量，避免留在 shell 历史里
 *   --repo <owner/name>   可选，解锁后显示「提修改意见」按钮，指向该仓库的 Issues
 *   --max-image-kb <n>    单张图片打包上限，默认 1500，超过的只列名字
 *   --include-private     额外打包私密待办、私密记录、私密文件和预算分项
 *                         （购房费用、私密备忘、分享链接、网盘状态和“合同与费用”分类永远不打包）
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PBKDF2_ITERATIONS = 310_000;
export const SALT_BYTES = 16;
export const IV_BYTES = 12;
export const DEFAULT_OUT = 'dist-pages';
export const DEFAULT_MAX_IMAGE_KB = 1500;
export const PAGE_TITLE = '装修资料查看';
export const STATE_FILENAME = 'hub-state.json';
export const PAYLOAD_FILENAME = 'payload.enc.json';
/** 仓库里公开的开发默认口令，不能用来加密 */
const PUBLIC_DEMO_PASSCODES = new Set(['demo-family-pass']);
/** 无论如何都不打包的分类（合同、付款凭证等） */
const NEVER_CATEGORIES = new Set(['01-合同与费用']);
/** 默认只打包公开分类；预算与报价默认私密 */
const PRIVATE_BY_DEFAULT_CATEGORIES = new Set(['05-预算与报价']);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

// ---------------------------------------------------------------- 参数

const HELP = `用法：node scripts/build-gh-pages.mjs --data <数据目录> [--out dist-pages] [--repo owner/name] [--max-image-kb 1500] [--include-private]
口令通过 --passcode、PAGES_PASSCODE 或 EDITOR_PASSCODE 提供（推荐环境变量）。`;

export function parseArgs(argv, env = process.env) {
  const flags = {};
  const booleans = new Set(['include-private', 'help']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error(`无法识别的参数：${a}`);
    const eq = a.indexOf('=');
    const name = eq > -1 ? a.slice(2, eq) : a.slice(2);
    if (booleans.has(name)) {
      flags[name] = eq > -1 ? a.slice(eq + 1) !== 'false' : true;
      continue;
    }
    if (!['data', 'out', 'passcode', 'repo', 'max-image-kb'].includes(name)) throw new Error(`未知参数：--${name}`);
    const value = eq > -1 ? a.slice(eq + 1) : argv[++i];
    if (value === undefined || (eq === -1 && value.startsWith('--'))) throw new Error(`--${name} 需要一个值`);
    flags[name] = value;
  }
  // 空字符串的环境变量视为没设置，继续往后找
  const passcodeRaw = flags.passcode ?? (env.PAGES_PASSCODE || env.EDITOR_PASSCODE || '');
  const maxImageKb = flags['max-image-kb'] === undefined ? DEFAULT_MAX_IMAGE_KB : Number(flags['max-image-kb']);
  if (!Number.isFinite(maxImageKb) || maxImageKb < 0) throw new Error('--max-image-kb 必须是非负数字');
  const repo = (flags.repo ?? env.PAGES_REPO ?? '').trim();
  if (repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new Error('--repo 格式应为 owner/name');
  return {
    help: !!flags.help,
    dataDir: flags.data ?? (env.DATA_DIR || ''),
    outDir: flags.out ?? DEFAULT_OUT,
    passcode: normalizePasscode(passcodeRaw),
    repo: repo || null,
    maxImageKb,
    includePrivate: !!flags['include-private'],
  };
}

/** 浏览器端同样会去掉首尾空白并做 NFC 规范化，保证两边派生出的密钥一致 */
export function normalizePasscode(s) {
  return String(s ?? '').normalize('NFC').trim();
}

// ---------------------------------------------------------------- 载荷

const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const arr = (v) => (Array.isArray(v) ? v : []);
const isPublic = (v) => v === 'public';

function resolveUpload(dataDir, key) {
  const root = path.resolve(dataDir, 'uploads');
  const full = path.resolve(root, str(key));
  if (full === root || !full.startsWith(root + path.sep)) return null;
  return full;
}

/**
 * 从 hub-state.json 逐字段白名单拷贝出要加密的内容。
 * housePrivate、privateMemo、shares、drive 不在白名单里，永远不会进入载荷。
 */
export function buildPayload(state, dataDir, opts = {}) {
  const includePrivate = !!opts.includePrivate;
  const maxBytes = Math.round((opts.maxImageKb ?? DEFAULT_MAX_IMAGE_KB) * 1024);
  const keep = (visibility) => includePrivate || isPublic(visibility);

  const house = state.house ?? {};
  const budget = state.budget ?? {};
  const style = state.style ?? {};

  const fileAllowed = (f) => {
    const cat = str(f.category);
    if (NEVER_CATEGORIES.has(cat)) return false;
    if (includePrivate) return true;
    return isPublic(f.visibility) && !PRIVATE_BY_DEFAULT_CATEGORIES.has(cat);
  };

  const stats = { images: 0, imageBytes: 0, skippedLarge: 0, skippedVideo: 0, unavailable: 0, otherFiles: 0, excludedFiles: 0 };
  const files = [];
  for (const f of arr(state.files)) {
    if (!f || !fileAllowed(f)) {
      stats.excludedFiles++;
      continue;
    }
    const mime = str(f.mime).toLowerCase();
    const entry = {
      id: str(f.id),
      category: str(f.category),
      name: str(f.name),
      note: str(f.note),
      mime,
      size: Number(f.size) || 0,
      createdAt: str(f.createdAt),
      kind: mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : 'other',
      dataUrl: null,
      skipped: null,
    };
    if (entry.kind === 'video') {
      entry.skipped = 'video';
      stats.skippedVideo++;
    } else if (entry.kind === 'other') {
      entry.skipped = 'other';
      stats.otherFiles++;
    } else {
      const full = f.storage === 'gdrive' ? null : resolveUpload(dataDir, f.key);
      let st = null;
      try {
        st = full ? fs.statSync(full) : null;
      } catch {
        st = null;
      }
      if (!st || !st.isFile()) {
        entry.skipped = 'unavailable';
        stats.unavailable++;
      } else if (st.size > maxBytes) {
        entry.size = st.size;
        entry.skipped = 'too-large';
        stats.skippedLarge++;
      } else {
        const buf = fs.readFileSync(full);
        entry.size = buf.length;
        entry.dataUrl = `data:${mime};base64,${buf.toString('base64')}`;
        stats.images++;
        stats.imageBytes += buf.length;
      }
    }
    files.push(entry);
  }
  const embeddedIds = new Set(files.filter((f) => f.dataUrl).map((f) => f.id));

  const shareBudget = budget.shareWithDesigner !== false || includePrivate;
  const payload = {
    format: 'renovation-pages',
    v: 1,
    generatedAt: new Date().toISOString(),
    updatedAt: str(state.updatedAt),
    repo: opts.repo ?? null,
    includePrivate,
    house: {
      name: str(house.name),
      area: str(house.area),
      layout: str(house.layout),
      floor: str(house.floor),
      handover: str(house.handover),
      household: str(house.household),
      community: str(house.community),
      unit: str(house.unit),
      parking: str(house.parking),
    },
    people: arr(state.people).map((p) => ({ id: str(p.id), name: str(p.name), role: str(p.role), note: str(p.note) })),
    schedule: arr(state.schedule).map((m) => ({ id: str(m.id), label: str(m.label), when: str(m.when), status: str(m.status), note: str(m.note) })),
    budget: shareBudget
      ? {
          target: str(budget.target),
          ceiling: str(budget.ceiling),
          note: str(budget.publicNote),
          ...(includePrivate
            ? {
                privateNote: str(budget.privateNote),
                lines: arr(budget.lines).map((l) => ({ id: str(l.id), label: str(l.label), amount: typeof l.amount === 'number' ? l.amount : null, note: str(l.note) })),
              }
            : {}),
        }
      : null,
    systems: arr(state.systems).map((s) => ({ id: str(s.id), label: str(s.label), included: !!s.included, note: str(s.note) })),
    rooms: arr(state.rooms).map((r) => ({ id: str(r.id), name: str(r.name), where: str(r.where), summary: str(r.summary), points: arr(r.points).map(str) })),
    style: {
      summary: str(style.summary),
      palette: arr(style.palette).map((s) => ({ name: str(s.name), hex: str(s.hex) })),
      materials: arr(style.materials).map(str),
      lighting: str(style.lighting),
      housework: arr(style.housework).map(str),
      catFriendly: arr(style.catFriendly).map(str),
    },
    siteNotes: arr(state.siteNotes).map((n) => ({
      id: str(n.id),
      time: str(n.time),
      title: str(n.title),
      body: str(n.body),
      attention: !!n.attention,
      fileId: n.fileId && embeddedIds.has(n.fileId) ? str(n.fileId) : null,
    })),
    todos: arr(state.todos)
      .filter((t) => t && keep(t.visibility))
      .map((t) => ({ id: str(t.id), title: str(t.title), note: str(t.note), done: !!t.done })),
    records: arr(state.records)
      .filter((r) => r && keep(r.visibility))
      .map((r) => ({ id: str(r.id), date: str(r.date), kind: str(r.kind), title: str(r.title), body: str(r.body) })),
    files,
  };
  return { payload, stats };
}

// ---------------------------------------------------------------- 加密

/** 与浏览器 crypto.subtle 完全互通：PBKDF2-SHA256 → AES-256-GCM，ct 末尾拼 16 字节 tag */
export function encryptPayload(plaintext, passcode, opts = {}) {
  const iter = opts.iterations ?? PBKDF2_ITERATIONS;
  const salt = crypto.randomBytes(SALT_BYTES);
  const iv = crypto.randomBytes(IV_BYTES);
  const key = crypto.pbkdf2Sync(Buffer.from(normalizePasscode(passcode), 'utf8'), salt, iter, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(Buffer.from(plaintext, 'utf8')), cipher.final()]);
  const ct = Buffer.concat([body, cipher.getAuthTag()]);
  key.fill(0);
  return {
    v: 1,
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iter,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ct: ct.toString('base64'),
  };
}

/** Node 端解密（构建后自检用） */
export function decryptEnvelope(envelope, passcode) {
  const salt = Buffer.from(envelope.salt, 'base64');
  const iv = Buffer.from(envelope.iv, 'base64');
  const ct = Buffer.from(envelope.ct, 'base64');
  const key = crypto.pbkdf2Sync(Buffer.from(normalizePasscode(passcode), 'utf8'), salt, envelope.iter, 32, 'sha256');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(ct.subarray(ct.length - 16));
  const out = Buffer.concat([decipher.update(ct.subarray(0, ct.length - 16)), decipher.final()]);
  key.fill(0);
  return out.toString('utf8');
}

// ---------------------------------------------------------------- 页面

const CSS = `
:root{--paper:#FAF9F6;--linen:#F2EFE9;--sand:#E6E1D8;--ink:#1C1B19;--ink-soft:#3A3835;--mute:#6E6A64;--stone:#A8A29A;--walnut:#7A5C43;--walnut-deep:#5C4331;--walnut-wash:#F1EAE2;--moss:#5E6B57;--rust:#9A5B3F;
--sans:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif;
--serif:"Songti SC","Noto Serif SC","Source Han Serif SC",STSong,Georgia,serif;--shadow:0 1px 2px rgba(28,27,25,.04),0 8px 24px -12px rgba(28,27,25,.10)}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.7;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;cursor:pointer}
img{max-width:100%;display:block}
.hidden{display:none!important}
.label{font-size:11px;letter-spacing:.18em;color:var(--mute);text-transform:uppercase}
/* 解锁界面 */
.lock{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px}
.lock-card{width:100%;max-width:360px;text-align:center}
.lock-mark{width:28px;height:1px;background:var(--walnut);margin:0 auto 28px}
.lock h1{font-family:var(--serif);font-weight:400;font-size:22px;letter-spacing:.12em;margin:0 0 6px}
.lock p{margin:0 0 28px;color:var(--mute);font-size:13px}
.lock form{display:flex;flex-direction:column;gap:12px}
.lock input{width:100%;padding:13px 14px;border:1px solid var(--sand);border-radius:10px;background:#fff;font:inherit;font-size:16px;color:var(--ink);outline:none;text-align:center;letter-spacing:.08em}
.lock input:focus{border-color:var(--walnut)}
.btn-primary{padding:12px 14px;border:0;border-radius:10px;background:var(--ink);color:var(--paper);letter-spacing:.2em}
.btn-primary[disabled]{opacity:.6;cursor:default}
.lock-msg{min-height:22px;font-size:13px;color:var(--rust);margin-top:4px}
/* 顶栏 */
.bar{position:sticky;top:0;z-index:20;background:rgba(250,249,246,.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--sand)}
.bar-in{max-width:1080px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;gap:10px}
.bar-title{flex:1;min-width:0;font-family:var(--serif);font-size:15px;letter-spacing:.08em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid var(--sand);border-radius:999px;background:#fff;font-size:13px;color:var(--ink-soft);text-decoration:none;white-space:nowrap}
.btn:hover{border-color:var(--walnut);color:var(--walnut-deep)}
.btn-ink{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.btn-ink:hover{color:#fff;background:var(--walnut-deep);border-color:var(--walnut-deep)}
/* 主体 */
main{max-width:1080px;margin:0 auto;padding:12px 20px 64px}
.hero{padding:40px 0 28px;border-bottom:1px solid var(--sand)}
.hero h1{font-family:var(--serif);font-weight:400;font-size:clamp(28px,5vw,44px);letter-spacing:.06em;margin:8px 0 22px;line-height:1.3}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1px;background:var(--sand);border:1px solid var(--sand);border-radius:14px;overflow:hidden;margin:0}
.facts div{background:#fff;padding:14px 16px}
.facts dt{font-size:11px;letter-spacing:.18em;color:var(--mute);margin:0}
.facts dd{margin:4px 0 0;font-size:15px;color:var(--ink)}
.hero-meta{margin-top:14px;font-size:12px;color:var(--stone)}
section{padding:44px 0 8px}
.sec-head{display:flex;align-items:baseline;gap:14px;margin-bottom:20px}
.sec-head h2{font-family:var(--serif);font-weight:400;font-size:24px;letter-spacing:.08em;margin:0}
.sec-head .label{color:var(--walnut)}
.card{background:#fff;border:1px solid var(--sand);border-radius:16px;padding:20px;box-shadow:var(--shadow)}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.two{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:820px){.two{grid-template-columns:1fr 1fr}}
.muted{color:var(--mute)}
.small{font-size:13px}
ul.dots{margin:10px 0 0;padding:0;list-style:none}
ul.dots li{position:relative;padding-left:16px;margin:6px 0;color:var(--ink-soft);font-size:14px}
ul.dots li::before{content:"";position:absolute;left:2px;top:.75em;width:5px;height:5px;border-radius:50%;background:var(--walnut-light,#A3846A)}
.room h3{font-family:var(--serif);font-weight:400;font-size:19px;margin:0;letter-spacing:.06em}
.room .where{font-size:11px;letter-spacing:.18em;color:var(--walnut);margin-left:8px}
.room p{margin:8px 0 0;color:var(--ink-soft)}
/* 户型图 */
.plan{margin:0;text-align:center}
.plan-main{background:#fff;border:1px solid var(--sand);border-radius:18px;padding:clamp(10px,3vw,28px);box-shadow:var(--shadow);cursor:zoom-in}
.plan-main img{margin:0 auto;max-height:78vh;object-fit:contain}
.plan figcaption{margin-top:12px;font-size:13px;color:var(--mute)}
.thumbs{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-top:14px}
.thumb{position:relative;border:1px solid var(--sand);border-radius:12px;overflow:hidden;background:var(--linen);aspect-ratio:4/3;padding:0;cursor:zoom-in}
.thumb img{width:100%;height:100%;object-fit:cover}
.thumb span{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 6px;font-size:12px;color:#fff;text-align:left;background:linear-gradient(transparent,rgba(28,27,25,.62));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gallery{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.placeholder{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:16px;border:1px dashed var(--stone);border-radius:12px;background:var(--linen);font-size:13px;color:var(--mute);aspect-ratio:4/3}
.placeholder strong{color:var(--ink-soft);font-weight:500;word-break:break-all}
/* 预算与系统 */
.budget-big{font-family:var(--serif);font-size:30px;letter-spacing:.04em;margin:6px 0 2px}
.sys{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--linen)}
.sys:first-of-type{border-top:0}
.tick{flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;margin-top:2px}
.tick.on{background:var(--walnut-wash);color:var(--walnut-deep)}
.tick.off{background:var(--linen);color:var(--stone)}
.sys b{font-weight:500}
table.lines{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}
table.lines td{padding:7px 0;border-top:1px solid var(--linen);vertical-align:top}
table.lines td:last-child{text-align:right;white-space:nowrap;color:var(--ink-soft)}
/* 风格 */
.swatches{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));margin:16px 0}
.swatch{border:1px solid var(--sand);border-radius:12px;overflow:hidden;background:#fff}
.swatch i{display:block;height:64px}
.swatch div{padding:8px 10px;font-size:12px}
.swatch small{display:block;color:var(--stone);font-family:ui-monospace,Menlo,monospace;font-size:11px}
/* 现场与进度 */
.note{display:flex;gap:14px;padding:14px 0;border-top:1px solid var(--linen)}
.note:first-child{border-top:0}
.note .time{flex:none;min-width:48px;font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--walnut);padding-top:2px}
.note h4{margin:0;font-size:15px;font-weight:500}
.note p{margin:4px 0 0;color:var(--ink-soft);font-size:14px;white-space:pre-wrap}
.note .mini{flex:none;width:84px;height:63px;border-radius:8px;overflow:hidden;border:1px solid var(--sand);padding:0;cursor:zoom-in;background:var(--linen)}
.note .mini img{width:100%;height:100%;object-fit:cover}
.flag{display:inline-block;margin-left:8px;padding:0 8px;border-radius:999px;background:#F6E7DF;color:var(--rust);font-size:11px;letter-spacing:.1em;vertical-align:2px}
.steps{list-style:none;margin:0;padding:0}
.steps li{position:relative;padding:0 0 18px 28px}
.steps li::before{content:"";position:absolute;left:7px;top:10px;bottom:-4px;width:1px;background:var(--sand)}
.steps li:last-child::before{display:none}
.steps .dot{position:absolute;left:2px;top:6px;width:11px;height:11px;border-radius:50%;border:1px solid var(--stone);background:var(--paper)}
.steps .done .dot{background:var(--moss);border-color:var(--moss)}
.steps .doing .dot{background:var(--walnut);border-color:var(--walnut)}
.steps b{font-weight:500}
.steps .when{margin-left:8px;font-size:12px;color:var(--walnut)}
.steps p{margin:2px 0 0;font-size:13px;color:var(--mute)}
.todo{display:flex;gap:10px;padding:9px 0;border-top:1px solid var(--linen);font-size:14px}
.todo:first-child{border-top:0}
.box{flex:none;width:16px;height:16px;margin-top:4px;border:1px solid var(--stone);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff}
.todo.done .box{background:var(--moss);border-color:var(--moss)}
.todo.done .t{color:var(--stone);text-decoration:line-through}
.rec{padding:12px 0;border-top:1px solid var(--linen)}
.rec:first-child{border-top:0}
.rec .meta{font-size:12px;color:var(--walnut);letter-spacing:.06em}
.rec p{margin:4px 0 0;font-size:14px;color:var(--ink-soft);white-space:pre-wrap}
footer{max-width:1080px;margin:0 auto;padding:24px 20px 48px;border-top:1px solid var(--sand);font-size:12px;color:var(--stone)}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:60;background:var(--ink);color:var(--paper);padding:10px 18px;border-radius:999px;font-size:13px;box-shadow:var(--shadow);max-width:90vw;text-align:center}
.sheet{position:fixed;inset:0;z-index:55;background:rgba(28,27,25,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}
@media(min-width:640px){.sheet{align-items:center}}
.sheet-card{width:100%;max-width:640px;background:var(--paper);border-radius:16px;padding:16px;box-shadow:var(--shadow)}
.sheet-head{display:flex;align-items:center;gap:12px;justify-content:space-between;font-size:13px;color:var(--mute);margin-bottom:10px}
.sheet-text{width:100%;height:55vh;border:1px solid var(--sand);border-radius:10px;padding:12px;font:inherit;font-size:14px;line-height:1.7;background:#fff;color:var(--ink);resize:none}
/* 灯箱 */
.lb{position:fixed;inset:0;z-index:50;background:rgba(20,19,17,.97);display:flex;flex-direction:column}
.lb-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:56px 12px 12px}
.lb-stage img{max-width:100%;max-height:100%;object-fit:contain;user-select:none;-webkit-user-select:none}
.lb-cap{color:#E6E1D8;font-size:13px;text-align:center;padding:8px 56px 20px;min-height:44px}
.lb-btn{position:absolute;border:0;background:rgba(250,249,246,.12);color:#FAF9F6;width:44px;height:44px;border-radius:50%;font-size:20px;line-height:44px;padding:0}
.lb-btn:hover{background:rgba(250,249,246,.24)}
.lb-close{top:10px;right:12px}
.lb-prev{left:12px;top:50%;margin-top:-22px}
.lb-next{right:12px;top:50%;margin-top:-22px}
.lb-count{position:absolute;top:20px;left:20px;color:#A8A29A;font-size:12px;letter-spacing:.12em}
@media(max-width:640px){.bar-in{padding:8px 14px;gap:6px}.btn{padding:6px 10px;font-size:12px}.btn .lg{display:none}main{padding:8px 16px 56px}.gallery{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}.hero{padding-top:28px}section{padding-top:36px}.lb-prev,.lb-next{top:auto;bottom:14px;margin-top:0}}
`;

/**
 * 浏览器端代码。整个函数原样（toString）内联进 index.html，
 * 运行时只从 ./payload.enc.json 取密文，页面本身不含任何房屋内容。
 * 所有内容都用 textContent / 节点构造写入，不拼 innerHTML。
 */
/* eslint-disable */
function clientApp() {
  'use strict';
  var PAYLOAD_URL = './payload.enc.json';
  var KEY_STORE = 'renovation-pages:key:v1';
  var appEl = document.getElementById('app');
  var lockEl = document.getElementById('lock');
  var form = document.getElementById('lock-form');
  var input = document.getElementById('lock-input');
  var submit = document.getElementById('lock-submit');
  var msg = document.getElementById('lock-msg');
  var envelopePromise = null;
  var data = null;

  var HOUSE_FIELDS = [
    ['area', '面积'], ['layout', '格局'], ['floor', '楼层'], ['handover', '交付现状'], ['household', '常住成员'],
    ['community', '小区'], ['unit', '楼栋房号'], ['parking', '车位'],
  ];
  var CORE = { area: 1, layout: 1, floor: 1, handover: 1, household: 1 };
  var PLAN_CATEGORY = '02-户型与复尺';
  var SITE_CATEGORY = '03-现场与验房实拍';

  function b64ToBytes(s) {
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function store(op, value) {
    try {
      if (op === 'get') return sessionStorage.getItem(KEY_STORE);
      if (op === 'set') sessionStorage.setItem(KEY_STORE, value);
      if (op === 'del') sessionStorage.removeItem(KEY_STORE);
    } catch (e) { /* 隐私模式下 sessionStorage 可能不可用 */ }
    return null;
  }

  function loadEnvelope() {
    if (!envelopePromise) {
      envelopePromise = fetch(PAYLOAD_URL, { cache: 'no-cache', credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error('fetch'); return r.json(); })
        .then(function (env) {
          if (!env || env.v !== 1 || env.alg !== 'AES-256-GCM' || env.kdf !== 'PBKDF2-SHA256' || typeof env.iter !== 'number' || env.iter < 100000 || env.iter > 10000000) throw new Error('format');
          return env;
        });
      envelopePromise.catch(function () { envelopePromise = null; });
    }
    return envelopePromise;
  }

  async function deriveKey(passcode, env) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passcode), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64ToBytes(env.salt), iterations: env.iter, hash: 'SHA-256' },
      base,
      { name: 'AES-GCM', length: 256 },
      true,
      ['decrypt'],
    );
  }

  async function decryptWith(key, env) {
    var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(env.iv) }, key, b64ToBytes(env.ct));
    var obj = JSON.parse(new TextDecoder().decode(plain));
    if (!obj || obj.format !== 'renovation-pages') throw new Error('format');
    return obj;
  }

  function setBusy(busy, text) {
    submit.disabled = busy;
    input.disabled = busy;
    submit.textContent = busy ? '正在解锁…' : '查看';
    msg.textContent = text || '';
  }

  async function unlock(passcode) {
    if (!window.crypto || !crypto.subtle) {
      msg.textContent = '这个浏览器不支持本地解密，请用 https 链接，或换系统浏览器打开。';
      return;
    }
    setBusy(true);
    var env;
    try {
      env = await loadEnvelope();
    } catch (e) {
      setBusy(false, '资料加载失败，请检查网络后再试。');
      return;
    }
    try {
      var key = await deriveKey(passcode, env);
      var obj = await decryptWith(key, env);
      var raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
      store('set', JSON.stringify({ salt: env.salt, key: bytesToB64(raw) }));
      setBusy(false);
      input.value = '';
      show(obj);
    } catch (e) {
      setBusy(false, '口令不对，请再试一次。');
      input.select();
    }
  }

  async function tryResume() {
    var saved = store('get');
    if (!saved || !window.crypto || !crypto.subtle) return false;
    try {
      var s = JSON.parse(saved);
      var env = await loadEnvelope();
      if (s.salt !== env.salt) throw new Error('stale');
      var key = await crypto.subtle.importKey('raw', b64ToBytes(s.key), { name: 'AES-GCM' }, false, ['decrypt']);
      show(await decryptWith(key, env));
      return true;
    } catch (e) {
      store('del');
      return false;
    }
  }

  function lock() {
    store('del');
    data = null;
    closeLightbox();
    document.querySelectorAll('.sheet,.toast').forEach(function (el) { el.remove(); });
    appEl.replaceChildren();
    appEl.classList.add('hidden');
    lockEl.classList.remove('hidden');
    window.scrollTo(0, 0);
    input.focus();
  }

  // ------------------------------------------------------------ 渲染工具

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v);
      }
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c === null || c === undefined || c === false || c === '') return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.append(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function safeImg(dataUrl, alt) {
    var img = document.createElement('img');
    if (typeof dataUrl === 'string' && /^data:image\/[a-z0-9.+-]+;base64,/i.test(dataUrl)) img.src = dataUrl;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  }
  function filled(s) { return typeof s === 'string' && s.trim().length > 0; }
  function stripExt(name) { return String(name || '').replace(/\.[a-z0-9]{2,5}$/i, ''); }
  function section(label, title, body) {
    return h('section', null, h('div', { class: 'sec-head' }, h('span', { class: 'label', text: label }), h('h2', { text: title })), body);
  }
  function dots(items) {
    var list = (items || []).filter(filled);
    if (!list.length) return null;
    return h('ul', { class: 'dots' }, list.map(function (t) { return h('li', { text: t }); }));
  }
  function caption(f) { return [stripExt(f.name), f.note].filter(filled).join(' · '); }
  function skippedText(f) {
    if (f.skipped === 'video') return '实拍视频体积较大，请在主站播放';
    if (f.skipped === 'too-large') return '图片较大，未打包进本页，请在主站查看';
    if (f.skipped === 'unavailable') return '文件不在本地数据目录里，请在主站查看';
    return '请在主站查看';
  }
  function placeholder(f) {
    return h('div', { class: 'placeholder' }, h('strong', { text: stripExt(f.name) }), h('span', { text: skippedText(f) }));
  }

  // ------------------------------------------------------------ 灯箱

  var lb = null;
  function openLightbox(items, index) {
    if (!items.length) return;
    closeLightbox();
    var i = index || 0;
    var stage = h('div', { class: 'lb-stage' });
    var cap = h('div', { class: 'lb-cap' });
    var count = h('div', { class: 'lb-count' });
    function render() {
      var it = items[i];
      stage.replaceChildren(safeImg(it.dataUrl, caption(it)));
      cap.textContent = caption(it);
      count.textContent = items.length > 1 ? (i + 1) + ' / ' + items.length : '';
    }
    function go(d) { i = (i + d + items.length) % items.length; render(); }
    var root = h('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true' },
      count, stage, cap,
      h('button', { class: 'lb-btn lb-close', type: 'button', 'aria-label': '关闭', text: '×', onclick: closeLightbox }),
      items.length > 1 ? h('button', { class: 'lb-btn lb-prev', type: 'button', 'aria-label': '上一张', text: '‹', onclick: function (e) { e.stopPropagation(); go(-1); } }) : null,
      items.length > 1 ? h('button', { class: 'lb-btn lb-next', type: 'button', 'aria-label': '下一张', text: '›', onclick: function (e) { e.stopPropagation(); go(1); } }) : null,
    );
    stage.addEventListener('click', function (e) { if (e.target === stage) closeLightbox(); });
    var sx = null, sy = null;
    root.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = sy = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && items.length > 1) go(dx < 0 ? 1 : -1);
    });
    function onKey(e) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    }
    window.addEventListener('keydown', onKey);
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.appendChild(root);
    lb = { root: root, onKey: onKey, prevOverflow: prevOverflow };
    render();
  }
  function closeLightbox() {
    if (!lb) return;
    window.removeEventListener('keydown', lb.onKey);
    document.body.style.overflow = lb.prevOverflow;
    lb.root.remove();
    lb = null;
  }
  function thumb(f, list, index) {
    return h('button', { class: 'thumb', type: 'button', onclick: function () { openLightbox(list, index); } }, safeImg(f.dataUrl, stripExt(f.name)), h('span', { text: stripExt(f.name) }));
  }
  function gallery(files) {
    var imgs = files.filter(function (f) { return f.dataUrl; });
    return h('div', { class: 'gallery' }, files.map(function (f) {
      return f.dataUrl ? thumb(f, imgs, imgs.indexOf(f)) : placeholder(f);
    }));
  }

  // ------------------------------------------------------------ 复制与提示

  function toast(text) {
    var t = h('div', { class: 'toast', role: 'status', text: text });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* 退回旧办法 */ }
    var ta = h('textarea', { readonly: '' });
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  /** 微信内置浏览器等不让自动复制时，弹出全文让人长按手动复制 */
  function showCopySheet(text) {
    var ta = h('textarea', { class: 'sheet-text', readonly: '', 'aria-label': '需求书全文' });
    ta.value = text;
    var root = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'sheet-card' },
        h('div', { class: 'sheet-head' }, h('span', { text: '这个浏览器不让自动复制，请长按下面的文字全选复制' }),
          h('button', { class: 'btn', type: 'button', text: '关闭', onclick: function () { root.remove(); } })),
        ta));
    root.addEventListener('click', function (e) { if (e.target === root) root.remove(); });
    document.body.appendChild(root);
    ta.focus();
    ta.select();
  }
  function line(s) { return String(s || '').replace(/\s*\n+\s*/g, ' ').trim(); }
  function briefText(d) {
    var hs = d.house, out = [];
    out.push('【' + [hs.name, hs.area].filter(filled).join('（') + (filled(hs.area) && filled(hs.name) ? '）' : '') + '装修需求】');
    out.push('');
    var basics = [hs.community, hs.unit, hs.floor, hs.layout, hs.handover, hs.parking].map(line).filter(Boolean);
    if (basics.length) out.push(basics.join('，') + '。');
    if (d.people.length) out.push('住的人：' + d.people.map(function (p) { return p.name + (filled(p.role) ? '（' + p.role + '）' : ''); }).join('、') + '。');
    else if (filled(hs.household)) out.push('住的人：' + line(hs.household) + '。');
    if (d.budget) { out.push(''); out.push('预算：' + [d.budget.target, d.budget.ceiling].filter(filled).join('，') + '。' + line(d.budget.note)); }
    var sys = d.systems.filter(function (s) { return s.included; });
    if (sys.length) {
      out.push(''); out.push('要做的系统：');
      sys.forEach(function (s, i) { out.push((i + 1) + '. ' + s.label + (filled(s.note) ? '：' + line(s.note) : '')); });
    }
    if (d.rooms.length) {
      out.push(''); out.push('各个房间：');
      d.rooms.forEach(function (r) {
        out.push('· ' + r.name + (filled(r.where) ? '（' + r.where + '）' : '') + (filled(r.summary) ? '：' + line(r.summary) : ''));
        r.points.filter(filled).forEach(function (p) { out.push('  - ' + line(p)); });
      });
    }
    var st = d.style;
    out.push('');
    if (filled(st.summary)) out.push('风格：' + line(st.summary));
    if (st.palette.length) out.push('色板：' + st.palette.map(function (s) { return s.name + (filled(s.hex) ? ' ' + s.hex : ''); }).join('、'));
    if (st.materials.length) out.push('材质：' + st.materials.map(line).join('；'));
    if (filled(st.lighting)) out.push('灯光：' + line(st.lighting));
    if (st.housework.length) out.push('家务：' + st.housework.map(line).join('；'));
    if (st.catFriendly.length) out.push('宠物：' + st.catFriendly.map(line).join('；'));
    var att = d.siteNotes.filter(function (n) { return n.attention; });
    if (att.length) { out.push(''); out.push('现场要留意：'); att.forEach(function (n) { out.push('· ' + n.title + (filled(n.body) ? '：' + line(n.body) : '')); }); }
    var open = d.todos.filter(function (t) { return !t.done; });
    if (open.length) { out.push(''); out.push('待办：'); open.forEach(function (t) { out.push('· ' + line(t.title)); }); }
    out.push('');
    out.push('户型图和现场照片见资料页，具体尺寸以现场复尺为准。');
    return out.join('\n');
  }

  // ------------------------------------------------------------ 页面

  function show(d) {
    data = d;
    d.people = d.people || []; d.schedule = d.schedule || []; d.systems = d.systems || []; d.rooms = d.rooms || [];
    d.siteNotes = d.siteNotes || []; d.todos = d.todos || []; d.records = d.records || []; d.files = d.files || [];
    d.style = d.style || {}; ['palette', 'materials', 'housework', 'catFriendly'].forEach(function (k) { d.style[k] = d.style[k] || []; });
    d.house = d.house || {};

    var hs = d.house;
    var files = d.files;
    var plans = files.filter(function (f) { return f.category === PLAN_CATEGORY && f.kind === 'image'; });
    var siteImgs = files.filter(function (f) { return f.category === SITE_CATEGORY && f.kind === 'image'; });
    var videos = files.filter(function (f) { return f.kind === 'video'; });
    var others = files.filter(function (f) { return f.kind === 'image' && f.category !== PLAN_CATEGORY && f.category !== SITE_CATEGORY; });
    var byId = {};
    files.forEach(function (f) { byId[f.id] = f; });
    var siteList = siteImgs.filter(function (f) { return f.dataUrl; });

    var actions = [
      h('button', { class: 'btn btn-ink', type: 'button', onclick: async function () {
        var text = briefText(data);
        if (await copyText(text)) toast('需求书已复制，可以直接粘贴到微信或 AI');
        else showCopySheet(text);
      } }, '复制', h('span', { class: 'lg', text: '需求书' })),
    ];
    if (typeof d.repo === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(d.repo)) {
      actions.push(h('a', { class: 'btn', href: 'https://github.com/' + d.repo + '/issues/new/choose', target: '_blank', rel: 'noopener noreferrer' }, '提', h('span', { class: 'lg', text: '修改' }), '意见'));
    }
    actions.push(h('button', { class: 'btn', type: 'button', onclick: lock, title: '清除本标签页的解锁状态' }, '锁定'));

    var bar = h('header', { class: 'bar' }, h('div', { class: 'bar-in' }, h('div', { class: 'bar-title', text: hs.name || '装修资料' }), actions));

    var facts = HOUSE_FIELDS.filter(function (f) { return CORE[f[0]] ? true : filled(hs[f[0]]); })
      .map(function (f) { return h('div', null, h('dt', { text: f[1] }), h('dd', { text: filled(hs[f[0]]) ? hs[f[0]] : '—' })); });
    var hero = h('div', { class: 'hero' },
      h('div', { class: 'label', text: '装修资料 · 只读' }),
      h('h1', { text: hs.name || '我们的新家' }),
      h('dl', { class: 'facts' }, facts),
      h('div', { class: 'hero-meta', text: filled(d.updatedAt) ? '资料更新于 ' + d.updatedAt.slice(0, 10) : '' }),
    );

    var parts = [hero];

    // 户型图
    if (plans.length) {
      var planImgs = plans.filter(function (f) { return f.dataUrl; });
      var first = planImgs[0];
      var planBody = [];
      if (first) {
        planBody.push(h('figure', { class: 'plan' },
          h('div', { class: 'plan-main', role: 'button', tabindex: '0', 'aria-label': '放大户型图', onclick: function () { openLightbox(planImgs, 0); },
            onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(planImgs, 0); } } }, safeImg(first.dataUrl, stripExt(first.name))),
          h('figcaption', { text: caption(first) + '　点击放大' }),
        ));
      }
      var rest = plans.filter(function (f) { return f !== first; });
      if (rest.length) planBody.push(h('div', { class: 'thumbs' }, rest.map(function (f) { return f.dataUrl ? thumb(f, planImgs, planImgs.indexOf(f)) : placeholder(f); })));
      parts.push(section('Floor Plan', '户型图', planBody));
    }

    // 房间
    if (d.rooms.length) {
      parts.push(section('Rooms', '房间分工', h('div', { class: 'grid' }, d.rooms.map(function (r) {
        return h('article', { class: 'card room' },
          h('h3', null, r.name, filled(r.where) ? h('span', { class: 'where', text: r.where }) : null),
          filled(r.summary) ? h('p', { text: r.summary }) : null,
          dots(r.points));
      }))));
    }

    // 住的人
    if (d.people.length) {
      parts.push(section('Household', '住的人', h('div', { class: 'grid' }, d.people.map(function (p) {
        return h('div', { class: 'card' }, h('b', { text: p.name }), filled(p.role) ? h('span', { class: 'muted small', text: '　' + p.role }) : null, filled(p.note) ? h('p', { class: 'small muted', text: p.note }) : null);
      }))));
    }

    // 预算与系统
    var budgetCard = null;
    if (d.budget) {
      var b = d.budget;
      var lines = Array.isArray(b.lines) && b.lines.length
        ? h('table', { class: 'lines' }, h('tbody', null, b.lines.map(function (l) {
          return h('tr', null, h('td', null, l.label, filled(l.note) ? h('div', { class: 'muted small', text: l.note }) : null), h('td', { text: typeof l.amount === 'number' ? l.amount.toLocaleString('zh-CN') + ' 元' : '待定' }));
        })))
        : null;
      budgetCard = h('div', { class: 'card' },
        h('div', { class: 'label', text: '预算' }),
        h('div', { class: 'budget-big', text: b.target || '待定' }),
        filled(b.ceiling) ? h('div', { class: 'muted small', text: b.ceiling }) : null,
        filled(b.note) ? h('p', { class: 'small', text: b.note }) : null,
        filled(b.privateNote) ? h('p', { class: 'small muted', text: b.privateNote }) : null,
        lines);
    }
    var sysCard = d.systems.length ? h('div', { class: 'card' },
      h('div', { class: 'label', text: '全屋舒适系统' }),
      h('div', null, d.systems.map(function (s) {
        return h('div', { class: 'sys' }, h('span', { class: 'tick ' + (s.included ? 'on' : 'off'), text: s.included ? '✓' : '—' }),
          h('div', null, h('b', { text: s.label }), s.included ? null : h('span', { class: 'muted small', text: '　暂不做' }), filled(s.note) ? h('div', { class: 'muted small', text: s.note }) : null));
      }))) : null;
    if (budgetCard || sysCard) parts.push(section('Budget & Systems', '预算与舒适系统', h('div', { class: 'two' }, budgetCard, sysCard)));

    // 风格
    var st = d.style;
    var swatches = st.palette.length ? h('div', { class: 'swatches' }, st.palette.map(function (s) {
      var chip = h('i');
      if (/^#[0-9a-f]{3,8}$/i.test(s.hex || '')) chip.style.backgroundColor = s.hex;
      return h('div', { class: 'swatch' }, chip, h('div', null, s.name, h('small', { text: s.hex })));
    })) : null;
    var styleCard = (filled(st.summary) || swatches || st.materials.length || filled(st.lighting)) ? h('div', { class: 'card' },
      h('div', { class: 'label', text: '风格与色板' }),
      filled(st.summary) ? h('p', { text: st.summary }) : null,
      swatches,
      st.materials.length ? h('div', null, h('div', { class: 'label', text: '材质' }), dots(st.materials)) : null,
      filled(st.lighting) ? h('p', { class: 'small' }, h('b', { text: '灯光　' }), st.lighting) : null) : null;
    var houseworkCard = (st.housework.length || st.catFriendly.length) ? h('div', { class: 'card' },
      st.housework.length ? h('div', null, h('div', { class: 'label', text: '家务动线' }), dots(st.housework)) : null,
      st.catFriendly.length ? h('div', null, h('div', { class: 'label', text: '宠物友好' }), dots(st.catFriendly)) : null) : null;
    if (styleCard || houseworkCard) parts.push(section('Style', '风格与家务动线', h('div', { class: 'two' }, styleCard, houseworkCard)));

    // 现场
    var siteBody = [];
    if (siteImgs.length) siteBody.push(gallery(siteImgs));
    if (videos.length) siteBody.push(h('div', { class: 'gallery' }, videos.map(placeholder)));
    if (d.siteNotes.length) {
      siteBody.push(h('div', { class: 'card' }, h('div', { class: 'label', text: '实拍观察' }), h('div', null, d.siteNotes.map(function (n) {
        var f = n.fileId ? byId[n.fileId] : null;
        var mini = f && f.dataUrl ? h('button', { class: 'mini', type: 'button', 'aria-label': '放大', onclick: function () {
          var list = siteList.indexOf(f) > -1 ? siteList : [f];
          openLightbox(list, list.indexOf(f));
        } }, safeImg(f.dataUrl, stripExt(f.name))) : null;
        return h('div', { class: 'note' }, h('div', { class: 'time', text: n.time || '' }),
          h('div', null, h('h4', null, n.title, n.attention ? h('span', { class: 'flag', text: '留意' }) : null), filled(n.body) ? h('p', { text: n.body }) : null),
          mini);
      }))));
    }
    if (siteBody.length) {
      siteBody.forEach(function (el, i) { if (i) el.style.marginTop = '14px'; });
      parts.push(section('On Site', '现场实拍', siteBody));
    }
    if (others.length) parts.push(section('References', '参考与方案图', gallery(others)));

    // 进度、待办、记录
    var stepsCard = d.schedule.length ? h('div', { class: 'card' }, h('div', { class: 'label', text: '进度节点' }), h('ol', { class: 'steps' }, d.schedule.map(function (m) {
      return h('li', { class: m.status === 'done' ? 'done' : m.status === 'doing' ? 'doing' : 'pending' }, h('span', { class: 'dot' }),
        h('b', { text: m.label }), filled(m.when) ? h('span', { class: 'when', text: m.when }) : null, filled(m.note) ? h('p', { text: m.note }) : null);
    }))) : null;
    var todoCard = d.todos.length ? h('div', { class: 'card' }, h('div', { class: 'label', text: '待办' }), h('div', null, d.todos.map(function (t) {
      return h('div', { class: 'todo' + (t.done ? ' done' : '') }, h('span', { class: 'box', text: t.done ? '✓' : '' }),
        h('div', null, h('div', { class: 't', text: t.title }), filled(t.note) ? h('div', { class: 'muted small', text: t.note }) : null));
    }))) : null;
    if (stepsCard || todoCard) parts.push(section('Progress', '进度与待办', h('div', { class: 'two' }, stepsCard, todoCard)));
    if (d.records.length) {
      parts.push(section('Records', '记录', h('div', { class: 'card' }, d.records.map(function (r) {
        return h('div', { class: 'rec' }, h('div', { class: 'meta', text: [r.date, r.kind].filter(filled).join(' · ') }), h('b', { text: r.title }), filled(r.body) ? h('p', { text: r.body }) : null);
      }))));
    }

    var foot = h('footer', null,
      '本页内容只在你的浏览器里解密，服务器上只有密文。离开前可点「锁定」，关闭标签页后需要重新输入口令。',
      filled(d.generatedAt) ? h('div', { text: '生成于 ' + d.generatedAt.slice(0, 16).replace('T', ' ') + ' UTC' }) : null);

    appEl.replaceChildren(bar, h('main', null, parts), foot);
    lockEl.classList.add('hidden');
    appEl.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var pass = String(input.value || '').normalize('NFC').trim();
    if (!pass) { msg.textContent = '请输入口令'; return; }
    unlock(pass);
  });

  tryResume().then(function (ok) {
    if (!ok) { lockEl.classList.remove('hidden'); input.focus(); }
  });
  loadEnvelope().catch(function () { /* 解锁时再提示 */ });
}
/* eslint-enable */

export function renderIndexHtml() {
  const script = `\n(${clientApp.toString()})();\n`;
  const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${hash}'`,
    "style-src 'unsafe-inline'",
    'img-src data:',
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="theme-color" content="#FAF9F6">
<title>${PAGE_TITLE}</title>
<style>${CSS}</style>
</head>
<body>
<div id="lock" class="lock hidden">
  <div class="lock-card">
    <div class="lock-mark"></div>
    <h1>${PAGE_TITLE}</h1>
    <p>请输入口令查看</p>
    <form id="lock-form" autocomplete="on">
      <input id="lock-input" type="password" name="password" autocomplete="current-password" placeholder="口令" aria-label="口令" required>
      <button id="lock-submit" class="btn-primary" type="submit">查看</button>
    </form>
    <div id="lock-msg" class="lock-msg" role="alert"></div>
  </div>
</div>
<div id="app" class="hidden"></div>
<noscript><p style="text-align:center;padding:40px;color:#6E6A64">需要开启 JavaScript 才能查看。</p></noscript>
<script>${script}</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- 主流程

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function build(opts, log = console.log) {
  if (!opts.dataDir) throw new Error('缺少数据目录：用 --data <dir> 或环境变量 DATA_DIR 指定');
  const dataDir = path.resolve(opts.dataDir);
  const stateFile = path.join(dataDir, STATE_FILENAME);
  if (!fs.existsSync(stateFile)) throw new Error(`数据目录里没有 ${STATE_FILENAME}：${dataDir}`);
  if (!opts.passcode) throw new Error('缺少口令：用 PAGES_PASSCODE（推荐）、EDITOR_PASSCODE 或 --passcode 指定');
  if (opts.passcode.length < 8) throw new Error('口令至少 8 个字符');
  if (PUBLIC_DEMO_PASSCODES.has(opts.passcode)) throw new Error('不能用仓库里公开的示例口令加密，请换一个');

  const outDir = path.resolve(opts.outDir || DEFAULT_OUT);
  const inside = (child, parent) => child === parent || child.startsWith(parent + path.sep);
  if (outDir === REPO_ROOT || inside(outDir, path.join(REPO_ROOT, 'src')) || inside(outDir, path.join(REPO_ROOT, 'public'))) {
    throw new Error('输出目录不能是仓库根目录、src/ 或 public/，请用默认的 dist-pages');
  }
  if (inside(outDir, dataDir) || inside(dataDir, outDir)) throw new Error('输出目录不能和数据目录重叠');

  const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  const { payload, stats } = buildPayload(state, dataDir, opts);
  const plaintext = JSON.stringify(payload);
  const envelope = encryptPayload(plaintext, opts.passcode, { iterations: opts.iterations });

  // 自检：能解开，且明文一致
  if (decryptEnvelope(envelope, opts.passcode) !== plaintext) throw new Error('加密自检失败');

  fs.mkdirSync(outDir, { recursive: true });
  const envelopeText = JSON.stringify(envelope);
  fs.writeFileSync(path.join(outDir, PAYLOAD_FILENAME), envelopeText);
  fs.writeFileSync(path.join(outDir, 'index.html'), renderIndexHtml());
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

  log(`已生成 ${path.relative(process.cwd(), outDir) || '.'}/：index.html、${PAYLOAD_FILENAME}（${formatBytes(envelopeText.length)}）、.nojekyll`);
  log(`  图片打包 ${stats.images} 张（${formatBytes(stats.imageBytes)}）；超过 ${opts.maxImageKb ?? DEFAULT_MAX_IMAGE_KB} KB 跳过 ${stats.skippedLarge} 张；视频 ${stats.skippedVideo} 个只列名字；找不到 ${stats.unavailable} 个；未打包的私密/合同文件 ${stats.excludedFiles} 个`);
  log(`  房间 ${payload.rooms.length} 个、系统 ${payload.systems.length} 项、待办 ${payload.todos.length} 条、记录 ${payload.records.length} 条${opts.includePrivate ? '（含私密内容）' : '（仅公开内容）'}`);
  if (envelopeText.length > 25 * 1024 * 1024) log('  提示：载荷超过 25 MB，手机打开会比较慢，可以调小 --max-image-kb。');
  return { outDir, payload, envelope, stats };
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
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      console.log(HELP);
    } else {
      if (process.argv.slice(2).some((a) => a === '--passcode' || a.startsWith('--passcode='))) {
        console.warn('提示：命令行里的口令会留在 shell 历史里，下次可以改用 PAGES_PASSCODE 环境变量。');
      }
      build(opts);
    }
  } catch (err) {
    console.error(`构建失败：${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
