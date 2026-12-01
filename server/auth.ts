import crypto from 'node:crypto';
import type { Role } from '../shared/types';

export const SESSION_COOKIE = 'hub_session';
const DAY = 24 * 60 * 60 * 1000;

export interface SessionPayload {
  r: Role;
  /** 通过分享链接进入时记录链接 id，链接停用后会话立即失效 */
  s?: string;
  e: number;
}

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString('base64url');
}

function hmac(secret: string, data: string): string {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function signSession(secret: string, role: Role, shareId?: string, now = Date.now()): { value: string; maxAge: number } {
  const ttl = role === 'family' ? 30 * DAY : 14 * DAY;
  const payload: SessionPayload = { r: role, e: now + ttl, ...(shareId ? { s: shareId } : {}) };
  const body = b64url(JSON.stringify(payload));
  return { value: `${body}.${hmac(secret, body)}`, maxAge: Math.floor(ttl / 1000) };
}

export function verifySession(secret: string, value: string | undefined, now = Date.now()): SessionPayload | null {
  if (!value) return null;
  const [body, sig] = value.split('.');
  if (!body || !sig) return null;
  const expected = hmac(secret, body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (payload.r !== 'family' && payload.r !== 'designer') return null;
    if (typeof payload.e !== 'number' || payload.e < now) return null;
    return payload;
  } catch {
    return null;
  }
}

/** 等长比较，避免通过响应时间猜口令 */
export function passcodeMatches(input: string, expected: string): boolean {
  if (!expected) return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function bearerMatches(header: string | undefined, token: string): boolean {
  if (!token || !header) return false;
  const m = header.match(/^Bearer\s+(.+)$/i);
  if (!m) return false;
  return passcodeMatches(m[1].trim(), token);
}

export function newToken(bytes = 18): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

/** 简单的登录频率限制 */
export class AttemptLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();
  constructor(
    private max = 10,
    private windowMs = 10 * 60 * 1000,
  ) {}
  check(key: string, now = Date.now()): boolean {
    const h = this.hits.get(key);
    if (!h || h.resetAt < now) return true;
    return h.count < this.max;
  }
  fail(key: string, now = Date.now()): void {
    const h = this.hits.get(key);
    if (!h || h.resetAt < now) this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
    else h.count += 1;
  }
  reset(key: string): void {
    this.hits.delete(key);
  }
}
