**English** · [简体中文](DESKTOP.zh-CN.md) · [Project home](../README.md) · [Website](https://tidal-grid.vercel.app/) · [Play now](https://tidal-grid.vercel.app/play/?lang=en) · [Original trial](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en)

# Tidal Grid · 0.2 Alpha 2

[![Tidal Grid · Keep the lights on.](../site/media/alpha2-en.jpg)](https://tidal-grid.vercel.app/)

**South Port, 06:24.** Bridge substation trips. Seventy-two groups of customers lose power, including the emergency centre. The crew needs the fault isolated before repairs can start. Two backup circuits can bring everyone back, but one of them will run hot. What do you do first?

[**32-second launch trailer**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4) · [South Port drill · 66 seconds](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-en.mp4) · [What is a minute worth? · 50 seconds of play](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-en.mp4) · [Release](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.2) · [Feedback](https://github.com/uukuguy/Tidal-Grid/issues)

## Take the desk in your browser

[**Play the full 0.2 Alpha 2**](https://tidal-grid.vercel.app/play/?lang=en)　No account or installation needed. Let the map load on your first visit. A computer and mouse work best. Rotate phones to landscape. Press **2** on Home to practise at South Port without changing your active watch.

**Play offline**　[Full HTML · ZIP · 36.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Portable.zip) · [Four drills · ZIP · 37.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-Replay-5462ed3.zip) · [Checksums for both ZIPs](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Web-SHA256SUMS.txt). Extract a ZIP and open its HTML file in a desktop browser. Each drill saves separately and keeps saving in Endless.

- **Full HTML** includes the guided drill, Endless, regional campaigns and grid campaigns. It uses the same dispatch rules as the desktop game.
- **Four drills** lets you retry each incident from its original state. Before changing devices, export each case in **Settings and saves** and import it in the other device’s gallery.
- Each ZIP contains one HTML file. Use a normal browser window with local storage enabled. Keep the same browser profile, filename and path. Some browsers restrict saves for local files. Check save status before closing.

<a id="alpha2"></a>

## Alpha 2 · One more crane

[![The 06:00 production panel in Yungang compares cranes and flags a trip risk on feeder 260](../site/media/cranes-en.jpg)](../site/media/cranes-en.jpg)

**[Try it on the website](https://tidal-grid.vercel.app/#cranes)**. The Egret still needs 130.3 MWh of cargo handling. Start one crane or both? Choose **Grid campaigns → Three Days in Hanhai → Yungang → Beginner**. Press **W** then **R** to compare three settings at 06:00 on day one.

| Setting | Crane demand | Feeder 260 on switching | Estimate with current wind and supply |
| --- | ---: | ---: | --- |
| Idle | 0 MW | 42.7% | The next watch inherits the backlog |
| One crane | 41 MW | 75.5% | Finish at 09:11 |
| Two cranes | 74 MW | 101.9% | Finish at 07:46 with uninterrupted power. Expect a trip in about 20 minutes if held |

Select the risk to locate the line. Previewing leaves the grid unchanged. The buttons above issue orders. Schedule a pause in **5, 15 or 30 minutes** to check actual deliveries and line heat before changing settings. The reminder survives a restart. Other regions face different constraints, from hydrogen production to ice storage and continuous casting.

### Room at peak · Can you meet two deadlines and spare the evening peak?

[![Lanchuan regional campaign. The early export budget and the remaining delivery targets are visible in the production panel.](images/peak-delivery-en.webp)](images/peak-delivery-en.webp)

In a **regional campaign** or a **regional endless watch**, click the peak strip or press **W** then **R**. At Lanchuan, the reservoir is filling. You have a 14.3 MWh early export budget until 07:42. Release too soon and you may have too little left when the grid calls. At Yungang the constraint is energy drawn by cranes during the peak.

- Deliver at least 90% twice in a row. Keep the feeder safe, avoid interruptions and stay within each batch’s budget. Pass the watch to earn the badge. Missing it leaves your points, stars and pass conditions unchanged.
- Check the average delivery needed across the remaining batches. Press **B** to see which batch broke the streak. Visit Home and preview other seats, then resume to return to the selected equipment, zoom and layer.

### Four offline drills, eight extra goals

Open **Goals** to follow the live readings. Hold the watch first, then try both extra goals. Missing an extra goal leaves the watch playable.

| Scene | Check first | On your next run |
| --- | --- | --- |
| Blackout at the port | Remaining energy loss allowance | Keep critical users supplied with zero overload minutes |
| Three stations down | Time left at low supply | Lose at most 5 MWh and prevent thermal trips |
| A loss at 912 points | How much of the shift you can match on return | Meet the matched energy target and match at least 90% of energy moved |
| One more star | Which relief group uses the hot feeder | Deliver at least as much relief and save ten overload minutes |

**Two runs can match 20.17 MWh with very different results.** In the third drill, moving 21.27 MWh matched about 95%. Moving 29.46 MWh left the same match at about 68%. Check the return window before making the first cut.

Click the countdown to pause and compare. Take over at the warning or the incident and compare the score and losses at the same time. Across dawn you see the watch just completed before adopting the new run. Each case autosaves separately, including after you move into Endless. Export your case before restarting the original drill.

<a id="saves"></a>

### Move your progress or share a decision

Select the sliders icon for **Settings and saves**. In the **Preferences & saves** panel, select **Export full profile**. Open **Import save** on the other device, check the desk and clock, then select **Back up first** before confirming. All three full editions support transfers between the website, offline HTML and desktop. Keep the file yourself. There is no automatic cloud sync.

[![Preview the local and incoming shift side by side before deciding to cancel, back up or import](images/handoff-02-en.jpg)](images/handoff-02-en.jpg)

| Purpose | What changes |
| --- | --- |
| Move both watches, records and settings | **Export full profile** includes all three. Import replaces the destination profile. Scores do not stack |
| Share a situation | **Export this watch** excludes the other slot, settings and personal results. On import your active watch moves into the other slot, replacing that slot’s contents. Local records and settings stay |
| Recover a mistaken import | **Undo import** restores the previous profile even after reopening. Only one recovery copy is kept |
| Move a drill or an original trial shift | Export individual cases and import them in the drill gallery. Use **Archive** for the original trial. Both use formats separate from the full game |

Upgrading an Alpha 1 offline file? Back up the original HTML and browser data. Use the same browser profile, and give the new HTML the old file’s exact path and name. Check the watch, then export a full profile. Resolve any browser storage warnings before you close the page.

## Download the desktop game

**0.2 Alpha 2 · Build `5462ed3`**　Single player · Offline · English and Simplified Chinese · Synthetic grid · Local saves. Pick one installer for your computer.

| Computer | Choose for | Direct download |
| --- | --- | --- |
| **macOS · Apple Silicon** | M-series chips | [ZIP · 151.2 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Apple-Silicon.zip) |
| **macOS · Intel** | Intel processors | [ZIP · 155.3 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Intel.zip) |
| **Windows · x64** | 64-bit installer | [EXE · 144.0 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Windows-x64-Setup.exe) |
| **Linux · amd64** | Debian / Ubuntu | [DEB · 127.8 MiB](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Linux-amd64.deb) |

[Download SHA-256 checksums](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-SHA256SUMS.txt) · [All release assets](https://github.com/uukuguy/Tidal-Grid/releases/tag/studio-v0.2.0-alpha.2)

> **Before installing**　The Windows and Mac builds are unsigned. Mac builds are also unnotarized. Your system may block installation. Keep system protections enabled. If blocked, try the browser trial and report your system version and package name. The Linux game has been played on desktop. Mac and Windows packages passed architecture and payload checks. Native testing on those systems is still pending.

1. **macOS**　Check **About This Mac** in the Apple menu. Choose Apple Silicon for M-series chips, or Intel for an Intel processor. Extract the ZIP and move Tidal Grid Studio to Applications.
2. **Windows**　Run the x64 installer and open Tidal Grid Studio from the Start menu.
3. **Linux**　Use the Debian or Ubuntu package installer to open the DEB. Check for a CJK font if Chinese text is missing.
4. If the transfer stops or you chose the wrong architecture, return to the table. GitHub’s automatic **Source code** archives contain the public trial repository. Choose a desktop installer above to play this edition.

<details>
<summary>Verify a download</summary>

Open a terminal in the download folder. Run the command that matches your file. Compare all 64 hexadecimal characters with the entry for the same filename in the checksum list. This detects a damaged or incorrect file. A publisher signature is a separate check.

```bash
shasum -a 256 TidalGridStudio-0.2-Alpha2-5462ed3-Apple-Silicon.zip
shasum -a 256 TidalGridStudio-0.2-Alpha2-5462ed3-Intel.zip
sha256sum TidalGridStudio-0.2-Alpha2-5462ed3-Linux-amd64.deb
```

```powershell
Get-FileHash -Algorithm SHA256 -Path .\TidalGridStudio-0.2-Alpha2-5462ed3-Windows-x64-Setup.exe
```

</details>

## Press 2 for your first watch

[![Home offers Endless, a South Port drill, Regional campaigns and Grid campaigns.](../site/media/menu-en.webp)](../site/media/menu-en.webp)

Start the **South Port drill**. The clock is paused at 06:24. Follow the cue to Bridge substation. Hover over a switch in the right panel and find its contact on the map. A closed switch can carry zero current. Check all three contacts before sending in the crew.

| Blackout · 72 groups out | One transfer · 36 out | Power restored · tie at 111.2% |
| --- | --- | --- |
| [![Dark streets after the trip](../site/media/lights-out-en.webp)](../site/media/lights-out-en.webp) | [![One backup circuit in service](../site/media/scene-link-en.jpg)](../site/media/scene-link-en.jpg) | [![One-line diagram with the overloaded 110 kV tie](../site/media/scene-scheme-en.jpg)](../site/media/scene-scheme-en.jpg) |

Find the dark neighbourhood, trace the emergency centre’s backup supply, then check the one-line diagram. With both connections in service the tie reaches **111.2%**. Deferring 22 MW brings it down to **88.0%** in this case. Can you keep the emergency centre and pumps powered with a smaller deferral?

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

Check **Settings and saves** before leaving. The full game reopens your saved watch paused. The website, desktop app, offline files and [original trial](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en) save separately. Keep your original browser profile and site data. Both website languages share one save. To switch devices, [transfer a save](#saves).

Before upgrading, close the game and back up the entire `Shifts` folder. Keep the current save and its previous copy. Older versions may not understand newer records.

| System | Default save folder |
| --- | --- |
| macOS | `~/Library/Application Support/Tidal Grid Studio/Shifts` |
| Windows | `%APPDATA%\Tidal Grid Studio\Shifts` |
| Linux | `~/.config/Tidal Grid Studio/Shifts` or `$XDG_CONFIG_HOME/Tidal Grid Studio/Shifts` |

Browse [public issues](https://github.com/uukuguy/Tidal-Grid/issues) without an account. To report a problem, sign in to GitHub and choose **New issue → Tidal Grid 0.2 Alpha 2**. Include the build, OS, browser or package, desk, difficulty and simulation time. Keep saves, personal data and real operational data private. This game uses a synthetic grid and is unsuitable for real dispatch operations.

<a id="media"></a>
## Launch media

[![Play the 32-second trailer · From one street to the whole grid](../site/media/preview-en.jpg)](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4)

The trailer uses this desktop build and an original score. Both instructional clips use on-screen captions and have no audio.

[Alpha 2 landscape artwork](../site/media/alpha2-en.jpg) · [Production panel capture](../site/media/cranes-en.jpg)

**Alpha 1 launch archive**　[**32-second launch trailer**](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/trailer-en.mp4) · [Landscape poster](../site/media/launch-en.jpg) · [Vertical poster](../site/media/poster-en.jpg) · [South Port drill · 66 s](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/guide-en.mp4) · [Yungang gameplay · 50 s](https://github.com/uukuguy/Tidal-Grid/raw/refs/heads/main/site/media/dispatch-en.mp4) · [中文素材](DESKTOP.zh-CN.md#media)

> **Keep the lights on.** At 06:24, Bridge substation trips. You bring a whole neighbourhood back to life, only to see one circuit hit 111.2%. What happens if you act one minute earlier? Play Tidal Grid 0.2 Alpha 2 online or offline. Take your first watch, then play *Three Days in Hanhai* from another desk.

[Download and share](https://tidal-grid.vercel.app/#download) · [Play now](https://tidal-grid.vercel.app/play/?lang=en) · [Resume the original trial](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en) · [Back to the project](../README.md)
