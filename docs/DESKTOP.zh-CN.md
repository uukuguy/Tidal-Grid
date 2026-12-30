[English](DESKTOP.md) · **简体中文** · [项目首页](../README.zh-CN.md) · [官网](https://tidal-grid.vercel.app/zh/) · [立即开玩](https://tidal-grid.vercel.app/play/?lang=zh) · [原试玩版](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)

# 潮境 · 0.2 Alpha 2

[![潮境 · 万家灯火，在你手中。](../site/media/alpha2-zh.jpg)](https://tidal-grid.vercel.app/zh/)

**06:24，南港新桥站跳闸。** 72 组用户失去供电，急救中心就在其中。抢修队要等故障隔离才能进场。你能把灯先点亮，但另一条线路已经很热了。下一道指令，你会发给谁？

[**32 秒实机预告**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4) · [看 66 秒南港带练](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-zh.mp4) · [早一分钟，值多少分？实机对照 51 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-zh.mp4) · [发布页](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.2) · [问题反馈](https://github.com/uukuguy/Tidal-Grid/issues)

## 在浏览器接班

[**立即开玩 · 0.2 Alpha 2 完整版**](https://tidal-grid.vercel.app/play/?lang=zh)　无需登录或安装。初次进入请等地图加载，建议用电脑和鼠标，手机请横屏。首页按 **2** 体验南港首班带练。带练可重复，不会覆盖正在进行的值守。

**离线玩**　[完整单页版 · ZIP · 36.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Portable.zip) · [四场复盘练习 · ZIP · 37.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-Replay-5462ed3.zip) · [两个 ZIP 的校验清单](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Web-SHA256SUMS.txt)。解压后用电脑浏览器打开 HTML。四场练习各自存档，转入无尽后继续保存。

- **完整单页版**包含首页带练、无尽调度、区域战役和全网战役。桌面完整版与网页完整版沿用同一套调度规则。
- **四场复盘练习**可以从四个现场分别接手，重练时可回到原题。换设备前，在「设置与存档」逐场导出备份，在另一台设备的练习选集导入。
- 每个 ZIP 只有一个 HTML。使用允许本地存储的常规浏览器窗口。离线续玩请保持原文件名、路径和浏览器配置。部分浏览器会限制本地文件存档，先核对保存状态再退出。

<a id="alpha2"></a>

## Alpha 2 · 第二台岸桥

[![云港 06:00，右栏比较单机与双机作业，260 号线有跳闸风险](../site/media/cranes-zh.jpg)](../site/media/cranes-zh.jpg)

**[在官网试一下](https://tidal-grid.vercel.app/zh/#cranes)**。白鹭号等着装船，还差 130.3 MWh 的作业量。开一台岸桥，还是两台同时开？进入 **全网战役 → 瀚海的三天 → 云港 → 新手**，依次按 **W、R** 打开生产保供。在第 1 天 06:00 对比三档。

| 档位 | 港区用电 | 260 号线切换瞬间 | 按当前风力与供电比例估算 |
| --- | ---: | ---: | --- |
| 停吊 | 0 MW | 42.7% | 货物留到下一班 |
| 单机 | 41 MW | 75.5% | 09:11 完工 |
| 双机 | 74 MW | 101.9% | 持续供电可在 07:46 完工，但照此约 20 分钟就会跳闸 |

先点风险行在沙盘定位。试算不会下令。选上方档位才会执行。可以设 **5、15 或 30 分钟** 后暂停复查，存档重开仍然有效。复查时看实际交付与线路温度，由你决定是否换档。云港之外，各地的制氢、蓄冰、连铸等负荷有各自的约束。

### 错峰交付 · 两批都准时，还能把晚峰留给居民吗？

[![云港区域战役，错峰交付仪表给出 08:15 至 09:18 的用电预算和交班均值](images/peak-delivery.webp)](images/peak-delivery.webp)

在**区域战役**或**区域无尽**中，点沙盘上的错峰提示，或依次按 **W、R**。看云港这班的右栏，08:15 到 09:18 能用 19.4 MWh。吊机多开一会儿能赶上交货，却可能吃完下一段高峰要留的余量。换到澜川，还要看应约前已经送了多少电。

- 连续两批各交付至少 90%，保持支线安全、生产连续，且峰段用电或提前送电都在本批预算内。成功交班才点亮成就。错过它仍能过关，分数和星级照常计算。
- 仪表下方是剩余各批需要达到的平均交付率。按 **B** 查哪一批中断了连交。切回首页看别的席位后，继续原班会回到刚才选中的设备、缩放和图层。

### 四场离线练习，八项加练

点顶栏 **目标** 查看实时进度。先达到本场守住条件，再尝试两项加练。加练失手仍可以继续这一班。

| 现场 | 第一次看什么 | 下次可以怎么试 |
| --- | --- | --- |
| 黑下来的街区 | 少供电量的余量 | 让关键用户零少供，同时让越限分钟保持为零 |
| 三站接连失电 | 连续低供电还剩多久 | 把少供压到 5 MWh 以内，并避免热跳闸 |
| 九百多分的败局 | 这次少用的电在回补时有多少真正配上 | 达到本单配对量目标，并使配对量占实移电量至少 90% |
| 再争一星 | 哪组接力用户与热线路共用路径 | 交付不少于原班，同时把越限时间再压低 10 分钟 |

**同样交付 20.17 MWh，质量可能不同。** 第三场实测，实移 21.27 MWh 时，配对占比约 95%。实移 29.46 MWh 时，配对量没变，占比却只剩约 68%。先检查回补窗口，再决定第一段移多少。

复盘时点底栏倒计时可暂停看对照。从预警或事发点接班，到同一时刻再看分数和损失。跨天时先看刚结束的一班，采用本次后才进入下一班。每场各自保存，转入无尽仍可续玩。**重练** 会回原题，想保留当前走法请先导出本场备份。

<a id="saves"></a>

### 换设备，还是只想分享一个局面？

在 **设置与存档 → 导出完整档案** 保存 JSON。到另一端选 **导入存档**，核对席位与时钟后，点 **先备份本机**，再确认导入。官网在线完整版、完整离线 HTML 和桌面版可互传。文件由你保管，没有自动云同步。

[![核对当前班次和导入班次，可取消、先备份本机或确认导入](images/handoff-02-zh.jpg)](images/handoff-02-zh.jpg)

| 用途 | 操作与影响 |
| --- | --- |
| 换电脑，带走两局进度、个人成绩和设置 | **导出完整档案** 会带走以上内容。导入会替换目标端档案，积分不会叠加 |
| 分享一个决策点 | **仅导出本局** 不含另一局、设置和个人成绩。导入后，本机当前局移到另一槽，覆盖该槽原进度，保留本机成绩与设置 |
| 刚导错文件 | **撤回导入** 可恢复导入前的档案，重开后仍可用。只保留一份撤回副本 |
| 带走四场练习或原试玩进度 | 练习选集逐场导出并在选集里导入。原试玩使用 **复盘档案** 中的备份，不能导进完整版 |

从 Alpha 1 的完整离线单页升级，请先备份旧 HTML 和浏览器数据。用同一浏览器配置，把新版 HTML 放到原路径，保留旧文件名。确认旧班次出现后，先导出完整档案。若浏览器限制本地存储或拒绝保存，请先解决提示再关闭页面。

## 桌面下载

**0.2 Alpha 2 · 构建 `5462ed3`**　单人离线 · 简体中文和英文 · 合成电网 · 本机存档。按电脑配置选择一个安装包。

| 电脑 | 选择 | 直接下载 |
| --- | --- | --- |
| **macOS · Apple Silicon** | M 系列芯片 | [ZIP · 151.2 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Apple-Silicon.zip) |
| **macOS · Intel** | Intel 处理器 | [ZIP · 155.3 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Intel.zip) |
| **Windows · x64** | 64 位安装程序 | [EXE · 144.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Windows-x64-Setup.exe) |
| **Linux · amd64** | Debian / Ubuntu | [DEB · 127.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Linux-amd64.deb) |

[下载 SHA-256 校验清单](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-SHA256SUMS.txt) · [打开所有附件](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.2)

> **先行版提示**　macOS 与 Windows 包尚未做发行签名，Mac 包也未公证，系统可能拦截。请保留系统安全设置。遇到拦截可先玩网页版，反馈时注明系统版本和包名。Linux 包已在桌面环境实测。Mac 与 Windows 已查验包结构、架构和应用内容，仍待真机验证。

1. **macOS**　在苹果菜单的「关于本机」查看芯片。M 系列下载 Apple Silicon，Intel 处理器下载 Intel。解压后将 Tidal Grid Studio 拖入「应用程序」。
2. **Windows**　使用 x64 安装程序。安装后从开始菜单打开 Tidal Grid Studio。
3. **Linux**　使用 Debian 或 Ubuntu 的软件安装器打开 DEB。中文显示不全时，检查系统是否装有中文字体。
4. 下载中断或点错架构时，回到上表重新选择。GitHub 自动列出的 **Source code** 是公开试玩仓库的快照。桌面游戏通过上表的四个包分发。

<details>
<summary>核对文件完整性</summary>

在下载目录打开终端。挑选与你的文件对应的一行，核对输出与清单中同名文件的 64 位十六进制值。校验值能帮助发现误下和损坏，发行签名仍需另行核验。

```bash
shasum -a 256 TidalGridStudio-0.2-Alpha2-5462ed3-Apple-Silicon.zip
shasum -a 256 TidalGridStudio-0.2-Alpha2-5462ed3-Intel.zip
sha256sum TidalGridStudio-0.2-Alpha2-5462ed3-Linux-amd64.deb
```

```powershell
Get-FileHash -Algorithm SHA256 -Path .\TidalGridStudio-0.2-Alpha2-5462ed3-Windows-x64-Setup.exe
```

</details>

## 第一次接班，先按 2

[![首页有无尽调度、南港复盘练习、区域战役和全网战役四个入口](../site/media/menu-zh.webp)](../site/media/menu-zh.webp)

进入 **南港复盘练习**，时钟停在 06:24。跟着沙盘光带找到新桥站，悬停右栏开关，看图上哪一个触点被圈出。线路显示零潮流时，开关仍可能处在合位。检查完所有相连开关，再让抢修队进场。

| 新桥失电 · 72 组 | 一次转供 · 剩 36 组 | 全部复电 · 联络线 111.2% |
| --- | --- | --- |
| [![故障时的街区](../site/media/lights-out-zh.webp)](../site/media/lights-out-zh.webp) | [![南港联络转供，急救中心恢复](../site/media/scene-link-zh.jpg)](../site/media/scene-link-zh.jpg) | [![单线图显示 110 kV 联络线越限](../site/media/scene-scheme-zh.jpg)](../site/media/scene-scheme-zh.jpg) |

先看停电街区，再看急救中心的转供路径，最后切到单线图核对负载率。两侧全接，联络线达到 **111.2%**。在这个工况下，让出 22 MW 可以把它降到 **88.0%**。再试一次，先保急救中心和泵站，看看能不能少让一点电。

[![南港首班，站内相连开关和图上的操作引导](../site/media/south-zh.webp)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-zh.mp4)

- 右栏顶部的左右箭头可以沿站、线和对端站来回看。返回只改变视角，已下达的指令仍然生效。
- 按 **H** 查当前操作，按 **B** 看目标、积分和判定依据。点左上角「首页」，或先按 **K** 再按 **H**，可暂停离场。点「回现场」继续。
- 想换个做法，可在复盘中单独重试。原班次会保留。第一次带练免费，正式值守中请教同席前会显示费用。

## 三种值守，三档难度

| 首页 | 你来决定 |
| --- | --- |
| **1 · 无尽调度** | 在总调度席、8 个区域或 32 个片区之间选择辖区。天气、负荷和可用余量都会变化。先把今天的晚高峰守住。 |
| **3 · 区域战役** | 2、6 或 12 个模拟小时。外区送电有约定边界，你要调动本地资源，隔离故障、转供、抢修，再将供电切回。 |
| **4 · 全网战役** | 6 或 72 个模拟小时。《瀚海的三天》可从八个区域调度席或总调度席开局。换到总调度席，决定哪些区域有余力支援。 |

**新手、进阶、挑战**都可暂停。计分值守分别有 3、2、1 次同席求助机会。首次求助记 5 分，再次 10 分，第三次 15 分。只从超过 600 的部分扣除，回看和认线免费。想先看风景，首页按 **G** 自由看图。

[![瀚海的三天 · 总调度席看八区联动](../site/media/world-zh.webp)](../site/media/world-zh.webp)

## 本版看点 · 早一分钟，值多少分？

云港第 2 天 14:36，冷链船还在要求 110 MW，一分钟后会要 128 MW。此时 #436 没有越限。你会提前把接入比例从 45% 调到 40%，还是等读数真的超标？

[![同一条线提前行动，试算峰值 104.4%，实测 99.2%，预判避限加 5 分](../site/media/ship-zh.webp)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-zh.mp4)

| 同一开局的两种操作 | 核实的结果 | 19:00 交班 |
| --- | --- | --- |
| 14:36 提前调至 40% | 试算 104.4%，实测峰值 99.2%。预判避限 **+5** | 909 分 · 两星 |
| 14:37 出现告警，14:40 调至 40% | 实际越限 3 个整分钟，及时控限 **+2** | 906 分 · 两星 |

这是云港新手固定工况 #381 的一组实测。两种奖励都要稳供 3 个模拟分钟。及时控限的窗口为 5 个模拟分钟。每次事件只算一次，每类取最好的一次，每班取最高两类，最多 10 分。少供电量和越限时长另计。单纯查看预报、制造越限再撤回、等负荷自己回落都不会获得这笔奖励。

**在首班里亲自试一次。** 南港 06:24，改变让电与两次转供的顺序，06:44 在同一时刻比较。先让电再转供得 679 分，接通后立即控限得 676 分。等到 06:28 才开始，虽然及时控住了越限，但已少供 7.30 MWh，只得 628 分。这里记录的是过程分，抢修复电还要继续。

| [![无尽调度 · 云港](../site/media/endless-zh.webp)](../site/media/endless-zh.webp) | [![区域战役 · 南港](../site/media/regional-zh.webp)](../site/media/regional-zh.webp) |
| --- | --- |
| 无尽调度 · 云港 | 区域战役 · 南港生命线 |

## 续玩和升级

退出前到「设置与存档」确认本班已经保存。完整版下次打开会暂停在上次保存的时刻。官网、桌面版、离线文件和[原试玩版](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)分别保存。请保留原浏览器配置与站点数据。切换中英文不切换官网档案。 换设备请看[完整版存档互传](#saves)。

升级桌面版前完全退出游戏，备份整个 `Shifts` 文件夹，保留当前档和上一份备份。新版记录可能无法用旧程序读取。

| 系统 | 默认存档目录 |
| --- | --- |
| macOS | `~/Library/Application Support/Tidal Grid Studio/Shifts` |
| Windows | `%APPDATA%\Tidal Grid Studio\Shifts` |
| Linux | `~/.config/Tidal Grid Studio/Shifts` 或 `$XDG_CONFIG_HOME/Tidal Grid Studio/Shifts` |

在[公开反馈区](https://github.com/uukuguy/Tidal-Grid/issues)可以直接查看已知问题。提交新问题需登录 GitHub，选择 **New issue → Tidal Grid 0.2 Alpha 2**。请附版本、操作系统、浏览器或包名、席位、难度和模拟时刻。不要上传存档、个人信息或真实电网数据。游戏只使用合成电网，不能用于真实调度。

<a id="media"></a>
## 发布素材

[![从一条街，到一整张网 · 潮境 32 秒桌面预告](../site/media/preview-zh.jpg)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4)

预告片取自本次桌面包，含原创配乐。下面两段教学实录带画面说明，静音观看即可。

[Alpha 2 横版封面](../site/media/alpha2-zh.jpg) · [生产保供实机](../site/media/cranes-zh.jpg)

**Alpha 1 发布档案**　[**32 秒实机预告**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4) · [横版海报](../site/media/launch-zh.jpg) · [手机竖版海报](../site/media/poster-zh.jpg) · [南港带练 66 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-zh.mp4) · [云港实机 51 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-zh.mp4) · [English media](DESKTOP.md#media)

> **万家灯火，在你手中。** 06:24，南港新桥站跳闸。你让一整条街重新亮起，却看见另一条线路冲到 111.2%。下一道指令，提前一分钟，结局会不同吗？《潮境》0.2 Alpha 2 现可在线或离线游玩。从第一班到《瀚海的三天》，换个席位再试一次。

[下载与分享](https://tidal-grid.vercel.app/zh/#download) · [立即开玩](https://tidal-grid.vercel.app/play/?lang=zh) · [继续原试玩版](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh) · [返回项目](../README.zh-CN.md)
