#!/usr/bin/env node
/**
 * 构建在线 720° 全景展厅产物 → dist/client/showroom/
 * - 模块化源码位于 showroom-src/
 * - 14 张审图脱敏 WebP 全景/缩略图位于 public/showroom/assets/
 * - 在线版直接通过相对路径 ./assets/pano-*.webp 与 ./assets/thumb-*.webp 加载，无 base64 膨胀
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const SRC_DIR = path.join(REPO_ROOT, 'showroom-src');
const PUBLIC_ASSETS_DIR = path.join(REPO_ROOT, 'public', 'showroom', 'assets');
const OUT_DIR = path.join(REPO_ROOT, 'dist', 'client', 'showroom');
const OUT_ASSETS_DIR = path.join(OUT_DIR, 'assets');

export async function buildShowroom(outDir = OUT_DIR) {
  const started = Date.now();
  const assetsOut = path.join(outDir, 'assets');
  fs.mkdirSync(assetsOut, { recursive: true });

  await build({
    entryPoints: [path.join(SRC_DIR, 'entry-static.js')],
    outfile: path.join(assetsOut, 'app.js'),
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    charset: 'utf8',
    sourcemap: false,
    legalComments: 'none',
    logLevel: 'warning',
  });

  fs.copyFileSync(path.join(SRC_DIR, 'index.html'), path.join(outDir, 'index.html'));
  fs.copyFileSync(path.join(SRC_DIR, 'styles.css'), path.join(assetsOut, 'styles.css'));

  if (fs.existsSync(PUBLIC_ASSETS_DIR)) {
    for (const name of fs.readdirSync(PUBLIC_ASSETS_DIR)) {
      if (!name.endsWith('.webp')) continue;
      fs.copyFileSync(path.join(PUBLIC_ASSETS_DIR, name), path.join(assetsOut, name));
    }
  }

  console.log(`showroom bundle → ${path.relative(REPO_ROOT, outDir)} (${Date.now() - started} ms)`);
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
  await buildShowroom();
}
