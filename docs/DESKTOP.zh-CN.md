[English](DESKTOP.md) · **简体中文** · [项目首页](../README.zh-CN.md) · [在线试玩](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)

# 潮境 · 桌面先行版 0.2 Alpha 1

[![潮境 · 万家灯火，在你手中。](../site/media/launch-zh.jpg)](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1)

**06:24，南港新桥站跳闸。** 72 组用户失去供电，急救中心就在其中。抢修队要等故障隔离才能进场。你能把灯先点亮，但另一条线路已经很热了。下一道指令，你会发给谁？

[**32 秒实机预告**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4) · [看 66 秒南港带练](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-zh.mp4) · [早一分钟，值多少分？实机对照 51 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-zh.mp4) · [发布页](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1) · [问题反馈](https://github.com/uukuguy/Tidal-Grid/issues/new?template=desktop.yml)

## 桌面下载

**0.2 Alpha 1 · 构建 `3b847b0`**　单人离线 · 简体中文和英文 · 合成电网 · 本机存档。按电脑配置选一个包。手机可以[直接玩网页版](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)。

| 电脑 | 选择 | 直接下载 |
| --- | --- | --- |
| **macOS · Apple Silicon** | M 系列芯片 | [ZIP · 151.2 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Apple-Silicon.zip) |
| **macOS · Intel** | Intel 处理器 | [ZIP · 155.3 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Intel.zip) |
| **Windows · x64** | 64 位安装程序 | [EXE · 144.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Windows-x64-Setup.exe) |
| **Linux · amd64** | Debian / Ubuntu | [DEB · 127.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Linux-amd64.deb) |

[下载 SHA-256 校验清单](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-SHA256SUMS.txt) · [打开所有附件](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1)

> **先行版提示**　macOS 与 Windows 包尚未做发行签名，Mac 包也未公证，系统可能拦截。请保留系统安全设置。遇到拦截可先玩网页版，反馈时注明系统版本和包名。Linux 包已在桌面环境实测。Mac 与 Windows 已查验包结构、架构和应用内容，仍待真机验证。

1. **macOS**　在苹果菜单的「关于本机」查看芯片。M 系列下载 Apple Silicon，Intel 处理器下载 Intel。解压后将 Tidal Grid Studio 拖入「应用程序」。
2. **Windows**　使用 x64 安装程序。安装后从开始菜单打开 Tidal Grid Studio。
3. **Linux**　使用 Debian 或 Ubuntu 的软件安装器打开 DEB。中文显示不全时，检查系统是否装有中文字体。
4. 下载中断或点错架构时，回到上表重新选择。GitHub 自动列出的 **Source code** 是公开试玩仓库的快照。桌面游戏通过上表的四个包分发。

<details>
<summary>核对文件完整性</summary>

在下载目录打开终端。挑选与你的文件对应的一行，核对输出与清单中同名文件的 64 位十六进制值。校验值能帮助发现误下和损坏，发行签名仍需另行核验。

```bash
shasum -a 256 TidalGridStudio-0.2-Alpha1-3b847b0-Apple-Silicon.zip
shasum -a 256 TidalGridStudio-0.2-Alpha1-3b847b0-Intel.zip
sha256sum TidalGridStudio-0.2-Alpha1-3b847b0-Linux-amd64.deb
```

```powershell
Get-FileHash -Algorithm SHA256 -Path .\TidalGridStudio-0.2-Alpha1-3b847b0-Windows-x64-Setup.exe
```

</details>

## 第一次接班，先按 2

[![首页有无尽调度、南港复盘练习、区域战役和全网战役四个入口](../site/media/menu-zh.webp)](../site/media/menu-zh.webp)

进入 **南港复盘练习**，时钟停在 06:24。跟着沙盘光带找到新桥站，悬停右栏开关，看图上哪一个触点被圈出。线路显示零潮流时，开关仍可能处在合位。检查完所有相连开关，再让抢修队进场。

| 新桥失电 · 72 组 | 一次转供 · 剩 36 组 | 两次转供 · 0 组 |
| --- | --- | --- |
| [![故障时的街区](../site/media/lights-out-zh.webp)](../site/media/lights-out-zh.webp) | [![一路备用供电](../site/media/lights-half-zh.webp)](../site/media/lights-half-zh.webp) | [![街区的灯全部亮起](../site/media/lights-back-zh.webp)](../site/media/lights-back-zh.webp) |

三张图取自同一时刻、同一镜头。两侧全接，灯都亮了，联络线却达到 **111.2%**。在这个工况下，让出 22 MW 可以把它降到 **88.0%**。再试一次，先保急救中心和泵站，看看能不能少让一点电。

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

退出前确认本班已经保存。重开后从保存的班次暂停恢复。桌面版与[原网页试玩版](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh)分别保存，互不覆盖。试玩版请保留原浏览器与站点数据。首页右上角和「设置与存档」中的 GitHub 按钮都能回到公开仓库。

升级桌面版前完全退出游戏，备份整个 `Shifts` 文件夹，保留当前档和上一份备份。新版记录可能无法用旧程序读取。

| 系统 | 默认存档目录 |
| --- | --- |
| macOS | `~/Library/Application Support/Tidal Grid Studio/Shifts` |
| Windows | `%APPDATA%\Tidal Grid Studio\Shifts` |
| Linux | `~/.config/Tidal Grid Studio/Shifts` 或 `$XDG_CONFIG_HOME/Tidal Grid Studio/Shifts` |

[提交问题或手感反馈](https://github.com/uukuguy/Tidal-Grid/issues/new?template=desktop.yml)时，请附系统、包名、席位、难度与模拟时刻。公开反馈请隐去个人信息。游戏使用合成电网，不能用于真实调度。

<a id="media"></a>
## 发布素材

[![从一条街，到一整张网 · 潮境 32 秒桌面预告](../site/media/preview-zh.jpg)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4)

预告片取自本次桌面包，含原创配乐。下面两段教学实录带画面说明，静音观看即可。

[**32 秒实机预告**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-zh.mp4) · [横版海报](../site/media/launch-zh.jpg) · [手机竖版海报](../site/media/poster-zh.jpg) · [南港带练 66 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-zh.mp4) · [云港实机 51 秒](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-zh.mp4) · [English media](DESKTOP.md#media)

> **万家灯火，在你手中。** 06:24，南港新桥站跳闸。你让一整条街重新亮起，却看见另一条线路冲到 111.2%。下一道指令，提前一分钟，结局会不同吗？《潮境》桌面先行版 0.2 Alpha 1 开放下载。从第一班到《瀚海的三天》，换个席位再试一次。

[下载与分享](https://github.com/uukuguy/Tidal-Grid/blob/main/docs/DESKTOP.zh-CN.md) · [继续在线试玩](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=zh) · [返回项目](../README.zh-CN.md)
