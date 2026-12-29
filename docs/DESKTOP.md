**English** · [简体中文](DESKTOP.zh-CN.md) · [Project home](../README.md) · [Browser trial](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en)

# Tidal Grid · Desktop 0.2 Alpha 1

[![Tidal Grid · Keep the lights on.](../site/media/launch-en.jpg)](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1)

**South Port, 06:24.** Bridge substation trips. Seventy-two groups of customers lose power, including the emergency centre. The crew needs the fault isolated before repairs can start. Two backup circuits can bring everyone back, but one of them will run hot. What do you do first?

[**32-second launch trailer**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4) · [South Port drill · 66 seconds](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-en.mp4) · [What is a minute worth? · 50 seconds of play](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-en.mp4) · [Release](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1) · [Feedback](https://github.com/uukuguy/Tidal-Grid/issues/new?template=desktop.yml)

## Download the desktop game

**0.2 Alpha 1 · Build `3b847b0`**　Single player · Offline · English and Simplified Chinese · Synthetic grid · Local saves. Pick one package for your computer. On a phone, [try the original browser game](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en).

| Computer | Choose for | Direct download |
| --- | --- | --- |
| **macOS · Apple Silicon** | M-series chips | [ZIP · 151.2 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Apple-Silicon.zip) |
| **macOS · Intel** | Intel processors | [ZIP · 155.3 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Intel.zip) |
| **Windows · x64** | 64-bit installer | [EXE · 144.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Windows-x64-Setup.exe) |
| **Linux · amd64** | Debian / Ubuntu | [DEB · 127.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-Linux-amd64.deb) |

[Download SHA-256 checksums](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.1/TidalGridStudio-0.2-Alpha1-3b847b0-SHA256SUMS.txt) · [All release assets](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.1)

> **Before installing**　The Windows and Mac builds are unsigned. Mac builds are also unnotarized. Your system may block installation. Keep system protections enabled. If blocked, try the browser trial and report your system version and package name. The Linux game has been played on desktop. Mac and Windows packages passed architecture and payload checks. Native testing on those systems is still pending.

1. **macOS**　Check **About This Mac** in the Apple menu. Choose Apple Silicon for M-series chips, or Intel for an Intel processor. Extract the ZIP and move Tidal Grid Studio to Applications.
2. **Windows**　Run the x64 installer and open Tidal Grid Studio from the Start menu.
3. **Linux**　Use the Debian or Ubuntu package installer to open the DEB. Check for a CJK font if Chinese text is missing.
4. If the transfer stops or you chose the wrong architecture, return to the table. GitHub’s automatic **Source code** archives contain the public trial repository. Choose a desktop installer above to play this edition.

<details>
<summary>Verify a download</summary>

Open a terminal in the download folder. Run the command that matches your file. Compare all 64 hexadecimal characters with the entry for the same filename in the checksum list. This detects a damaged or incorrect file. A publisher signature is a separate check.

```bash
shasum -a 256 TidalGridStudio-0.2-Alpha1-3b847b0-Apple-Silicon.zip
shasum -a 256 TidalGridStudio-0.2-Alpha1-3b847b0-Intel.zip
sha256sum TidalGridStudio-0.2-Alpha1-3b847b0-Linux-amd64.deb
```

```powershell
Get-FileHash -Algorithm SHA256 -Path .\TidalGridStudio-0.2-Alpha1-3b847b0-Windows-x64-Setup.exe
```

</details>

## Press 2 for your first watch

[![Home offers Endless, a South Port drill, Regional campaigns and Grid campaigns.](../site/media/menu-en.webp)](../site/media/menu-en.webp)

Start the **South Port drill**. The clock is paused at 06:24. Follow the cue to Bridge substation. Hover over a switch in the right panel and find its contact on the map. A closed switch can carry zero current. Check all three contacts before sending in the crew.

| Blackout · 72 groups out | One transfer · 36 out | Two transfers · everyone back |
| --- | --- | --- |
| [![Dark streets after the trip](../site/media/lights-out-en.webp)](../site/media/lights-out-en.webp) | [![One backup circuit in service](../site/media/lights-half-en.webp)](../site/media/lights-half-en.webp) | [![A fully lit neighbourhood](../site/media/lights-back-en.webp)](../site/media/lights-back-en.webp) |

Same instant, same camera. With both connections in service, the tie reaches **111.2%**. Deferring 22 MW brings it down to **88.0%** in this case. Try again. Can you keep the emergency centre and pumps powered with a smaller deferral?

[![The first South Port cue and the switches connected to Bridge](../site/media/south-en.webp)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-en.mp4)

- Use the arrows at the top of the right panel to retrace a visit to a station, a line or its far end. Going back moves the camera. Orders stay in effect.
- Press **H** for help in context and **B** for objectives, points and evidence. Click **Home** at the top left or press **K** then **H** to pause and leave the map. **Resume watch** brings you back.
- Retry a decision independently in review while keeping your original shift. The introductory drill is free. A second opinion in a scored watch shows its cost before you accept.

## Three ways to play

| Home | Your job |
| --- | --- |
| **1 · Endless** | Choose System Dispatch, one of eight regions or one of 32 local areas. Weather, demand and spare capacity vary. Start by getting through the evening peak. |
| **3 · Regional campaigns** | Play 2, 6 or 12 simulated hours. Imports have limits. Use local generation, switch customers to another supply path, coordinate repairs and restore normal service. |
| **4 · Grid campaigns** | Play 6 or 72 simulated hours. Take any of eight regional desks in *Three Days in Hanhai* or choose System Dispatch to decide which regions can afford to help. |

Pause on any difficulty. **Beginner, Advanced and Challenge** give you three, two and one requests for help per scored watch. The first costs five points, the second ten and the third fifteen. Only points above 600 can be spent. Reviewing the reply and tracing a line are free. Press **G** at Home to look around.

[![Three Days in Hanhai from System Dispatch](../site/media/world-en.webp)](../site/media/world-en.webp)

## What is a minute worth?

Yungang, day two, 14:36. A refrigerated ship is requesting 110 MW. In a minute it will ask for 128 MW. Circuit #436 is within limits. Do you trim its allocation from 45% to 40% now, or wait for an alarm?

[![The map shows a 104.4% trial, a 99.2% peak and five points for preventing an overload.](../site/media/ship-en.webp)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-en.mp4)

| Same opening, different timing | What the grid recorded | Handover at 19:00 |
| --- | --- | --- |
| Reduce to 40% at 14:36 | 104.4% in the trial, 99.2% measured peak. **Overload averted +5** | 909 points · two stars |
| Alarm at 14:37, reduce to 40% at 14:40 | Three full minutes above the limit. **Quick recovery +2** | 906 points · two stars |

These runs used the same Yungang Beginner opening, #381. Both rewards require three stable minutes. Quick recovery allows five simulated minutes from the first alarm. Each event counts once. The best results in two different categories can earn up to ten points per watch. Unserved energy and overload duration affect the final score separately. Reading a forecast, creating an overload to undo it or waiting for demand to drop earns no credit.

**Try this in the first drill.** At South Port, 06:24, swap the order of the deferral and the two transfers. Compare at 06:44. Deferring first gives 679 points. Transferring first and immediately relieving the tie gives 676. Waiting until 06:28 to start still earns quick recovery, but 7.30 MWh has gone unserved and the score is 628. These are interim scores. Repairs and restoration still lie ahead.

| [![Endless in Yungang](../site/media/endless-en.webp)](../site/media/endless-en.webp) | [![Regional campaign in South Port](../site/media/regional-en.webp)](../site/media/regional-en.webp) |
| --- | --- |
| Endless · Yungang | Regional campaign · South Port Life Line |

## Save and resume

Before quitting, check that the watch is saved. The game restores the saved watch paused. The [original browser trial](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en) and desktop game keep separate saves. Keep your trial browser profile and site data. The GitHub links on Home and in Settings and saves open the public project.

Before upgrading, close the game and back up the entire `Shifts` folder. Keep the current save and its previous copy. Older versions may not understand newer records.

| System | Default save folder |
| --- | --- |
| macOS | `~/Library/Application Support/Tidal Grid Studio/Shifts` |
| Windows | `%APPDATA%\Tidal Grid Studio\Shifts` |
| Linux | `~/.config/Tidal Grid Studio/Shifts` or `$XDG_CONFIG_HOME/Tidal Grid Studio/Shifts` |

[Send a report](https://github.com/uukuguy/Tidal-Grid/issues/new?template=desktop.yml) with your platform, package, desk, difficulty and simulation time. Omit personal information from public issues. This game runs on a synthetic grid and is unsuitable for real dispatch operations.

<a id="media"></a>
## Launch media

[![Play the 32-second trailer · From one street to the whole grid](../site/media/preview-en.jpg)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4)

The trailer uses this desktop build and an original score. Both instructional clips use on-screen captions and have no audio.

[**32-second launch trailer**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4) · [Landscape poster](../site/media/launch-en.jpg) · [Vertical poster](../site/media/poster-en.jpg) · [South Port drill · 66 s](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-en.mp4) · [Yungang gameplay · 50 s](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-en.mp4) · [中文素材](DESKTOP.zh-CN.md#media)

> **Keep the lights on.** At 06:24, Bridge substation trips. You bring a whole neighbourhood back to life, only to see one circuit hit 111.2%. What happens if you act one minute earlier? Tidal Grid Desktop Alpha 1 is available now. Take your first watch, then play *Three Days in Hanhai* from another desk.

[Download and share](https://github.com/uukuguy/Tidal-Grid/blob/main/docs/DESKTOP.md) · [Play in your browser](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en) · [Back to the project](../README.md)
