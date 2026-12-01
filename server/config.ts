import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface DriveConfig {
  rootFolderId: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}

export interface AppConfig {
  port: number;
  dataDir: string;
  publicBaseUrl: string;
  editorPasscode: string;
  /** 没有设置 EDITOR_PASSCODE，正在用开发默认口令 */
  editorPasscodeIsDefault: boolean;
  designerPasscode: string;
  sessionSecret: string;
  agentToken: string;
  maxUploadMb: number;
  drive: DriveConfig | null;
  staticDir: string;
  seedDir: string;
  cookieSecure: boolean | null;
  isProduction: boolean;
}

export const DEV_EDITOR_PASSCODE = 'demo-family-pass';

function readOrCreateSecret(dataDir: string): string {
  const file = path.join(dataDir, '.session-secret');
  try {
    const existing = fs.readFileSync(file, 'utf8').trim();
    if (existing.length >= 32) return existing;
  } catch {
    /* 第一次启动 */
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env, cwd = process.cwd()): AppConfig {
  const dataDir = path.resolve(cwd, env.DATA_DIR || './data');
  fs.mkdirSync(dataDir, { recursive: true });
  const drive =
    env.GOOGLE_DRIVE_ROOT_FOLDER_ID && env.GOOGLE_DRIVE_CLIENT_ID && env.GOOGLE_DRIVE_CLIENT_SECRET && env.GOOGLE_DRIVE_REFRESH_TOKEN
      ? {
          rootFolderId: env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
          clientId: env.GOOGLE_DRIVE_CLIENT_ID,
          clientSecret: env.GOOGLE_DRIVE_CLIENT_SECRET,
          refreshToken: env.GOOGLE_DRIVE_REFRESH_TOKEN,
        }
      : null;
  const cookieSecure = env.COOKIE_SECURE === 'true' ? true : env.COOKIE_SECURE === 'false' ? false : null;
  const secret = env.SESSION_SECRET && env.SESSION_SECRET.length >= 16 ? env.SESSION_SECRET : readOrCreateSecret(dataDir);
  return {
    port: Number(env.PORT || 3000),
    dataDir,
    publicBaseUrl: (env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
    editorPasscode: env.EDITOR_PASSCODE || DEV_EDITOR_PASSCODE,
    editorPasscodeIsDefault: !env.EDITOR_PASSCODE,
    designerPasscode: env.DESIGNER_PASSCODE || '',
    sessionSecret: secret,
    agentToken: env.AGENT_API_TOKEN || '',
    maxUploadMb: Math.max(1, Number(env.MAX_UPLOAD_MB || 100)),
    drive,
    staticDir: path.resolve(cwd, env.STATIC_DIR || './dist/client'),
    seedDir: path.resolve(cwd, env.SEED_DIR || './seed-assets'),
    cookieSecure,
    isProduction: env.NODE_ENV === 'production',
  };
}
