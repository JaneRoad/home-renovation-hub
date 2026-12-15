// 把服务端打成一个不依赖 node_modules 的 ESM 文件，生产镜像只需要 dist/
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const started = Date.now();
await build({
  entryPoints: ['server/index.ts'],
  outfile: 'dist/server/index.mjs',
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  sourcemap: false,
  minify: false,
  legalComments: 'none',
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  logLevel: 'warning',
});
const financeSrc = path.resolve('public-pages/finance/index.html');
if (fs.existsSync(financeSrc)) {
  const financeDst = path.resolve('dist/client/finance/index.html');
  fs.mkdirSync(path.dirname(financeDst), { recursive: true });
  fs.copyFileSync(financeSrc, financeDst);
}
console.log(`server bundle → dist/server/index.mjs (${Date.now() - started} ms)`);
