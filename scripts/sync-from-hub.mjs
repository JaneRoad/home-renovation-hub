#!/usr/bin/env node
// 本地 Agent 一键拉取协同站最新上下文（只读）
//
// 用法：
//   HUB_URL=https://house.example.com AGENT_API_TOKEN=... npm run sync
//   npm run sync -- --out ../00-Agent同步上下文.md --json ./hub-context.json --files ./hub-files
//
// 默认把 Markdown 写到当前目录的 00-Agent同步上下文.md；--files 会把全部文件下载到指定目录（按分类分子目录，大小一致的跳过）。
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

function loadDotEnv(file = '.env') {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

loadDotEnv();
const base = (arg('url', process.env.HUB_URL || process.env.PUBLIC_BASE_URL || 'http://127.0.0.1:3000') || '').replace(/\/+$/, '');
const token = arg('token', process.env.AGENT_API_TOKEN);
if (!token) {
  console.error('缺少 AGENT_API_TOKEN（环境变量、.env 或 --token）');
  process.exit(1);
}
const headers = { authorization: `Bearer ${token}` };
const out = path.resolve(arg('out', '00-Agent同步上下文.md'));
const jsonOut = arg('json');
const filesDir = arg('files');

async function get(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} → ${res.status} ${await res.text()}`);
  return res;
}

const md = await (await get(`${base}/api/agent/context?format=markdown`)).text();
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out + '.tmp', md);
fs.renameSync(out + '.tmp', out);
console.log(`上下文 → ${out}（${md.length} 字符）`);

if (jsonOut || filesDir) {
  const data = await (await get(`${base}/api/agent/context?format=json`)).json();
  if (jsonOut) {
    fs.writeFileSync(path.resolve(jsonOut), JSON.stringify(data, null, 2));
    console.log(`JSON → ${path.resolve(jsonOut)}`);
  }
  if (filesDir) {
    let fetched = 0;
    let skipped = 0;
    for (const f of data.files) {
      const safe = f.name.replace(/[\\/:*?"<>|]/g, '_');
      const target = path.resolve(filesDir, f.category, safe);
      if (fs.existsSync(target) && fs.statSync(target).size === f.size) {
        skipped += 1;
        continue;
      }
      if (!f.available) {
        console.log(`跳过（服务器上还没有）：${f.name}`);
        continue;
      }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const res = await get(`${base}/api/agent/files/${encodeURIComponent(f.id)}`);
      await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(target + '.part'));
      fs.renameSync(target + '.part', target);
      fetched += 1;
      console.log(`下载 ${f.category}/${safe}`);
    }
    console.log(`文件：新下载 ${fetched} 个，已是最新 ${skipped} 个 → ${path.resolve(filesDir)}`);
  }
}
