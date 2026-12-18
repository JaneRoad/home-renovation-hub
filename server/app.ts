import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { ZodSchema } from 'zod';
import type {
  BriefResponse,
  CategoryId,
  FamilyStateResponse,
  FileEntry,
  HubState,
  LogRecord,
  Role,
  SessionResponse,
  ShareLink,
  Todo,
} from '../shared/types';
import { CATEGORIES, CATEGORY_IDS } from '../shared/constants';
import { AttemptLimiter, bearerMatches, newId, newToken, passcodeMatches, SESSION_COOKIE, signSession, verifySession } from './auth';
import type { Hub } from './hub';
import { buildBriefText } from './markdown';
import { parseMultipart, UploadError } from './multipart';
import { mimeFor, serveFile } from './range';
import {
  filePatchSchema,
  loginSchema,
  recordCreateSchema,
  recordPatchSchema,
  shareCreateSchema,
  sharePatchSchema,
  statePatchSchema,
  todoCreateSchema,
  todoPatchSchema,
} from './schemas';
import { toBriefView, toFileView, toPublicFileView } from './views';

type Env = { Variables: { role: Role | null; shareId: string | null } };
type C = Context<Env>;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function now(): string {
  return new Date().toISOString();
}

export function createApp(hub: Hub) {
  const app = new Hono<Env>();
  const { config, store, storage } = hub;
  const limiter = new AttemptLimiter();
  const available = (f: FileEntry) => storage.isAvailable(f);

  const isSecure = (c: C) => {
    if (config.cookieSecure !== null) return config.cookieSecure;
    const proto = c.req.header('x-forwarded-proto');
    if (proto) return proto.split(',')[0].trim() === 'https';
    return new URL(c.req.url).protocol === 'https:';
  };

  const setSession = (c: C, role: Role, shareId?: string) => {
    const { value, maxAge } = signSession(config.sessionSecret, role, shareId);
    setCookie(c, SESSION_COOKIE, value, { httpOnly: true, sameSite: 'Lax', path: '/', maxAge, secure: isSecure(c) });
  };

  const clientIp = (c: C) =>
    c.req.header('x-real-ip') || c.req.header('x-forwarded-for')?.split(',')[0].trim() || 'local';

  async function body<T>(c: C, schema: ZodSchema<T>): Promise<T> {
    let raw: unknown;
    try {
      raw = await c.req.json();
    } catch {
      throw new HttpError(400, '请求内容不是有效的 JSON');
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new HttpError(400, `数据格式不对：${issue.path.join('.') || '(根)'} ${issue.message}`);
    }
    return parsed.data;
  }

  function familyState(state: HubState): FamilyStateResponse {
    return {
      role: 'family',
      state: { ...state, files: state.files.map((f) => toFileView(f, available)) },
      storage: { mode: storage.mode, driveConfigured: !!storage.drive, maxUploadMb: config.maxUploadMb },
      publicBaseUrl: config.publicBaseUrl,
    };
  }

  // ---------- 通用响应头与错误 ----------
  app.use('*', async (c, next) => {
    await next();
    c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');
    c.header('Referrer-Policy', 'same-origin');
    if (!c.res.headers.has('x-content-type-options')) c.header('X-Content-Type-Options', 'nosniff');
  });

  app.onError((err, c) => {
    if (err instanceof HttpError || err instanceof UploadError) {
      return c.json({ error: err.message }, err.status as 400);
    }
    console.error('[app] 未处理的错误', err);
    return c.json({ error: '服务器出了点问题，请稍后再试' }, 500);
  });

  // ---------- 会话 ----------
  app.use('*', async (c, next) => {
    const session = verifySession(config.sessionSecret, getCookie(c, SESSION_COOKIE));
    let role: Role | null = session?.r ?? null;
    let shareId: string | null = session?.s ?? null;
    if (role === 'designer' && shareId) {
      const link = store.get().shares.find((s) => s.id === shareId);
      if (!link || !link.active) {
        role = null;
        shareId = null;
      }
    }
    c.set('role', role);
    c.set('shareId', shareId);
    await next();
  });

  // 写操作：只允许家人；来自其他站点的请求直接拒绝
  app.use('/api/*', async (c, next) => {
    const method = c.req.method;
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return next();
    const p = c.req.path;
    if (p === '/api/auth/login' || p === '/api/auth/logout') return next();
    const origin = c.req.header('origin');
    if (origin) {
      const host = c.req.header('x-forwarded-host') || c.req.header('host');
      try {
        if (host && new URL(origin).host !== host) return c.json({ error: '不接受来自其他站点的请求' }, 403);
      } catch {
        return c.json({ error: '不接受来自其他站点的请求' }, 403);
      }
    }
    const role = c.get('role');
    if (!role) return c.json({ error: '请先登录' }, 401);
    if (role !== 'family') return c.json({ error: '设计师链接只能查看，不能修改' }, 403);
    return next();
  });

  const requireRole = (c: C, roles: Role[]) => {
    const role = c.get('role');
    if (!role) throw new HttpError(401, '请先登录');
    if (!roles.includes(role)) throw new HttpError(403, '没有权限');
    return role;
  };

  app.get('/api/health', (c) =>
    c.json({ ok: true, storage: storage.mode, time: now(), updatedAt: store.get().updatedAt }),
  );

  app.get('/api/session', (c) => {
    const res: SessionResponse = { role: c.get('role'), viaShare: !!c.get('shareId') };
    return c.json(res);
  });

  app.post('/api/auth/login', async (c) => {
    const ip = clientIp(c);
    if (!limiter.check(ip)) return c.json({ error: '尝试次数太多，过十分钟再试' }, 429);
    const { passcode } = await body(c, loginSchema);
    const input = passcode.trim();
    let role: Role | null = null;
    if (passcodeMatches(input, config.editorPasscode)) role = 'family';
    else if (config.designerPasscode && passcodeMatches(input, config.designerPasscode)) role = 'designer';
    if (!role) {
      limiter.fail(ip);
      return c.json({ error: '口令不对' }, 401);
    }
    limiter.reset(ip);
    setSession(c, role);
    return c.json({ role });
  });

  app.post('/api/auth/logout', (c) => {
    deleteCookie(c, SESSION_COOKIE, { path: '/' });
    return c.json({ ok: true });
  });

  // 设计师分享链接：校验后写入只读会话，再跳到需求包
  app.get('/share/:token', async (c) => {
    const token = c.req.param('token');
    const link = store.get().shares.find((s) => s.token === token);
    if (!link || !link.active) return c.redirect('/?share=invalid', 302);
    if (c.get('role') !== 'family') setSession(c, 'designer', link.id);
    await store.update(
      (d) => {
        const l = d.shares.find((s) => s.id === link.id);
        if (l) l.lastUsedAt = now();
      },
      { silent: true, touch: false },
    );
    return c.redirect('/brief', 302);
  });

  // ---------- 读取 ----------
  app.get('/api/state', (c) => {
    requireRole(c, ['family']);
    return c.json(familyState(store.get()));
  });

  app.get('/api/brief', (c) => {
    requireRole(c, ['family', 'designer']);
    const brief = toBriefView(store.get(), available);
    const link = store.get().shares.find((s) => s.id === c.get('shareId'));
    const shareUrl = link && config.publicBaseUrl ? `${config.publicBaseUrl}/share/${link.token}` : undefined;
    const res: BriefResponse = { brief, text: buildBriefText(brief, shareUrl) };
    return c.json(res);
  });

  // ---------- 整段保存 ----------
  app.patch('/api/state', async (c) => {
    const patch = await body(c, statePatchSchema);
    if (patch.siteNotes) {
      const ids = new Set(store.get().files.map((f) => f.id));
      for (const n of patch.siteNotes) if (n.fileId && !ids.has(n.fileId)) n.fileId = null;
    }
    const state = await store.update((d) => {
      Object.assign(d, patch);
      return d;
    });
    return c.json(familyState(state));
  });

  // ---------- 待办 ----------
  app.post('/api/todos', async (c) => {
    const input = await body(c, todoCreateSchema);
    const todo: Todo = {
      id: newId('t'),
      title: input.title.trim(),
      note: input.note ?? '',
      done: input.done ?? false,
      visibility: input.visibility ?? 'private',
      createdAt: now(),
      updatedAt: now(),
    };
    await store.update((d) => {
      d.todos.unshift(todo);
    });
    return c.json({ todo }, 201);
  });

  app.patch('/api/todos/:id', async (c) => {
    const input = await body(c, todoPatchSchema);
    const todo = await store.update((d) => {
      const t = d.todos.find((x) => x.id === c.req.param('id'));
      if (!t) throw new HttpError(404, '找不到这条待办');
      Object.assign(t, input, { updatedAt: now() });
      return t;
    });
    return c.json({ todo });
  });

  app.delete('/api/todos/:id', async (c) => {
    await store.update((d) => {
      const i = d.todos.findIndex((x) => x.id === c.req.param('id'));
      if (i < 0) throw new HttpError(404, '找不到这条待办');
      d.todos.splice(i, 1);
    });
    return c.json({ ok: true });
  });

  // ---------- 验房 / 沟通记录 ----------
  app.post('/api/records', async (c) => {
    const input = await body(c, recordCreateSchema);
    const record: LogRecord = {
      id: newId('rec'),
      date: input.date,
      kind: input.kind,
      title: input.title.trim(),
      body: input.body ?? '',
      visibility: input.visibility ?? 'private',
      createdAt: now(),
      updatedAt: now(),
    };
    await store.update((d) => {
      d.records.unshift(record);
    });
    return c.json({ record }, 201);
  });

  app.patch('/api/records/:id', async (c) => {
    const input = await body(c, recordPatchSchema);
    const record = await store.update((d) => {
      const r = d.records.find((x) => x.id === c.req.param('id'));
      if (!r) throw new HttpError(404, '找不到这条记录');
      Object.assign(r, input, { updatedAt: now() });
      return r;
    });
    return c.json({ record });
  });

  app.delete('/api/records/:id', async (c) => {
    await store.update((d) => {
      const i = d.records.findIndex((x) => x.id === c.req.param('id'));
      if (i < 0) throw new HttpError(404, '找不到这条记录');
      d.records.splice(i, 1);
    });
    return c.json({ ok: true });
  });

  // ---------- 文件 ----------
  app.get('/api/files', (c) => {
    const role = requireRole(c, ['family', 'designer']);
    const all = store.get().files;
    if (role === 'family') return c.json({ files: all.map((f) => toFileView(f, available)) });
    return c.json({ files: all.filter((f) => f.visibility === 'public').map((f) => toPublicFileView(f, available)) });
  });

  app.post('/api/files', async (c) => {
    const parsed = await parseMultipart(c.req.raw, {
      tmpDir: path.join(config.dataDir, 'tmp'),
      maxBytes: config.maxUploadMb * 1024 * 1024,
    });
    const category = parsed.fields.category as CategoryId;
    const cleanup = () => Promise.all(parsed.files.map((f) => fsp.rm(f.tempPath, { force: true })));
    if (!CATEGORY_IDS.includes(category)) {
      await cleanup();
      throw new HttpError(400, '请选择一个分类');
    }
    if (parsed.files.length === 0) throw new HttpError(400, '没有收到文件');
    const def = CATEGORIES.find((x) => x.id === category)!;
    const vis = parsed.fields.visibility === 'public' || parsed.fields.visibility === 'private' ? parsed.fields.visibility : def.defaultVisibility;
    const note = (parsed.fields.note ?? '').slice(0, 1000);
    const created: FileEntry[] = [];
    try {
      for (const f of parsed.files) {
        const id = newId('f');
        const mime = !f.mime || f.mime === 'application/octet-stream' ? mimeFor(f.filename) : f.mime;
        const saved = await storage.save({ tempPath: f.tempPath, fileId: id, category, name: f.filename, mime });
        created.push({
          id,
          category,
          name: f.filename,
          note,
          mime,
          size: f.size,
          visibility: vis,
          storage: saved.storage,
          key: saved.key,
          source: 'upload',
          createdAt: now(),
          updatedAt: now(),
        });
      }
    } catch (err) {
      await cleanup();
      if (created.length) await store.update((d) => void d.files.push(...created));
      console.error('[upload] 保存失败', err);
      throw new HttpError(502, `保存文件失败：${err instanceof Error ? err.message : String(err)}`);
    }
    await store.update((d) => {
      d.files.push(...created);
    });
    return c.json({ files: created.map((f) => toFileView(f, available)) }, 201);
  });

  app.patch('/api/files/:id', async (c) => {
    const input = await body(c, filePatchSchema);
    const current = store.get().files.find((f) => f.id === c.req.param('id'));
    if (!current) throw new HttpError(404, '找不到这个文件');
    if (input.name && input.name !== current.name) {
      try {
        await storage.rename(current, input.name);
      } catch (err) {
        console.warn('[files] 网盘改名失败，只更新显示名', err);
      }
    }
    const file = await store.update((d) => {
      const f = d.files.find((x) => x.id === current.id);
      if (!f) throw new HttpError(404, '找不到这个文件');
      if (input.name !== undefined) f.name = input.name.trim();
      if (input.note !== undefined) f.note = input.note;
      if (input.visibility !== undefined) f.visibility = input.visibility;
      f.updatedAt = now();
      return f;
    });
    return c.json({ file: toFileView(file, available) });
  });

  app.delete('/api/files/:id', async (c) => {
    const current = store.get().files.find((f) => f.id === c.req.param('id'));
    if (!current) throw new HttpError(404, '找不到这个文件');
    await storage.remove(current);
    await store.update((d) => {
      d.files = d.files.filter((f) => f.id !== current.id);
      for (const n of d.siteNotes) if (n.fileId === current.id) n.fileId = null;
    });
    return c.json({ ok: true });
  });

  async function sendFile(c: C, file: FileEntry) {
    const local = await storage.localPath(file);
    if (!local) return c.json({ error: '这个文件还没有放到服务器上' }, 404);
    return serveFile(c.req.raw, local, { mime: file.mime, name: file.name, download: c.req.query('download') === '1' });
  }

  app.get('/api/files/:id/content', async (c) => {
    const role = requireRole(c, ['family', 'designer']);
    const file = store.get().files.find((f) => f.id === c.req.param('id'));
    if (!file) return c.json({ error: '找不到这个文件' }, 404);
    if (role !== 'family' && file.visibility !== 'public') return c.json({ error: '这个文件只有家里人能看' }, 403);
    return sendFile(c, file);
  });

  // ---------- 分享链接 ----------
  const shareView = (s: ShareLink) => ({ ...s, url: `${config.publicBaseUrl}/share/${s.token}` });

  app.get('/api/shares', (c) => {
    requireRole(c, ['family']);
    return c.json({ shares: store.get().shares.map(shareView) });
  });

  app.post('/api/shares', async (c) => {
    const input = await body(c, shareCreateSchema);
    const link: ShareLink = {
      id: newId('s'),
      token: newToken(),
      note: input.note?.trim() || '给设计师',
      active: true,
      createdAt: now(),
      lastUsedAt: null,
    };
    await store.update((d) => {
      d.shares.unshift(link);
    });
    return c.json({ share: shareView(link) }, 201);
  });

  app.patch('/api/shares/:id', async (c) => {
    const input = await body(c, sharePatchSchema);
    const link = await store.update((d) => {
      const s = d.shares.find((x) => x.id === c.req.param('id'));
      if (!s) throw new HttpError(404, '找不到这个链接');
      if (input.note !== undefined) s.note = input.note;
      if (input.active !== undefined) s.active = input.active;
      return s;
    });
    return c.json({ share: shareView(link) });
  });

  app.delete('/api/shares/:id', async (c) => {
    await store.update((d) => {
      const i = d.shares.findIndex((x) => x.id === c.req.param('id'));
      if (i < 0) throw new HttpError(404, '找不到这个链接');
      d.shares.splice(i, 1);
    });
    return c.json({ ok: true });
  });

  // ---------- 网盘同步 ----------
  app.get('/api/drive/status', (c) => {
    requireRole(c, ['family']);
    return c.json(hub.driveStatus());
  });

  app.post('/api/drive/sync', async (c) => {
    if (!storage.drive) return c.json({ error: '还没有配置 Google Drive，文件现在存在服务器本地' }, 400);
    try {
      await hub.syncDriveNow();
    } catch {
      /* 错误已记录在状态里 */
    }
    return c.json(hub.driveStatus());
  });

  // ---------- Agent 只读接口 ----------
  const requireAgent = (c: C) => {
    if (!config.agentToken) throw new HttpError(503, '服务端没有设置 AGENT_API_TOKEN');
    if (!bearerMatches(c.req.header('authorization'), config.agentToken)) throw new HttpError(401, 'Agent Token 不对');
  };

  app.get('/api/agent/context', (c) => {
    requireAgent(c);
    const state = store.get();
    if (c.req.query('format') === 'json') {
      const base = config.publicBaseUrl;
      const { shares, ...rest } = state;
      return c.json({
        generatedAt: now(),
        storage: storage.mode,
        state: { ...rest, shares: shares.map((s) => ({ id: s.id, note: s.note, active: s.active, createdAt: s.createdAt, lastUsedAt: s.lastUsedAt })) },
        files: state.files.map((f) => ({
          ...toFileView(f, available),
          downloadUrl: `${base}/api/agent/files/${encodeURIComponent(f.id)}`,
        })),
      });
    }
    return c.body(hub.renderContext(state), 200, { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'no-store' });
  });

  app.get('/api/agent/files/:id', async (c) => {
    requireAgent(c);
    const file = store.get().files.find((f) => f.id === c.req.param('id'));
    if (!file) return c.json({ error: '找不到这个文件' }, 404);
    return sendFile(c, file);
  });

  app.all('/api/*', (c) => c.json({ error: '没有这个接口' }, 404));

  // ---------- 加密家庭账本页（与静态站同源；仅输出密文壳，运行时优先读 DATA_DIR/finance/index.html） ----------
  const resolveFinancePage = () => {
    const runtime = path.join(config.dataDir, 'finance', 'index.html');
    if (fs.existsSync(runtime)) return runtime;
    const built = path.join(config.staticDir, 'finance', 'index.html');
    if (fs.existsSync(built)) return built;
    const source = path.resolve(config.seedDir, '..', 'public-pages', 'finance', 'index.html');
    if (fs.existsSync(source)) return source;
    return null;
  };
  const serveFinance = (c: C) => {
    const file = resolveFinancePage();
    if (!file) return c.text('Not Found', 404);
    return serveFile(c.req.raw, file, { mime: 'text/html; charset=utf-8', cacheControl: 'no-cache' });
  };
  app.get('/finance', serveFinance);
  app.get('/finance/', serveFinance);

  // ---------- 720° 全景展厅（独立静态应用，兼容 /showroom -> /showroom/） ----------
  app.get('/showroom', (c) => c.redirect('/showroom/', 302));
  app.get('/showroom/', (c) => {
    const showroomIndex = path.join(config.staticDir, 'showroom', 'index.html');
    if (!fs.existsSync(showroomIndex)) return c.text('Not Found', 404);
    return serveFile(c.req.raw, showroomIndex, { mime: 'text/html; charset=utf-8', cacheControl: 'no-cache' });
  });

  // ---------- 前端静态文件 ----------
  const staticRoot = config.staticDir;
  app.get('*', async (c) => {
    const urlPath = decodeURIComponent(c.req.path);
    const candidate = path.resolve(staticRoot, '.' + urlPath);
    if (candidate.startsWith(staticRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const immutable = urlPath.startsWith('/assets/');
      const showroomCode = urlPath === '/showroom/assets/app.js' || urlPath === '/showroom/assets/styles.css';
      return serveFile(c.req.raw, candidate, {
        mime: mimeFor(candidate),
        cacheControl: immutable ? 'public, max-age=31536000, immutable' : showroomCode ? 'no-cache' : 'public, max-age=3600',
      });
    }
    if (path.extname(urlPath)) return c.text('Not Found', 404);
    const index = path.join(staticRoot, 'index.html');
    if (!fs.existsSync(index)) return c.text('前端还没有构建，请先运行 npm run build', 503);
    return serveFile(c.req.raw, index, { mime: 'text/html; charset=utf-8', cacheControl: 'no-cache' });
  });

  return app;
}
