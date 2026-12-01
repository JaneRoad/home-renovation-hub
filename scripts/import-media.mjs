#!/usr/bin/env node
// 把体积较大的媒体文件（比如实拍视频）直接放到站点的数据目录（大文件不打进镜像，也不进 Git）
//
// 本机：  npm run media:import -- --file ./walkthrough.mp4
//           → 复制到 ./data/uploads/03-现场与验房实拍/walkthrough.mp4
//         npm run media:import -- --file ./walkthrough.mp4 --data /path/to/data --category 03-现场与验房实拍 --name 实拍视频.mp4
// 服务器：npm run media:import -- --file ./walkthrough.mp4 --remote user@your-server:/srv/home-renovation-hub/data
//         （用 rsync 上传；之后在服务器上执行 sudo chown -R 1000:1000 data/uploads，容器以 uid 1000 运行）
//
// 说明：
// - 如果 hub-state.json 里已经登记了同一路径（uploads/ 下的相对路径）的文件，文件一到位刷新页面就能用，
//   登记时大小为 0 的会在下次启动时自动补上大小。
// - 没有登记过的新文件，更推荐直接在网页“资料”里上传，站点会自动登记。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const CATEGORIES = ['01-合同与费用', '02-户型与复尺', '03-现场与验房实拍', '04-灵感参考图', '05-预算与报价', '06-设计方案与纪要'];

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const file = arg('file');
if (!file) {
  console.error('用 --file 指定要导入的文件，例如：npm run media:import -- --file ./walkthrough.mp4');
  process.exit(1);
}
const source = path.resolve(file);
if (!fs.existsSync(source)) {
  console.error(`找不到文件：${source}`);
  process.exit(1);
}
const category = arg('category', '03-现场与验房实拍');
if (!CATEGORIES.includes(category)) {
  console.error(`未知分类：${category}\n可选：${CATEGORIES.join('、')}`);
  process.exit(1);
}
const keyName = path.basename(arg('name', path.basename(source)));
const size = fs.statSync(source).size;
const remote = arg('remote');

if (remote) {
  const dest = `${remote.replace(/\/+$/, '')}/uploads/${category}/`;
  console.log(`rsync → ${dest}`);
  const mk = remote.split(':');
  if (mk.length === 2) spawnSync('ssh', [mk[0], `mkdir -p '${mk[1].replace(/\/+$/, '')}/uploads/${category}'`], { stdio: 'inherit' });
  const r = spawnSync('rsync', ['-avP', '--chmod=Fu=rw,go=r', source, `${dest}${keyName}`], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

const dataDir = path.resolve(arg('data', process.env.DATA_DIR || './data'));
const target = path.join(dataDir, 'uploads', category, keyName);
fs.mkdirSync(path.dirname(target), { recursive: true });
if (fs.existsSync(target) && fs.statSync(target).size === size) {
  console.log(`已经在了：${target}`);
} else {
  fs.copyFileSync(source, target + '.part');
  fs.renameSync(target + '.part', target);
  console.log(`已复制 ${(size / 1024 / 1024).toFixed(1)} MB → ${target}`);
}
