# home-renovation-hub · 家庭装修协同站

给家里人和受邀设计师用的装修资料站：房子的装修参数（面积、格局、楼层、交付现状、常住成员）、每个房间的打算、舒适系统和装修预算、现场实拍、待办和验房记录、合同图纸等文件，都放在一个地方。站点只管装修本身，不记录购房价格、物业费等买房信息。

- 家人登录后默认是**阅读**，像翻一本画册；右上角切到**编辑**，直接在页面上改，改完自动保存。
- 设计师用分享链接（`/share/<token>`）或访客口令进来，只看到需求包和公开资料，改不了任何东西。
- 每次保存都会原子写入 `DATA_DIR/hub-state.json`，并重新生成 `DATA_DIR/00-Agent同步上下文.md`；配了 Google Drive 时同步推到网盘根目录。
- 本地 Agent 用 `AGENT_API_TOKEN` 拉取最新 Markdown / JSON 和全部文件。

> [!IMPORTANT]
> **代码和个人数据完全分开。** 本仓库只有程序代码和虚构的示例数据。真实的房屋信息、照片、视频、口令和服务器地址，
> 只保存在部署机器的 `DATA_DIR`（默认 `./data`，Docker 里是 `/data`）和 `.env` 里，二者都在 `.gitignore` 中，永远不要提交。

## 开箱即用：本地磁盘存储 + SSH 同步备份

默认**不需要配置任何云服务**：

- 所有结构化内容存在 `DATA_DIR/hub-state.json`；上传的文件存在 `DATA_DIR/uploads/<分类>/`。
- 概览页、需求包里的户型图、实拍图和视频，全部按分类从资料库动态读取（`/api/files/:id/content`）：
  - `02-户型与复尺` 里的图片 → 户型图区域（只有一张时单列居中大图展示，两张及以上自动排成双列）；
  - `03-现场与验房实拍` 里的图片 → 首页大图和现场照片墙，第一个视频 → 实拍视频（名字或备注里带“视野 / 全景 / 封面”的图片优先做首页大图）。
- 备份就是把整个 `DATA_DIR` 用 rsync / SSH 同步到另一台机器，例如：

```bash
# 在自己电脑上定期拉一份服务器数据（只读）
rsync -av user@your-server:/srv/home-renovation-hub/data/ ~/Backups/home-renovation-hub-data/
```

Google Drive 是**可选扩展**（见下文），不配置也能完整使用。

## 首次启动与已有数据

| `DATA_DIR` 状态 | 启动时的行为 |
|---|---|
| 没有 `hub-state.json` | 写入通用示例数据（“示例新家 · 140㎡ 四房两卫”、2 位常住成员）和两张示例 SVG 占位图 |
| 已有 `hub-state.json` 和 `uploads/` | 原样读取，不重置、不覆盖；旧文件缺的字段用默认值补齐；登记了但大小为 0、后来才放进 `uploads/` 的文件会自动补上大小 |

所以把已有的数据目录挂到新版本上直接启动即可，所有房屋信息、已上传文件、户型图和视频都会照常显示。详见 [docs/数据目录与备份.md](docs/数据目录与备份.md)。

## 技术栈

Vite + React + TypeScript + Tailwind CSS（前端单页）+ Hono on Node.js（同一个进程托管静态页面和全部 API）。服务端用 esbuild 打成一个不依赖 `node_modules` 的 `dist/server/index.mjs`，生产镜像只带 `dist/` 和两张通用示例 SVG。

```
home-renovation-hub/
├── src/            前端单页（左侧目录大纲 + 右侧一页六章连续文档 + 设置抽屉）
├── server/         API、鉴权、存储（本地磁盘 / Google Drive）、Markdown 导出、通用示例数据
├── shared/         前后端共用的类型和常量
├── public/         favicon
├── seed-assets/    通用示例 SVG（示例户型图、示例现场图），只在首次启动时登记
├── scripts/        构建、Google Drive 授权、Agent 同步、大文件导入
├── docs/           数据目录与备份说明
└── tests/          vitest 测试（含公开仓库脱敏扫描、旧数据兼容）
```

## 本地开发

```bash
npm install --no-audit --no-fund
npm run dev                 # API 在 3000，页面在 http://localhost:5173
```

开发默认家人口令 `demo-family-pass`（`EDITOR_PASSCODE` 不填时生效，**上线前务必在 `.env` 里换掉**）。

```bash
npm run typecheck           # TypeScript 检查
npm run build               # 构建前端 + 服务端
npm test                    # 全部测试（会顺带启动一次构建产物做冒烟检查）
npm start                   # 运行生产构建
```

## 部署

```bash
# 1. 把代码放到服务器（git clone 或 rsync，不要带 node_modules、dist、data）
git clone https://github.com/<you>/home-renovation-hub.git /srv/home-renovation-hub

# 2. 服务器上
cd /srv/home-renovation-hub
cp .env.example .env        # 填 EDITOR_PASSCODE、SESSION_SECRET、AGENT_API_TOKEN、PUBLIC_BASE_URL 等
mkdir -p data && sudo chown -R 1000:1000 data     # 容器以 node（uid 1000）运行
docker compose up -d --build                      # 或带 HTTPS：docker compose --profile caddy up -d --build

# 3. 大文件（比如实拍视频）也可以不走网页上传，直接放进数据目录
npm run media:import -- --file ./walkthrough.mp4 --remote user@your-server:/srv/home-renovation-hub/data
ssh user@your-server 'sudo chown -R 1000:1000 /srv/home-renovation-hub/data/uploads'
```

已经在跑的旧部署升级：保留原来的 `data/` 目录不动，只替换代码后重新 `docker compose up -d --build`。

所有文件接口都支持 `Range` / `206 Partial Content`，iPhone Safari 和微信里可以直接拖动视频进度条。健康检查：`GET /api/health`。

Docker 镜像基于 `node:22-alpine`，构建阶段 `npm install --no-audit --no-fund`，运行阶段不带依赖，适合 `linux/amd64`。

## 权限

| 身份 | 怎么进 | 能做什么 |
|---|---|---|
| 家人 | `EDITOR_PASSCODE` | 看全部、编辑、上传、删除、管理分享链接 |
| 设计师 | `/share/<token>` 或 `DESIGNER_PASSCODE` | 只读需求包和公开文件 |
| Agent | `Authorization: Bearer $AGENT_API_TOKEN` | 只读完整上下文和全部文件 |

会话是 HMAC-SHA256 签名的 `HttpOnly; SameSite=Lax` Cookie。设计师相关的接口在服务端逐字段挑选可公开内容：合同、预算分项和自己的备注、私密备忘、私密待办和记录、私密文件都不会出现在响应里；直接请求私密文件返回 `403`，所有写接口返回 `403`。停用分享链接后，用这个链接进来的人立刻失去访问。

资料分 6 个目录：`01-合同与费用`（默认私密）、`02-户型与复尺`、`03-现场与验房实拍`、`04-灵感参考图`、`05-预算与报价`（默认私密）、`06-设计方案与纪要`。每个文件都可以单独改名、改备注、切换公开/私密。

## 可选：Google Drive

四个 `GOOGLE_DRIVE_*` 变量都填上才启用，否则文件存在 `DATA_DIR/uploads`（默认）。

```bash
# 在本机（需要能打开 Google）：Cloud Console 建一个“桌面应用”类型的 OAuth 客户端，启用 Drive API
GOOGLE_DRIVE_CLIENT_ID=... GOOGLE_DRIVE_CLIENT_SECRET=... npm run gdrive:token -- --create-folder "我家装修资料"
```

脚本会打印 refresh token 和新建的根目录 ID，填进服务器 `.env` 后重启。启用后：

- 上传的文件按分类放进网盘里对应的子目录（自动创建）；
- 浏览器始终只访问本站，服务端从网盘拉取并缓存在 `DATA_DIR/cache/gdrive/`，再按 `Range` 返回；
- 示例图片和手动放进 `uploads/` 的文件仍从本地读取；
- “设置”页可以看到同步状态，也能手动立即同步。

## Agent 接口

```bash
curl -H "Authorization: Bearer $AGENT_API_TOKEN" "$HUB_URL/api/agent/context?format=markdown"
curl -H "Authorization: Bearer $AGENT_API_TOKEN" "$HUB_URL/api/agent/context?format=json"
curl -H "Authorization: Bearer $AGENT_API_TOKEN" -o plan.svg "$HUB_URL/api/agent/files/sample-floor-plan"

# 一键拉取到本地（可选把全部文件也下载下来）
HUB_URL=https://house.example.com AGENT_API_TOKEN=... npm run sync -- --out ../00-Agent同步上下文.md --files ./hub-files
```

## 可选：GitHub Pages 加密只读版

不想开服务器、只想给家人或设计师一个手机能打开的只读链接时，可以把资料构建成纯静态的加密页面，发布到仓库的 `gh-pages` 分支：

```bash
# 口令建议放环境变量，不要直接写在命令行里（会留在 shell 历史）
PAGES_PASSCODE='一个足够长的口令' npm run pages:build -- --data ./data --repo owner/name
# 产物在 dist-pages/：index.html + payload.enc.json + .nojekyll（已加入 .gitignore，不会进 main）
```

- 构建时把装修内容（房屋参数、房间、预算、舒适系统、风格色板、进度、待办、现场观察和图片）用 PBKDF2-SHA256（310,000 次、随机 salt）+ AES-256-GCM（随机 IV）整体加密成 `payload.enc.json`；`index.html` 里只有口令输入框和通用渲染代码，没有任何房屋内容，也不引用任何外部脚本、样式或字体。
- 浏览器输入口令后用 Web Crypto 在本地解密，支持户型图 / 截帧全屏放大、复制纯文本需求书、跳转 GitHub Issues 提意见，「锁定」按钮会清掉本标签页的解锁状态。
- 默认只打包 `public` 的文件、待办和记录；“合同与费用”“预算与报价”分类、旧版购房费用字段、私密备忘、分享链接和网盘状态都不会打包。`--include-private` 会额外加入私密待办、记录、文件和预算分项（合同与购房费用依旧不打包）。
- 图片以 data URL 打包，单张超过 `--max-image-kb`（默认 1500）的和全部视频只列名字，页面上提示到主站查看。
- 其他参数：`--out <dir>`（默认 `dist-pages`）；口令也可以用 `EDITOR_PASSCODE`；不能用仓库里公开的示例口令。
- 页面任何人都能下载密文，安全性取决于口令强度：请用足够长、不常用的口令，并且不要把口令写进 Issue 或提交记录。

## 环境变量

见 `.env.example`：`PORT`、`DATA_DIR`、`PUBLIC_BASE_URL`、`EDITOR_PASSCODE`、`DESIGNER_PASSCODE`、`SESSION_SECRET`、`AGENT_API_TOKEN`、`MAX_UPLOAD_MB`，以及可选的 `GOOGLE_DRIVE_ROOT_FOLDER_ID`、`GOOGLE_DRIVE_CLIENT_ID`、`GOOGLE_DRIVE_CLIENT_SECRET`、`GOOGLE_DRIVE_REFRESH_TOKEN`。

## 提需求 / 反馈问题

在 GitHub 上新建 Issue，选“功能 / 文案修改”或“问题反馈”模板即可，手机 GitHub App 也能用。**Issue 和 PR 是公开的，不要贴真实地址、房号、口令或照片。**

## 公开仓库脱敏

`tests/public-sanitization.test.ts` 会扫描仓库里除 `node_modules`、`dist`、`dist-pages`、`data`、`.git` 外的全部文件，确认没有私人关键词，也没有 `.jpg` / `.png` / `.mp4` / `.pdf` 等媒体文件。提交前跑一遍 `npm test`。
