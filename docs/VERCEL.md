# 潮境 · 试玩站和完整版官网

[在线试玩](https://grid-dispatch-simulation-cockpit.vercel.app/) · [返回首页](../README.zh-CN.md) · [部署配置](../vercel.json) · [公测版限速与迁移记录](validation/hosted-beta.json)

公开试玩使用浏览器算力，支持 5 万母线的经营区总览、八个区域调度席、推演、故障编排、低频振荡练习、历史回放与本地备份。只发布合成数据。教员分配、正式身份、集中存档和内网只读接入使用[内网服务版](ARCHITECTURE.md#内网部署)。

## 试玩版与正式版域名

| 版本 | Vercel 域名 | 发布安排 |
| --- | --- | --- |
| 公开试玩版 | [grid-dispatch-simulation-cockpit.vercel.app](https://grid-dispatch-simulation-cockpit.vercel.app/) | 保留现有项目和域名，玩家可在原浏览器继续演练 |
| 完整版官网 | [中文](https://tidal-grid.vercel.app/zh/) · [English](https://tidal-grid.vercel.app/) | [直接开玩](https://tidal-grid.vercel.app/play/?lang=zh) · [桌面版](https://tidal-grid.vercel.app/zh/#download) · [离线单页与四场练习](https://tidal-grid.vercel.app/zh/#offline) |

### 0.2 Alpha 2 · 独立官网项目

[英文构建说明](../site/README.md) · [中文安装指南](DESKTOP.zh-CN.md) · [发布附件](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.2) · [宣传素材](DESKTOP.zh-CN.md#media)

- 从公开仓库根目录运行 `node site/build.mjs` 和 `node site/check.mjs`。构建时从公开发布页读取完整单页 ZIP，或用 `TIDAL_PORTABLE` 指向已下载的 ZIP。构建会校验 ZIP 和 HTML 的大小及 SHA-256，把原图、字体和编译后的客户端拆成同源静态文件，保留第三方许可。运行时无需连接 GitHub。将四个安装包、两个离线 ZIP 和两份校验清单放在同一目录后，可用 `node site/check.mjs <下载目录>` 检查八个附件和两份 HTML。
- 若所在网络要求使用 `HTTPS_PROXY`，且 `node --help` 中有 `--use-env-proxy`，使用 `node --use-env-proxy site/build.mjs`。也可将公开 ZIP 传入 `TIDAL_PORTABLE` 完全离线构建。不要把代理凭据写进仓库或前端。
- 更新官网时只把公开仓库的 `site/` 目录交给独立项目 `tidal-grid`。构建命令为 `node build.mjs`，静态输出为 `dist`，无需安装依赖。仓库根目录的构建配置留给试玩站。
- 官网生产环境已设置 `SITE_ORIGIN=https://tidal-grid.vercel.app`，用于生成分享卡片、规范链接和语言链接。可直接访问[英文下载区](https://tidal-grid.vercel.app/#download)或[中文下载区](https://tidal-grid.vercel.app/zh/#download)。
- 发布后用未登录窗口核对中英文切换、三张实机图、三个视频的拖动和关闭、桌面与离线包的下载和校验。进入完整版开一班，推进时钟并重新打开浏览器，确认在原时刻暂停恢复。再检查原试玩站 `/version.json` 和老玩家存档。两份发布分别使用自己的版本号和入口。

本版构建 `5462ed3`。用 [第二台岸桥](https://tidal-grid.vercel.app/zh/#cranes) 比较不同档位，进入完整版后才可实际下令。官网和桌面、完整离线单页可在「设置与存档」手动导入导出。请在切换版本前导出 JSON。四场练习各自导入，原试玩站沿用独立存档。

2026-12-30 从[发布提交 `dcd2954`](https://github.com/uukuguy/Tidal-Grid/tree/dcd2954a6da387c39e12725986c0acd2fc35f393/site)上线。用公开 ZIP 在干净目录重新构建，121 个静态文件与生产站逐字节一致。[验收记录](validation/studio-alpha2.json)包含构建来源、文件大小、摘要和下载地址。

- 匿名验证 44 个公开地址，实际点击两种语言页面上的全部 8 个下载链接。分别核对文件名、大小及 SHA-256。两种语言各检查 15 个视口，岸桥三档试算各检查 12 个视口。
- 在官网导出 06:04 的完整档案，Linux 桌面推进到 06:05，离线单页推进到 06:06，再导回官网。浏览器重开后可撤回到 06:04。返回原试玩站时原班次、调度员及本地目录不变。
- 另测 Chromium、Firefox 和 WebKit 同源升级。Windows 及 macOS 仅在 Linux 环境核验架构和包内文件，仍待对应系统实机验收。

#### Alpha 1 · 过往发布记录

2026-12-29 首次上线，从 [公开提交 `5925b1a`](https://github.com/uukuguy/Tidal-Grid/tree/5925b1a2dfdb14ab6a5062147e16a4944cd8f01b/site) 构建。匿名回下载的 43 个文件与本地构建逐字节一致。线上 Chromium 检查覆盖中英文共 30 组视口，六支视频在桌面和手机尺寸下均能播放、拖动和关闭。原试玩站 `0.1.1-beta.3` 的 `/version.json` 与发布前逐字节一致。

同日开放[在线完整版](https://tidal-grid.vercel.app/play/?lang=zh)和[两种离线单页](https://tidal-grid.vercel.app/zh/#offline)，游戏构建仍为 `3b847b0`。线上 117 个文件与[公开构建](https://github.com/uukuguy/Tidal-Grid/tree/1e4ad41e3e3c5ce40251dd28f86be6e471fc44fd/site)逐字节一致。复核时使用独立浏览器配置，不接触玩家的本机数据。

- 未登录访问官网、发布页、README 和安装指南中的 41 个外部地址。直接下载四个桌面包、两个单页包和两份清单，核对文件名、大小和 SHA-256。
- 两种语言各测 15 组视口。首页按 **2** 进入南港带练，比较街区、转供现场与单线图。复电后失电用户从 72 组降至 36 组、再到 0 组，联络线负载率达到 111.2%。
- 区域战役从 06:00 推进到 06:04，关闭浏览器再开，主档相同且时钟暂停。切换中英文保留本班。由「原试玩版」返回原站，班次和调度员不变。

### 网页试玩版 · 原项目

GitHub 仓库已更名为 [uukuguy/Tidal-Grid](https://github.com/uukuguy/Tidal-Grid)。更新试玩版时，沿用现有 Vercel 项目 `grid-dispatch-simulation-cockpit`，让原域名直接提供页面。请勿将试玩站重定向到正式版。若重新导入仓库，请检查 Vercel 根据仓库名建议的项目名，避免误用 `tidal-grid` 发布试玩版。

浏览器按来源隔离数据。试玩版在 IndexedDB 的 `tide-training-v1` 保存班次与回放，在 localStorage 的 `tide-file` 及其班次键下保存当前进度指针和方案草案。仓库改名无需更改这些键。官网中英文完整版共用官网来源下的 `tidal.studio.hanhai/1` 存档。桌面版与离线文件分别存档。官网不会读取、迁移或覆盖原试玩记录。

## v0.1.1-beta.4 · 公测 04 · 追峰接力

2026-12-30，原试玩域名更新到 [公测 04](https://github.com/uukuguy/Tidal-Grid/releases/tag/v0.1.1-beta.4)。[线上浏览器验收](validation/beta4-browser.json)逐项比对了 47 个静态文件，检查原班次恢复、应急挑战、390 与 1280 像素雪原演出和原域名的更新提示。版本清单响应包含 `no-store`。

这次云端浏览器实测冷启动 2.87 秒可操作，3.66 秒显示高清地图。再次打开分别为 1.64 和 2.43 秒。网速、缓存和硬件会影响结果。GitHub 附件提供 ZIP、HTML 和校验清单，三项均已匿名回下载核对。

## v0.1.1-beta.3 · 公测 03 修订

[中文更新说明](RELEASES.zh-CN.md) · [English notes](RELEASES.md) · [离线下载](../release/README.md#离线试玩) · [本地加载与迁移测试](validation/hosted-beta3-patch1.json)

仅在个人试玩启动且本地没有有效名牌时随机选一位调度员。读取和写入沿用 `tide-file:dispatcher:1`。旧版自动选择林岑与手动选择的记录相同，均原样保留。训练服务不随机分配。界面按语言链接到对应的 Markdown，离线启动没有新网络请求。

从 [应用提交](https://github.com/uukuguy/Tidal-Grid/commit/158c5daf81ffa86f89d1fbba8dc2a1a853ef82d3) 构建网页和单文件版。在同源回环测试中加载上一份公测 03 单页并升级，两个班次、仿真时钟和方案 B 均可恢复。

### 公测 03 修订版上线记录

2026-12-27 08:58 UTC，原试玩域名切换到 [1e476af](https://github.com/uukuguy/Tidal-Grid/commit/1e476af69c1b3a9c5bfcc2e01a2b73a20d5b2bee)。[原站实测](validation/beta3-patch1-browser.json)核对 47 个线上文件，均与本地构建一致。`version.json` 返回 `0.1.1-beta.3`，缓存策略为 `no-store, max-age=0`。

保留两个已打开的 `0.1.0-beta.3` 页面，切换后在测试浏览器中触发标签页可见事件。两个页面均从原域名读取真实版本，弹出提示。主动选择「查看更新」和「更新并载入」后，第一份档案保留林岑与 19:30:05，第二份保留四个班次、三星成绩、自定义名牌、方案 B 和 19:30:50。

未登录 GitHub 下载[离线 ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.1-beta.3/release/Tidal-Grid-v0.1.1-beta.3-offline.zip)、[单页](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.1-beta.3/release/index.html)和[校验文件](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.1-beta.3/release/SHA256SUMS.txt)，均返回 HTTP 200。ZIP 解压后只有同一份单页。Firefox 直接打开文件，Chromium 通过隔离页面读取同一份 HTML，均断网导入四份旧班次、恢复方案 B、单步后刷新，名牌和时钟保持一致。

## v0.1.0-beta.3 · 林岑接班

[中文说明](RELEASES.zh-CN.md) · [English notes](RELEASES.md) · [离线下载](../release/README.md#离线试玩) · [首屏与迁移记录](validation/hosted-beta3.json)

公测 03 在公测 02 既有的版本检查上加入主动提示。检查时机和同源请求不变。玩家在提示窗点「查看更新」后才会暂停练习，点「稍后提醒」或按 Esc 则在本机记录版本号和一小时的截止时间。提醒到期后，下次检查可再次弹出。更新的版本不受此前的推迟影响。正在操作其他窗口时，提示会等到窗口关闭。离线单页不请求版本文件。

原先没有设置身份的玩家会在本机选中林岑，原有角色、改名和通用头像选择继续生效。顶栏和简报使用 288 × 192 的小图集，常态图集为 18,244 B。角色选择窗口仍使用 1536 × 1024 的高清图集。回环网络冷启动的 12 个响应体共 1,548,186 B。首次打开云港地图另取 3,576,658 B。

从 [`0f6f71d`](https://github.com/uukuguy/Tidal-Grid/commit/0f6f71dd67be5aab762e4127cc4bb49a69ef99ae) 的干净归档安装依赖并重建，两种产物均与工作区构建逐字节一致。离线单页为 25,535,199 B，ZIP 为 18,530,122 B。可用[本版校验文件](../release/SHA256SUMS.txt)验证两种下载。

### 公测 03 上线记录

2026-12-27 08:16 UTC，原域名切换到 [`0de2ad4`](https://github.com/uukuguy/Tidal-Grid/commit/0de2ad4bb52df8da86f617b0f1465f53723b7137)。[线上验收记录](validation/beta3-browser.json)覆盖 47 个文件和 4 个首页入口。版本文件返回 `0.1.0-beta.3` 及 `Cache-Control: no-store, max-age=0`。匿名 Chromium 首次加载的 12 个响应体共 1,567,683 B，首次绘制用时 0.29 秒，单步按钮在 2.12 秒时可用，高清图在 2.78 秒时就绪。回访时 10 个资源命中缓存，新增响应体共 7,453 B。这是一次云端实测，实际时延取决于网络和终端。

发布前打开两个独立的公测 02 测试页面，切换域名指向后模拟切回标签页。两个页面均从原站读取真实的新版本说明，点亮角标，经玩家操作后载入公测 03。未设置身份的一班保留 19:30:05 的进度并自动选中林岑。另一班保留沈知澜的自定义名字、19:30:50 的时钟、四个班次、三星和方案 B。

另在运行公测 03 的独立浏览器中模拟后续版本的响应，验证提示弹出时演练仍在运行、改名窗口关闭后再提示、一小时延后、切换新版、保存失败拦截和再次载入。没有向公开站点发布测试版号。

[公测 03 下载说明](RELEASES.zh-CN.md)使用指向版本标签的直链。未登录状态下下载 ZIP、HTML 和校验文件，确认 ZIP 仅含同一份 `index.html`。断网 Firefox 直接打开解压文件，验证首次头像、四班旧备份导入、星级、方案 B 和刷新续玩。

## v0.1.0-beta.2 · 风起值班台

[中文更新说明](RELEASES.zh-CN.md) · [English release notes](RELEASES.md) · [本地传输与迁移记录](validation/hosted-beta2.json)

本版首屏含 5 万母线、高清经营区地图、字体、Worker 和更新说明。在本地 Chromium 空白档案用 gzip 测得 11 个响应体合计 1,529,111 B。进入云港另取 3,576,658 B，回访时复用已缓存地形。调度员图集按需加载。离线版约 25.5 MB，全部资源内嵌，关闭联网检查。

### 本版上线记录

2026-12-27 07:36 UTC，原试玩域名切换至应用提交 [`47ff738`](https://github.com/uukuguy/Tidal-Grid/commit/47ff73880f93ad47b26852f1444faca22a200a4f)。[线上验收记录](validation/beta2-browser.json)覆盖 45 个文件。根路径、`/index.html`、应急挑战和英文临场研判入口均返回同一份新版首页。版本文件返回 `0.1.0-beta.2`，缓存策略为 `no-store, max-age=0`。

在云端 Chromium 的一次空白档案访问中，11 个响应体共 1,548,261 B。首次绘制用时 0.67 秒，单步按钮在 3.93 秒时可用，经营区高清图在 4.62 秒时就绪。再次进入时 9 个资源命中缓存，首页和版本说明共传输 7,490 B。实际时延取决于终端和网络。390 和 1280 像素宽的窗口均能从选关页进入雪原风雪现场，模拟时钟从 17:48:45 开始。

原站升级前，在独立测试档案中保存了 4 个班次。升级后逐项对比备份，回放记录、当前班次、地图视角和方案草案一致。跟班档的三星成绩仍在，方案 B 可以继续单步并刷新恢复。同一份旧版备份也通过了离线导入和续玩检查。

另用[更新测试](../scripts/updates_test.py)载入已发布页面，只在独立测试浏览器里模拟后续版本的响应。运行中收到更新只提示，保存失败会阻止重载。主动更新后保留原班次。切回标签页、恢复网络和回退版本的检查均通过。

### 同步 GitHub Release 和离线文件

1. 在发布提交中保留 `npm run build` 生成的 [单页版](../release/index.html)。[玩家下载页](../release/README.md#离线试玩)、两种语言的 README 和更新说明使用相同的版本号。两版 README 的说明入口直接链接到对应语言文档。
2. 在仓库根目录运行 `python3 scripts/package_offline.py`。脚本检查版本号、内嵌资源和 Git 工作区中的单页文件，将 `index.html`、只包含它的 ZIP 和 `SHA256SUMS.txt` 写入 `var/releases/v<版本号>/`。
3. 使用仓库直链时，将本版 ZIP 和校验文件复制到 `release/`，核对并提交。给这个提交打版本标签。下载链接固定到标签，确保旧版玩家以后仍能下载对应的文件。
4. 里程碑在 GitHub Release 草稿中核对版号、下载链接与中英文说明。同一轮的小修在原说明中补充版本号和独立下载链接，保留初版标签。用公开链接取回文件，在下载目录执行 `sha256sum -c SHA256SUMS.txt`，并用断网浏览器验证解压后的单页。

从应用提交的干净归档重建单页，产物与从公开仓库下载的文件逐字节一致。公测 02 单页共 25,484,003 B，SHA-256 为 `48fc8f83190d5d59f3a7136324ef1bd4f6e5fc5f549f5b0589dcb00565b0fffc`。Firefox 断网打开从 GitHub 下载的文件，完成 9 个应急挑战和 9 个临场研判的开场、时钟、天气、告警、暂停和恢复检查。云端 Chromium 受本地文件策略限制，采用断网环境下的同一份 HTML 响应测试。两个浏览器均验证了旧版线上备份导入、星级、方案 B 和刷新续玩。

### 版本提醒与安全更新

1. 发版时同步更新 [package.json](../package.json)、[锁文件](../package-lock.json) 的根版本及[中英文说明](../data/release-notes.json)。同一轮公测的小修仅递增补丁号，例如 `0.1.0-beta.3` → `0.1.1-beta.3`。后续里程碑应保持完整版本单调递增，例如 `0.1.1-beta.4`。原有标签和离线下载始终保留。支持数字版本及 `-alpha.N`、`-beta.N`、`-rc.N`。版本比较按数字进行，回退部署不会让新版玩家收到降级提示。
2. `npm run build:vercel` 从同一份数据生成页面文案与 [version.json](https://grid-dispatch-simulation-cockpit.vercel.app/version.json)。上传整个输出目录。版本文件响应为 JSON，使用 `Cache-Control: no-store, max-age=0`。入口需要重新验证，含内容哈希的资源继续长缓存。
3. 仅静态网页自动检查。打开、回到页面、网络恢复或前台每 10 分钟时向同源请求版本文件。窗口焦点变化有一分钟的限频。请求不带 Cookie、来源地址、成绩或名牌。超时、格式异常和断网不会中断演练。
4. 公测 02 发现新版只点亮角标，从公测 03 开始还会弹出提示。玩家主动点击更新时再次检查发布版本、存档修订号、当前班次、阶段和本机工作区。只在持久化成功、暂停或交班并退出回放后允许重载。此前没有检查功能的网页需先手动刷新一次。

## 临场研判与带教

[中文临场研判](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh&view=judgment) · [English field calls](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en&view=judgment)

`view=judgment` 和 `view=emergency` 打开各自的任务选择页，查看条件不会覆盖进行中的班次。初次访问的短班从 19:30:00 开始。持有旧档的玩家优先续玩，可在帮助中另开入门班次。沿用原域名、数据库和存档版本。

[本地传输记录](validation/hosted-field-calls.json)以 Chromium 空白档案和 gzip 统计响应体，含 Worker、字体和经营区高清地图。首屏传输 1,512,735 B。首次进云港另取 3,576,658 B，再次打开已缓存的班次传输 6,319 B。单文件版原始 24,860,974 B，适合完整下载后离线运行。站点实际速度还取决于网络、浏览器缓存和本机计算能力。

### 临场研判首发记录

2026-12-26 22:45 UTC，原域名切换至 [`69dd6d1`](https://github.com/uukuguy/Tidal-Grid/commit/69dd6d13fa988f90299f6050b1743af3bfe34c73)。[线上验收记录](validation/field-calls-browser.json)覆盖全部 42 个文件。根路径、`/index.html`、应急挑战和英文临场研判入口均返回同一份新版首页。首次接班能看到主动带教。操作手册有 16 个主题，临场研判有 9 项任务。

本次匿名 Chromium 冷启动收到 10 个响应，含经营区高清地形的响应体共 1,531,209 B。首次绘制用时 0.50 秒，单步按钮在 3.07 秒时可用，高清地图在 3.74 秒时就绪。再次进入时 9 个静态文件命中缓存。计时来自一台云端设备的一次访问，不能代表其他网络或终端。

[连续游玩测试](../scripts/coaching_test.py)也在原域名完成。新档从首班出发，做两次推演，拿到第三个不同任务的三星后进入标准。同题同档连续两次到时未通关后，下一局出现加强带教。通关后恢复正常提示。

旧档验收沿用升级前在原域名建立的隔离测试档案。逐项比对升级前后导出的 4 个班次、最近班次指针、视角和草案。南屿「灯塔熄灭」保留三星，云港「海湾保供」分支恢复至 19:30:50，方案 B 保留 239 MW。单步后刷新仍停在 19:30:55。切换英文可继续查阅手册和临场研判。

## 双语试玩版

[中文调度席](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh) · [English](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en) · [英文应急挑战](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en&view=emergency)

首次访问根路径默认中文。地址中的 `lang=en`、`lang=zh`、`lang=zh-CN` 可指定显示语言。游戏仅把语言选择写入 `tide-language`，不改动班次、快照、指令或备份格式。离线文件的 GitHub 链接只有在点击时才访问外站。

### 胜负说明与席位名称更新

2026-12-26 15:26 UTC，原域名切换至 [`2083458`](https://github.com/uukuguy/Tidal-Grid/commit/2083458366ed4c5d2a44f5bc27105aad5f7181dd)。[浏览器实测](validation/dispatch-browser.json)验证公开路径下 42 个文件与本地构建逐字节相同。离线单页为 24,721,714 B，SHA-256 为 `9399b715a4f4d5a965d5d68aa788971197bcd966c9d8383e39de7c3e07522f36`。分包版 HTML、CSS 和 JavaScript（含 Worker）的 gzip 估算为 465,908 B。28 张 WebP 均原样发布。

本次匿名 Chromium 冷启动访问 10 个响应，含默认高清地形的响应体共 1,484,899 B。首帧绘制 0.68 秒，单步键可用 6.49 秒，高清就绪 8.01 秒。重开后 9 个静态文件命中缓存。计时取自单台云端设备上与其他测试并行的一次访问，只供复现时参考。

升级前后在原域名复用同一个隔离测试档案。验证两局历史、最近班次指针与两份草案，云港「海湾保供」仍在 19:30:45，方案 B 保留 238 MW。中英文各导出一次，业务记录与升级前相同。旧档中的席位名称按显示语言呈现，玩家票号、备注和原始记录不改写。[胜负与读档验收](VALIDATION.md#任务判定与旧档验收)

### 双语版上线记录

此前双语版构建的离线单页为 24,688,588 B，运行 `sha256sum release/index.html` 应得 `b3f4ec58bce9ebc2caba0bec71164378408944e914108164ada3971b033d02e8`。分包版 HTML、CSS 与 JavaScript 含 Worker 的 gzip 估算为 455,239 B。高清图沿用 28 个字节一致的 WebP 文件。校验方法见[双语验收记录](VALIDATION.md#双语增量验收)。

2026-12-26 从 [`8c615fc`](https://github.com/uukuguy/Tidal-Grid/commit/8c615fc81d2752a6417c030b9f28f0334da78fc5) 构建并切换原试玩域名。[匿名 Chromium 验收记录](validation/bilingual-browser.json)列出 42 个与本地构建逐字节匹配的文件。另用独立浏览器档案打开中文、英文和英文应急入口，检查语言偏好、雪原阶段目标和 GitHub 链接。

本次冷启动含经营区高清图在内共 10 个响应体，按 `encodedBodySize` 合计 1,473,867 B。首帧绘制用时 0.91 秒，单步键在 4.09 秒时可用，高清地形在 5.02 秒时就绪。关闭页面后重访，9 个静态资源命中浏览器缓存。这是一台云端设备的一次观测，实际体验取决于网络和设备。

在切换窄屏修复版本前，独立测试档案保存了总调度席和云港两局。切换后重开同一浏览器，云港时钟仍为 19:30:45，方案 B 仍含 238 MW 草案。核对两次导出的班次、最近进度指针和各席位数据，切换语言后再次导出，三份业务数据一致。测试全程使用合成数据。

在原站用两种界面语言分别复核 19 种触控视口，经营区总览和 5 万母线全网图的地图控件均可点击。390 × 844 模拟触屏下，在全网图上打开演练中心，静置 61.1 秒采集的 46 张画面逐像素相同。应急挑战、故障编排、阶段目标和调度指令也通过了静置与窗口切换检查。

## 首版上线记录（双语更新前）

[应急挑战直达](https://grid-dispatch-simulation-cockpit.vercel.app/?view=emergency)会打开选题窗，保留原有演练，随后从地址栏移除打开面板的参数。取消选题可回原局。

首个公开测试版于 2026-12-26 用 Vercel CLI 构建，含弹窗稳定性修复的应用提交为 [`51ea6b6`](https://github.com/uukuguy/Tidal-Grid/commit/51ea6b6f6aa574a329511840e072d8ee190b6703)。先暂缓分配域名，核对入口、计算线程、主脚本、样式和三组地图，再切换原生产域名。切换后，匿名访问 `/`、`/index.html` 和 `/?view=emergency` 都返回 200，三个响应解压后相同。[42 个公开文件](validation/public-assets.json)均与该提交的本地构建逐字节相同。首屏 HTML、CSS 与 JavaScript 含 Worker 的 gzip 估算为 385,143 B，另按需下载 WebP 和字体。离线 HTML 为 24,524,761 B。

[匿名浏览器实测](validation/public-browser.json)在新建的 Chromium 配置中，首班含经营区高清图共 10 个响应，按 `encodedBodySize` 统计为 1,405,861 B，比原站整包 17,717,918 B 少 92.1%。同一配置关页后再访问，9 个静态资源的 `transferSize` 为 0，HTML 重新验证。记录含当次浏览器计时，受网络和本机并发计算影响。

该历史版本离线下载的 SHA-256 为 `77579d6d078e895d95827c7ced4da24e1b304a53fad1f74db291d21af9c62dd0`。在仓库根目录执行 `sha256sum release/index.html` 可核对文件。

该历史版本的 HTML 引用了 `index-DnOGGBMw.js` 和 `style-DG0BO1cm.css`。Worker 为 `local.worker-PUKJdr9J.js`。后续版本的文件名会改变。Git 推送是否自动发布取决于项目的 Git 集成和生产分支设置。

[演练中心顶部](images/challenge-entry.webp)有席位任务、应急挑战和故障编排。打开[应急挑战](images/challenges.webp)能看到 9 个独立场景。公开地址的 1440 像素视口核对了 5 万母线、回到原局、云港阶段目标与存档导出。1280 和 390 像素视口从简介接管「极夜山口」，核对了雪原地图。左下角的切换仅列当前席位。长期开着页面时可先暂停并等待存档，再强制刷新。保留站点存储。

## 从 GitHub 部署

1. 在试玩版项目的 Git 设置中核对关联仓库 `uukuguy/Tidal-Grid`。选择含 [vercel.json](../vercel.json) 的 `main` 分支作为生产分支。发布前可用 `work` 预览。
2. 根目录选仓库根目录 `./`，框架用 Vite，Node.js 选 24.x。保留仓库中的命令和输出目录。项目若有原先的手动覆盖，先对照下表。
3. 部署后打开站点根路径 `/`。首次进入应显示“潮境 · 试玩版”的线路动画，然后进入“瀚海互联经营区 · 跨区驰援”，时钟暂停在 19∶30∶00。检查区域电网、单步、复盘档案和重新打开后的进度。
4. 为长期游玩保留同一个生产域名。预览地址、生产地址、独立域名和本地文件各有自己的存档空间。换地址前请在旧地址的 **复盘档案 → 导出备份** 下载 JSON，再在新地址 **导入备份**。重复的班次会保留原记录。

| 项目 | 值 |
| --- | --- |
| Install Command | `npm ci --include=dev --no-audit --no-fund` |
| Build Command | `npm run build:vercel` |
| Output Directory | `dist-vercel` |
| 环境变量、启动服务 | 均无需配置。请勿提供内网地址、真实数据或密钥 |
| 线上入口 | `/` 或 `/index.html`，所有资源均为同源相对地址 |

`release/index.html` 供下载后双击运行，内嵌所有地形。`dist/` 则搭配本地 Node 服务。误用这两个目录发布会导致首屏过大或找不到 `/api`。

## 加载和缓存

- HTML 自带启动图形和关键样式。线路脉冲、中心光环与三段指示分别伴随界面下载、仿真引擎启动和初始潮流计算或历史恢复。等待较久时会显示重新载入入口。系统开启“减少动态效果”时使用静态提示。
- 首班下载经营区地图。区域地图随所选场景获取。挑战列表只读 576 × 384 预览图。主图解码期间可继续操作，等待超过约 0.65 秒会显示加载提示。若下载失败可在原班次重试高清图。首次从区域任务恢复也不需要先加载经营区大图。
- 构建脚本对照源文件校验全部 28 张 WebP。经营区 3120 × 2080，云港 3900 × 2600，其余七区 2730 × 1820。Vercel 发布过程无需重新采样，也无需额外图片优化服务。
- HTML 每次访问重新验证，带内容哈希的 `/assets/` 文件可在浏览器缓存一年。新构建引用新文件名，浏览器可以沿用未变化的图、字体和脚本。Vercel 按客户端能力协商传输压缩。不要手工替换 JS 为 `.gz` 文件。
- 同一浏览器和站点下用 IndexedDB 保存演练，localStorage 保存座席视角和方案草案。HTTP 缓存命中只影响下载，清除站点存储会删除进度。若浏览器禁止持久存储，界面会提示临时练习。换设备或清理数据前请导出。备份含票号及操作理由，请妥善保管。

| 启动 | 等待高清地形 |
| --- | --- |
| ![启动时的电网动画](images/startup.webp) | ![预览和高清图切换](images/progressive.webp) |

## 发布核对与旧档迁移

可在已构建 `dist-vercel` 的目录中运行[匿名验收](../scripts/published_test.py)。脚本用全新的浏览器环境，访问原站公开文件，无需管理员身份。另见下文 Python 环境安装命令。

```sh
.venv/bin/python scripts/published_test.py https://grid-dispatch-simulation-cockpit.vercel.app/ --match dist-vercel
.venv/bin/python scripts/language_test.py https://grid-dispatch-simulation-cockpit.vercel.app/
.venv/bin/python scripts/outcome_test.py https://grid-dispatch-simulation-cockpit.vercel.app/
DIALOG_HOLD_SECONDS=60 .venv/bin/python scripts/dialog_test.py https://grid-dispatch-simulation-cockpit.vercel.app/
```

- 添加 `--files-only` 跳过浏览器，仅核对文件。若只需验证交互即可去掉 `--match dist-vercel`。本机预览可将网址替换为 `npm run preview:vercel` 打印的回环地址。
- 原地升级验证使用此前发布的 `f1f9ca2` 静态目录作为旧站。执行 `.venv/bin/python scripts/upgrade_test.py 旧版目录/dist-vercel`，在同一回环地址先保存 4 局，再切换到新构建。检查记录、三星、回放分支、方案 B 草案、视角和时标。独立窗口还检查了重复导入跳过已有班次，以及新旧 6 局一起导出。旧局沿用旧规则，另开练习启用当前版本。
- [弹窗静置检查](../scripts/dialog_test.py)也在生产站执行。云港跳闸后依次打开演练中心、阶段目标和调度指令，每个窗口分别核对 4 张相同的静置画面。继续运行时另核对时钟更新、报告和档案的切换。只在独立测试档案中执行，避免影响已有进度。
- [南屿进线](../scripts/feeder_test.py)和[手机工具栏](../scripts/mobile_map_test.py)也接受生产地址作为首个参数。模拟触屏包括 19 种视口。实体设备性能须在对应设备上测试。

## 原生产站与拆包版对照

旧站的 HTML 与 `a15df1b` 的单文件相同。线上虽有 Brotli 压缩，仍需整包下载 17,717,918 B。首个拆包版 `f1f9ca2` 首班 10 个响应体共 1,360,335 B，下降 92.3%。逐项校验生产站的 42 个文件，解压后与该次本地构建一致。生产站首次访问和缓存命中时的时延、CPU 占用差异很大，不宜用单次打开推断固定提速倍数。

下表是同机回环对照。每组 3 次冷启动，使用独立 Chromium 环境，交替测试顺序，所有请求共享带宽，每次请求附加 80 ms。旧站使用当时获取的原始 Brotli 响应体，拆包版使用本机 Brotli 级别 5 与原始 WebP、字体。计时均从导航开始，取各项中位数。可操作以单步键可用为准，高清以经营区 3120 像素宽原图解码为准。[分次记录](validation/launch.json)

| 带宽 | 首次绘制，旧 / 新 | 可操作，旧 / 新 | 高清，旧 / 新 |
| --- | ---: | ---: | ---: |
| 2 Mbps | 71.32 / 0.38 秒 | 74.33 / 4.72 秒 | 75.04 / 6.82 秒 |
| 10 Mbps | 14.91 / 0.49 秒 | 17.31 / 3.80 秒 | 18.18 / 5.31 秒 |
| 50 Mbps | 3.62 / 0.62 秒 | 6.04 / 3.89 秒 | 6.67 / 5.07 秒 |

## 本地传输实测

[公测版 51ea6b6](validation/hosted-beta.json) 在 2 Mbps 共享带宽、每个请求额外 80 ms 条件下，首次总调度席下载 1,388,179 B。展开九张挑战卡新增 655,566 B，进入云港新增 3,576,658 B，再次进入云港只传输 5,870 B 的 HTML。测试保留了总调度席和云港两局、两处时钟和方案 B 草案，还核对了高清地形及计算线程分别遇到一次 HTTP 503 后的恢复。该次同时运行其他浏览器测试，耗时包含资源争用。

### 首次拆包时的对照

拆包版 `f1f9ca2` 的另一组 Chromium 冷启动，所有请求共享 2 Mbps，每次请求增加 80 ms 等待。场景顺序会影响缓存命中。该组数据只统计各阶段新增的下载。

| 阶段 | 下载量 | 实际内容 |
| --- | ---: | --- |
| 首次进入总调度席 | 1,346,771 B | HTML、主脚本、样式、Worker、字体、经营区预览和高清地形 |
| 展开九张应急挑战 | 655,566 B | 新增八张区域预览，经营区预览已缓存 |
| 接管云港 | 3,576,658 B | 云港高清图与选中设备图 |
| 关页后重新进入云港 | 5,654 B | 只请求 HTML，浏览器复用其余资源 |

同版本离线文件为 24,197,610 B。若把整份 HTML 以同样的 gzip 6 压缩，响应体约 17.87 MB。按上述路径首次进入总调度席节省约 92.5% 的传输量。所有区域电网地图仍保存在部署目录中。

在这次限速实测中，首次绘制约 0.48 秒，总调度席操作界面约 6.2 秒，经营区高清图约 7.0 秒。云港沙盘出现后，约 1.2 秒完成一次 5 秒仿真步进，约 15.9 秒显示高清图。首次绘制时间包含浏览器启动渲染，全部耗时包含运行测试的开销。结果不代表线上承诺。

## 本地复现

```sh
npm ci --include=dev --no-audit --no-fund
npm run build:vercel
npm run preview:vercel -- --host 127.0.0.1
```

在另一个终端可运行浏览器验收。需要 Python 3.12、uv 和 Chromium，`CHROMIUM` 默认是 `/usr/bin/chromium`。脚本自行启动临时回环服务器，不依赖预览进程。

```sh
uv sync --frozen
mkdir -p var
git show a15df1b:release/index.html > var/legacy.html
uv run --frozen python scripts/hosted_test.py --mbps 2 --latency-ms 80 --upgrade-from var/legacy.html --out var/hosted.json
uv run --frozen python scripts/launch_comparison.py var/legacy.html --mbps 10 50 2 --repeat 3 --out var/launch.json
```

历史版文件需有相应 Git 历史。没有旧版时，第一条验收命令可去掉 `--upgrade-from var/legacy.html`，跳过旧档迁移和第二条对照命令。迁移验证会在同一来源先开两个班次并保存未发草案，再替换为新构建，核对时钟、档案、B 方案和备份导出。2 Mbps 下旧 HTML 仅下载就超过 70 秒。脚本按文件大小和带宽给旧站预留下载时间，新站启动检查仍为 60 秒。对照命令默认在本机重压两版 HTML，若另有匹配的原始 Brotli 响应体，可用 `--wire 路径` 校验并复用。不同构建和重压方式会改变字节数。

常规静态验收只提供构建目录内的静态文件，读 `vercel.json` 的缓存头，为 HTML、CSS、JS 使用 gzip 6。限速由所有请求共享，包含 Worker。统计值为响应体字节，未含握手和报文头。脚本还会模拟雪原大图和 Worker 各一次 HTTP 503，验证重试和班次恢复。[首次拆包实测](validation/hosted.json)和[公测版实测](validation/hosted-beta.json)均来自本地 Chromium。线上延迟、缓存命中、Brotli 压缩和玩家 CPU 速度会不同。

## 发布后排查

| 现象 | 检查 |
| --- | --- |
| 看见旧版或缺少演练中心 | 核对生产域名指向的 Git 分支和提交，核对输出目录 |
| HTML 单次传输十几 MB | 检查是否直接发布了单文件，或把分支旧配置带到 Vercel |
| 控制台请求 `/api` 或出现 WebSocket 错误 | 检查是否部署了 `dist` 或自定义了错误的构建命令 |
| 启动画面一直等待 | 检查同源 JS、CSS 和 Worker 能否返回正确 MIME 类型。若配置了 CSP，允许同源 Worker、脚本、字体、图片和项目所需样式。新部署后刷新页面获取最新文件名 |
| 高清图加载失败 | 检查静态文件是否为 WebP。避免把资源的 404 重写成 HTML。网络恢复后点“重试高清” |
| 进度消失 | 回到原域名、浏览器和用户配置，核对浏览器隐私策略，或从先前导出的本地备份恢复 |
