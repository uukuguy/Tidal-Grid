**English** · [简体中文](RELEASES.zh-CN.md) · [Player guide](../README.md) · [Play online](https://grid-dispatch-simulation-cockpit.vercel.app/?lang=en)

# Tidal Grid · Trial release notes

## v0.1.0-beta.2 · A change in the weather

Released 27 December 2026 · [GitHub Release](https://github.com/uukuguy/Tidal-Grid/releases/tag/v0.1.0-beta.2) · [Download offline ZIP](https://github.com/uukuguy/Tidal-Grid/raw/refs/tags/v0.1.0-beta.2/release/Tidal-Grid-v0.1.0-beta.2-offline.zip) · [Single HTML and checksums](../release/README.md)

15:40 in the wind farms of Shuoyuan. A wall of dust rolls across the turbines. As generation falls, which corridor will run out of room first?

[![Generation and corridor readings as the dust front hits in Wall of Sand](images/dust-en.jpg)](https://grid-dispatch-simulation-cockpit.vercel.app/?view=emergency&lang=en)

### Choose a shift

| Training tab | The decision | When to try it |
| --- | --- | --- |
| Desk missions | Watch the grid before the incident. Choose equipment, timing and order of operations. | Start with Regional Relief. |
| [Emergencies](https://grid-dispatch-simulation-cockpit.vercel.app/?view=emergency&lang=en) | Take over at the first alarm. Acknowledge it on time and restore service or relieve overloads. Stay within the risk and order limits through handover. | Go straight to incident response. |
| [Field calls](https://grid-dispatch-simulation-cockpit.vercel.app/?view=judgment&lang=en) · Advanced | Compare readings before and after the change. Keep interchange in its target band **and** keep the monitored line or corridor within its limit. | Practice meeting two constraints after handling a single incident. |
| Fault editor | Schedule changes to specific equipment. | Test your own hypothesis. |

**Incident response** describes the work in Emergencies. Field calls come next. They ask more of your judgment at any difficulty. Start on Guided for a single wave. Standard and Expert add a second disturbance that can reverse the correction you need.

[![Review both limits and the stage objectives before taking over Between Tides in Yungang](images/dawn-preview-en.jpg)](https://grid-dispatch-simulation-cockpit.vercel.app/?view=judgment&lang=en)

### Read the scene

- Nine emergencies and nine field calls have individual [start times](../data/watch-hours.json), lighting and weather. Look for blowing snow at the pass, furnace light in Anlan and dawn at the harbor. Incident markers follow alarms and equipment changes already reported to your desk.
- Select the weather badge for the mission brief or the field readings. Pause, open a dialog or disable **Animate flows and scenery** in **Display and help** to still the scene. The single-line and full network views stay clear of weather effects.
- New Molten Steel shifts start at 03:20. Existing shifts keep their original clocks. The scene clock is separate from the electrical starting point. Weather effects leave disturbances, power flow inputs and scoring unchanged.

### Put a name on your desk

[![The default identity and six dispatchers, each with an editable display name](images/operators-en.jpg)](images/operators-en.jpg)

Open the portrait menu to keep the default identity or choose Lin Cen, Yue Song, Qi Chuan, Chen Wangchao, Lu Qing or Shen Zhilan. Give each one a name of up to 18 characters. Names and portraits stay in this browser, separate from shift backups. Changing them preserves your permissions and scores. Portraits react to reported alarms awaiting acknowledgment.

### Already have the trial open?

[![Open the Trial badge for the version and release notes](images/release-en.jpg)](images/release-en.jpg)

If your tab is running an earlier build, save and refresh once. Starting with this version, the web edition checks its own site on startup, on return to the tab, after reconnection and every 10 minutes while visible. Refocusing another window also checks, with a short delay between repeated checks.

An update lights the trial badge. Open it to read the changes or leave it for later. Once saved, pause or finish the shift and leave replay. Select **Update & reload**. If the game cannot verify the save, the page stays open. Export a backup from Archive before changing browsers, switching devices or replacing the offline file. The single-file edition never checks online.

## Previous build · [69dd6d1](https://github.com/uukuguy/Tidal-Grid/commit/69dd6d13fa988f90299f6050b1743af3bfe34c73)

Introduced nine field calls, a guided first shift, automatic progression, contextual hints, 16 handbook topics and A/B comparisons. Three stars at handover clear a mission. Best results are tracked separately by difficulty. Beta 02 keeps all **111 missions** and adds clearer mode descriptions, live scenery, dispatcher profiles and update notices.

## Earlier build · [2083458](https://github.com/uukuguy/Tidal-Grid/commit/2083458366ed4c5d2a44f5bc27105aad5f7181dd)

Mission previews and in-game briefs share stage goals, win conditions and star criteria. Desk names changed while saved identifiers stayed the same.

[Validation notes in Chinese](VALIDATION.md) · [Deployment and caching in Chinese](VERCEL.md)
