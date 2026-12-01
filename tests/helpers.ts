import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/app';
import { loadConfig } from '../server/config';
import { Hub, type HubOptions } from '../server/hub';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FAMILY_CODE = 'demo-family-pass';
export const DESIGNER_CODE = 'designer-visit-2026';
export const AGENT_TOKEN = 'agent-token-for-tests-0123456789';

export interface TestCtx {
  hub: Hub;
  app: ReturnType<typeof createApp>;
  dataDir: string;
  cleanup: () => Promise<void>;
}

export async function makeHub(env: Record<string, string> = {}, opts: HubOptions = {}, dataDir?: string): Promise<TestCtx> {
  const dir = dataDir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'hub-test-'));
  const config = loadConfig(
    {
      DATA_DIR: dir,
      DESIGNER_PASSCODE: DESIGNER_CODE,
      AGENT_API_TOKEN: AGENT_TOKEN,
      SESSION_SECRET: 'test-secret-test-secret-test-secret',
      PUBLIC_BASE_URL: 'https://house.example.com',
      MAX_UPLOAD_MB: '5',
      ...env,
    },
    ROOT,
  );
  const hub = new Hub(config, { syncDelayMs: 0, ...opts });
  await hub.init();
  const app = createApp(hub);
  return {
    hub,
    app,
    dataDir: dir,
    cleanup: async () => {
      await hub.idle();
      if (!dataDir) fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

export async function login(app: TestCtx['app'], passcode: string): Promise<string> {
  const res = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (res.status !== 200) throw new Error(`login failed ${res.status}`);
  return cookieFrom(res);
}

export function cookieFrom(res: Response): string {
  const raw = res.headers.get('set-cookie') ?? '';
  return raw.split(';')[0];
}

export function jsonReq(method: string, body: unknown, cookie?: string): RequestInit {
  return {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  };
}

export function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}
