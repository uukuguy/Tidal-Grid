[English](RELEASES.md) · **简体中文** · [试玩指南](../README.zh-CN.md) · [在线试玩](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)

# 潮境 · 试玩版更新记录

[《潮境》0.2 Alpha 2](DESKTOP.zh-CN.md) 可[直接玩完整版](https://tidal-grid.vercel.app/play/?lang=zh)、[下载桌面版](https://tidal-grid.vercel.app/zh/#download)或[下载离线单页与四场练习](https://tidal-grid.vercel.app/zh/#offline)。原试玩版单独存档，下方更新记录只适用于原试玩版。

## v0.1.1-beta.4 · 公测 04 · 追峰接力

2026 年 12 月 30 日 · [下载离线 ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.1-beta.4/release/Tidal-Grid-v0.1.1-beta.4-offline.zip) · [单页版、校验值与存档迁移](../release/README.md#离线试玩)

**这一令，究竟帮了谁？** 云港海湾电厂出力调到 310 MW，30 秒后最忙的线路到了 119.2%。如果不下令，同一时刻只有 116.4%。回到令前改试 230 MW，线路回到 113.9%，仍然越限。接下来要看供电路径和剩余备用。

[![本令回看显示不下令和实际操作在同一时刻的差别](images/order-04-zh.jpg)](images/order-04-zh.jpg)

- **本令回看**　练习中点沙盘下方的「本令回看」，窄屏点「对照」。对齐外部事件和之前的指令，只去掉刚才那一令，最多看已经走过的 30 秒。点最高负载率定位线路。允许重试时可从令前另开一局，保留原局。考试、延迟和量测缺失会限制回看。
- **[追峰接力](images/relay-04-zh.jpg)**　在 **演练中心 → 席位任务 → 云港 → 八区共训 → 晚峰爬坡** 选「先冲高」或「后冲高」。看本地**实增**，给执行和爬坡留时间。在两段窗口各连续守住一个出力区间，越限、缺测或仍有待执行令会打断计时。两段达成且三星交班才得接力章。八区都能加练，每档难度各有 16 枚。常规三星规则不变。
- **[功率平衡](images/exchange-04-zh.jpg)**　点顶栏净受入或净送出，核对本地发电与区外交换。安澜开局的 574 MW 本地发电加 78.4 MW 受入，正好覆盖 648 MW 负荷和 4.4 MW 网损。失供后只计已供负荷。这里用的是准静态潮流，不能据此推断动态频率。

沿用原试玩网址，历史班次、头像、草案和星级继续保留。离线用户换文件前请先在 **复盘档案** 导出备份。完整版与试玩版各用自己的存档格式。

## v0.1.1-beta.3 · 公测 03 修订 · 首班名牌

2026 年 12 月 27 日 · [下载离线 ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.1-beta.3/release/Tidal-Grid-v0.1.1-beta.3-offline.zip) · [单页版、校验值与存档迁移](../release/README.md#离线试玩)

- **首次接班。** 没有本地名牌时，从林岑、岳松、齐川、陈望潮、陆晴、沈知澜中等概率选一位，立即保存。刷新或切换语言不会重抽。点顶栏头像可以换人或改名。
- **老玩家。** 原头像、通用头像和各自的昵称都会保留。上一版已自动选中的林岑也会保留。班次、星级与 A/B 草案的存档格式不变。
- **更新说明。** 试玩指南和游戏「版本与更新」中的「完整更新说明」直接打开当前语言的文档。离线单页仅在点击外部链接时需要联网。

[![新档案中随机选中齐川，可在六位调度员间切换](images/portrait-03-1.jpg)](images/portrait-03-1.jpg)

[查看新版更新窗口](images/version-03-1.jpg) · [在线试玩](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)

## v0.1.0-beta.3 · 林岑接班

2026 年 12 月 27 日发布 · [下载离线 ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.0-beta.3/release/Tidal-Grid-v0.1.0-beta.3-offline.zip) · [单页版与校验值](https://github.com/uukuguy/Tidal-Grid/blob/v0.1.0-beta.3/release/README.md#离线试玩)

**第一班就有调度员。** 没有设置过身份时，林岑会自动接班，顶栏和任务简报都会显示她的头像。此前已选的角色、通用头像和每位角色的自定义名字都会保留。

[![首次接班，系统已选中负责互联协调的林岑](images/lin.jpg)](images/lin.jpg)

**发现更新，主动弹窗。** 网页在打开、切回、恢复联网和前台每 10 分钟检查更新。发现新版时，提示窗会显示版本号、标题和第一条变化。演练继续运行。如果正在填写指令或改名，提示会等当前窗口关闭后再出现。

- 点**查看更新**可读完整说明。运行中的练习会暂停。保存完成并退出回放后，可点**更新并载入**。重载前会再次核对本机存档。
- 点**稍后提醒**或按 **Esc**，一小时内不再弹出同一版本。期间若有更新的版本，仍可收到提示。随时可点**试玩版**角标查看。
- 仍开着公测 02 页面时，先点亮起的角标升级到公测 03。更早的页面请保存并手动刷新一次。离线版不会联网检查，替换文件前请先导出备份。

[![当前版本、更新检查和历史说明](images/version-03.jpg)](images/version-03.jpg)

## v0.1.0-beta.2 · 风起值班台

2026 年 12 月 27 日发布 · [下载离线 ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.0-beta.2/release/Tidal-Grid-v0.1.0-beta.2-offline.zip) · [单页版与校验值](https://github.com/uukuguy/Tidal-Grid/blob/v0.1.0-beta.2/release/README.md#离线试玩)

朔原，15:40。沙墙向风场推进。你能从地图上看出风电骤降后，哪条通道会先吃紧吗？

[![朔原「沙墙压境」，事故发生时的出力与通道量测](images/dust.jpg)](https://grid-dispatch-simulation-cockpit.vercel.app/?view=emergency&lang=zh)

### 这一次怎么选关

| 入口 | 要做的决定 | 适合何时玩 |
| --- | --- | --- |
| 席位任务 | 从事故前观察，选择设备、时机和指令顺序 | 新手先练「跨区驰援」 |
| [应急挑战](https://grid-dispatch-simulation-cockpit.vercel.app/?view=emergency&lang=zh) | 第一声告警已响。限时确认，在风险和用令限额内恢复供电或处置越限，守到交班 | 想直接接手事故 |
| [临场研判](https://grid-dispatch-simulation-cockpit.vercel.app/?view=judgment&lang=zh) · 进阶 | 对照前后量测，既要把交换功率调进计划带，又要让线路或断面不越限 | 能处置单次事故后，再练两项约束 |
| 故障编排 | 自选触发时刻和设备，安排一组变化 | 想验证自己的推断 |

**应急响应**是应急挑战里的现场处置提示。临场研判排在它后面。进阶指决策内容，难度档位仍可选择。跟班先练第一轮，标准和极限还会出现第二轮变化，先前正确的出力方向有可能需要反过来。

[![云港「潮位之间」研判开局，先看双重约束和阶段目标](images/dawn-preview.jpg)](https://grid-dispatch-simulation-cockpit.vercel.app/?view=judgment&lang=zh)

### 沙盘上多了什么

- 9 个应急挑战和 9 个临场研判各有[开场时刻](../data/watch-hours.json)、光照和天气。雪原风雪、朔原沙墙、安澜炉光和港湾晨曦随现场变化。沙盘标记只跟随已报告的告警和设备变化。
- 点沙盘上的天气牌查看本关说明或研判量测。暂停、打开覆盖窗口或关闭「显示与帮助 → 启用动态潮流与环境动效」都能让场景静止。单线图和全网拓扑保持简洁。
- 新开的「铁水未冷」从 03:20 起算，既有班次沿用各自的起始时间。演出时钟与电气初值分开保存。动画不改变故障序列、潮流输入、评分或答案。

### 为自己选一张名牌

[![默认身份和六位调度员，可单独修改显示名](images/operators.jpg)](images/operators.jpg)

点击顶栏头像，可保留默认身份，或选林岑、岳松、齐川、陈望潮、陆晴、沈知澜。每位可单独改名，最长 18 个字符。名牌保存在当前浏览器，独立于班次备份，切换不会改动权限、计分和既有成绩。遇到已报告且尚未确认的告警，头像会进入警觉状态。

### 已经开着网页怎么办

[![点击左上角试玩版标记查看版本与更新](images/release.jpg)](images/release.jpg)

第一次从更早的版本过来，请先保存并手动刷新一次。从本版开始，网页进入、切回、恢复联网和前台每 10 分钟会检查同站的版本说明。另一个窗口重新获得焦点时也会检查，短时间重复切换会合并请求。

发现更新只在试玩版标记旁提醒。点开可看新版说明，稍后处理也可以。保存完成、暂停或交班并退出回放后，点击「更新并载入」。若无法确认存档，页面会保持打开，可先从复盘档案导出备份。换浏览器、换设备或移动离线 HTML 前也请先导出。离线单页版不联网检查版本。

## 上一轮 · [69dd6d1](https://github.com/uukuguy/Tidal-Grid/commit/69dd6d13fa988f90299f6050b1743af3bfe34c73)

加入 9 项临场研判、首班带教、自动进阶、卡关后的主动提示、16 个手册主题和 A/B 方案对照。通关看交班时的三星，成绩按档位分别保留。本版沿用原有 **111 项任务**，增加选关说明、现场演出、名牌和版本提醒。

## 更早 · [2083458](https://github.com/uukuguy/Tidal-Grid/commit/2083458366ed4c5d2a44f5bc27105aad5f7181dd)

任务简介和局内简报统一阶段目标、胜负与星级说明，更新席位称呼，保留原有存档标识。

[核对验证方法](VALIDATION.md) · [发布与缓存](VERCEL.md)
