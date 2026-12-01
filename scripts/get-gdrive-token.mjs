#!/usr/bin/env node
// 本机一键换取 Google Drive Refresh Token
//
// 用法：
//   GOOGLE_DRIVE_CLIENT_ID=... GOOGLE_DRIVE_CLIENT_SECRET=... npm run gdrive:token
//   npm run gdrive:token -- --create-folder "我家装修资料"
//   npm run gdrive:token -- --scope drive.file
//
// 准备：Google Cloud Console → 启用 Google Drive API → 创建 OAuth 客户端（类型选“桌面应用”）。
// 脚本会在 127.0.0.1 上临时开一个端口接收授权回调，拿到 refresh_token 后打印出来，填进服务器 .env。
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { spawn } from 'node:child_process';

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
const clientId = arg('client-id', process.env.GOOGLE_DRIVE_CLIENT_ID);
const clientSecret = arg('client-secret', process.env.GOOGLE_DRIVE_CLIENT_SECRET);
const port = Number(arg('port', '53682'));
const scopeName = arg('scope', 'drive');
const createFolder = arg('create-folder');
if (!clientId || !clientSecret) {
  console.error('缺少 GOOGLE_DRIVE_CLIENT_ID / GOOGLE_DRIVE_CLIENT_SECRET（可以写在 .env，或用 --client-id / --client-secret 传入）');
  process.exit(1);
}

const scope = `https://www.googleapis.com/auth/${scopeName}`;
const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
const verifier = crypto.randomBytes(48).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
const state = crypto.randomBytes(12).toString('hex');
const authUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope,
    access_type: 'offline',
    prompt: 'consent',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== '/oauth2callback') {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('授权失败：' + (url.searchParams.get('error') || 'state 不匹配'));
    return;
  }
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: verifier }),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.refresh_token) throw new Error(JSON.stringify(token));
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('授权完成，可以关掉这个页面，回到终端。');

    let folderId = '';
    if (createFolder) {
      const r = await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
        method: 'POST',
        headers: { authorization: `Bearer ${token.access_token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ name: createFolder, mimeType: 'application/vnd.google-apps.folder' }),
      });
      folderId = (await r.json()).id ?? '';
    }
    console.log('\n把下面几行填进服务器上的 .env，然后重启服务：\n');
    console.log(`GOOGLE_DRIVE_CLIENT_ID=${clientId}`);
    console.log(`GOOGLE_DRIVE_CLIENT_SECRET=${clientSecret}`);
    console.log(`GOOGLE_DRIVE_REFRESH_TOKEN=${token.refresh_token}`);
    console.log(`GOOGLE_DRIVE_ROOT_FOLDER_ID=${folderId || '<打开网盘里的目标文件夹，复制网址 /folders/ 后面那串>'}`);
    if (scopeName === 'drive.file' && !folderId) console.log('\n注意：drive.file 权限只能访问本应用创建的文件，建议加 --create-folder 让脚本建好根目录。');
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end('换取 token 失败，看终端输出。');
    console.error('换取 token 失败：', err.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('在浏览器里打开下面的地址，用存资料的那个 Google 账号授权：\n');
  console.log(authUrl + '\n');
  if (process.platform === 'darwin') spawn('open', [authUrl], { stdio: 'ignore' }).on('error', () => undefined);
});
