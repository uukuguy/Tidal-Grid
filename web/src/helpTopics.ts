// Both languages are searchable offline, independently of the cockpit language.
// Keep operations here limited to controls actually present in the trial.
export const topics = [
  {
    id: 'start',
    title: ['第一班怎么玩', 'Your first shift'],
    tags: '新手 入门 教程 指引 tutorial play Yungang 云港 指示',
    steps: [
      [
        '首班停在瀚海互联经营区。点「观察首警」或运行。直流退出后会暂停，打开告警，确认带教标出的那一条。',
        'Start on the Hanhai Operating Area map. Watch for the alarm or run the clock. Time pauses at the DC trip. Open Alarms and acknowledge the highlighted report.',
      ],
      [
        '进入云港，比较机组的可增量和响应速度。可以让一台增发，或分摊给多台。填入调整后的出力总值，编入方案。',
        'Enter Yungang. Compare headroom and response time. Increase one plant or split the change. Enter each new total output and add it to the plan.',
      ],
      [
        '推演后在复核里看云港合计增发和交流受入。逐条签发，等回执。推进到连续复稳，再守到自动交班。',
        'Study and review the gain in local output and AC imports. Issue orders one at a time and check receipts. Advance through the stability hold and stay until automatic handover.',
      ],
    ],
    tip: [
      '点击带教文字展开线索。首次练习可以随时暂停，拟令和推演都不耗仿真时间。',
      'Tap the coach message for a clue. Pause whenever you need to. Drafting and studying use no simulation time.',
    ],
  },
  {
    id: 'time',
    title: ['暂停与值守', 'Clock and watch'],
    tags: '加速 等待 自动 仿真 单步 30 秒 countdown step skip speed time',
    steps: [
      [
        '班次是一局演练。任务倒计时、确认期限、爬坡、风险和复稳都跟仿真时钟走。暂停后可以查看、拟令、推演和下令。',
        'A shift is one run. Deadlines, ramps, risk and the stability hold follow simulation time. You can inspect, draft, study and issue while paused.',
      ],
      [
        '值守推进到下一次告警、事件、回执等变化，最多 60 秒。没有值守时，用单步或推进 30 秒。临近确认期限时，先处理告警。',
        'Watch advances to the next alarm, event or receipt, up to 60 seconds. Otherwise use Step or advance 30 seconds. Acknowledge urgent alarms first.',
      ],
      [
        '跟班从 1× 开始。高倍速会很快消耗风险额度。要观察执行延迟，先暂停，再小步推进。',
        'Guided starts at 1×. Fast speeds can use up risk time quickly. Pause and step forward to inspect execution delays.',
      ],
    ],
    tip: [
      '「结束演练」立即交班。要拿第三颗星，务必让时钟自然走到终点。',
      'End shift hands over immediately. For the third star, let the clock reach the end.',
    ],
  },
  {
    id: 'stars',
    title: ['通关、失分与复稳', 'Clears and scoring'],
    tags: '赢 输 评价 三星 交班 目标 合规 规则 失败 过关 win lose score hold 进度',
    steps: [
      [
        '打开任务简报看本题三颗星。首星可能要求限时接警、跟上负荷、完成转供准备或投入指定机组。以本班目标为准。',
        'Read the brief for this shift’s three stars. The first may require a timed acknowledgement, a load target, a transfer path or a pair of participating units.',
      ],
      [
        '复稳要求有实际调度效果，目标和供电持续达标。指令待执行、缺测、越限、目标回落或未完成的后续事件都可能打断计时。',
        'A hold requires an effective order and sustained supply and targets. Pending orders, missing data, violations, lost targets or a required later event can interrupt it.',
      ],
      [
        '到时仍保有前两星，未超风险和令数，满足确认期限和教学规则，才能三星通关。首达记录保留，交班仍要核对实时状态。',
        'Keep both stars to the end and respect risk, order, alarm and training rules to clear. Milestones remember the first achievement. Handover checks the live state.',
      ],
    ],
    tip: [
      '安全、合规、恢复和效率是四项独立评价。报告中“—”表示该项未能计分。未通关可点原因回看证据。',
      'Safety, compliance, recovery and efficiency are separate evaluations. A dash means no score was available. Open a missed condition to review the evidence.',
    ],
  },
  {
    id: 'relay',
    title: ['追峰接力与接力章', 'Peak relay and medals'],
    tags: '晚峰爬坡 共训 先冲高 后冲高 连续计时 峰序 加练 peak performance relay window hold',
    steps: [
      [
        '在演练中心选席位任务、一个区域，再选八区共训的晚峰任务。常规保持原题。先冲高和后冲高交换两段的增发要求。',
        'Choose a region in Desk missions, then the shared evening peak. Regular keeps the original shift. Early and late crests swap the higher and lower output bands.',
      ],
      [
        '看实增，读的是本地机组比开班时多发了多少。档位目标要用机组的新总出力填写。提前留出执行和爬坡时间。',
        'Gain measures the increase in actual local generation since the start. Order a new total output for each plant. Allow for the order delay and ramp time.',
      ],
      [
        '开窗后，在范围内连续保持规定秒数。待执行令、缺测和越限会打断计时，窗口内可以再试。完成第一段后可提前调整第二段。',
        'Hold in band for the displayed seconds inside each window. Pending orders, meter gaps and limit violations reset the timer. Try again before the window closes. After one hold, set up the next.',
      ],
    ],
    tip: [
      '两段达成并三星交班可获章。八个区域各两种峰序，每档难度独立收集 16 枚。加练失手不额外扣星。',
      'Deliver both holds and hand over with three stars. Collect 16 medals at each difficulty across eight regions and two crest orders. Missing a hold has no extra star penalty.',
    ],
  },
  {
    id: 'impact',
    title: ['本令回看与令前重试', 'Review your last order'],
    tags: '对照 原局 本令 回退 反事实 重试 复盘 重来 分支 retry comparison fork counterfactual delta',
    steps: [
      [
        '下令后点「本令回看」，手机点「对照」。会暂停计时，按此前状态和已发生的外部扰动重算一次，省去最后一条处置令。',
        'After an order, tap Last order or Delta on small screens. This pauses time and reruns the elapsed interval without that order, keeping earlier inputs and external events.',
      ],
      [
        '最多比较令后 30 秒。推进会走动本局时间，遇到变化会停。先看失供是否减少，再看过载、备用和任务条件。点负载率可定位线路。',
        'Compare up to 30 seconds already played. Advancing moves your real shift and stops for changes. Check unserved load, overloads, reserves and objectives together. Tap peak loading to locate the line.',
      ],
      [
        '点令前重试会保留原局，并从令前另开一局。换个操作，再点对照原局，比较双方都经历过的时刻。可以回到原局续玩。',
        'Retry keeps the original and starts a new branch before the order. Try a different response and use Vs original to compare times reached in both runs. Return to the original whenever needed.',
      ],
    ],
    tip: [
      '本令回看只在允许的练习中开放。考试、延迟或量测不完整时无法复算。查看记录不改变评分。',
      'The last-order comparison is available in eligible practice runs. Exams, delayed or incomplete readings block the comparison. Viewing it has no scoring effect.',
    ],
  },
  {
    id: 'alarms',
    title: ['告警、跳闸与缺测', 'Alarms and trips'],
    tags: '故障 红色 遥测 限发 失供 接警 确认 缺失 告警 空白 telemetry acknowledge missing derate fault',
    steps: [
      [
        '点告警，查看发生时刻、设备、优先级。先确认有时限的故障，再点定位。确认只登记接报，不消耗处置令。',
        'Open Alarms for time, equipment and priority. Acknowledge timed incidents first, then locate the device. Acknowledgement logs receipt and costs no dispatch order.',
      ],
      [
        '跳闸会改变可用路径。限发会压低机组可用上限，解除后上限回升，原目标未必恢复。检查实际出力和备用。',
        'A trip changes available paths. A derate lowers the output cap. Release restores headroom, but the old target may need a new order. Check actual output and reserve.',
      ],
      [
        '缺测时看仍有效的量测、失供和两端状态。推演需等量测恢复。追加跳闸还要在规定时间内确认，并按要求恢复通道。',
        'With telemetry missing, check the valid meters, unserved load and both ends. Studies resume after readings return. Acknowledge extra trips on time and restore the required path.',
      ],
    ],
    tip: [
      '多轮任务中每次接报单独计时。复盘中的事件可以定位该时刻的接线。',
      'Each required acknowledgement has its own timer. Replay an event to inspect connections at that time.',
    ],
  },
  {
    id: 'field',
    title: ['临场研判与风险', 'Field calls and risk'],
    tags: '比较 偏差 实测 计划值 约束 余量 风险限时 令数 断面 延时 方向 正负 deviation budget seeds challenge corridor MW',
    steps: [
      [
        '在简报打开「量测对照」。先看失供和故障前后的变化。偏差 = 实测 − 计划。例，计划 −80 MW，实测 −60 MW，偏差 +20 MW，表示少送出了 20 MW。',
        'Open Field readings in the brief. Check lost load and compare before and after. Error = actual − schedule. A schedule of −80 MW and a reading of −60 MW give +20 MW, a shortfall in exports.',
      ],
      [
        '偏差为正可先试算受端增发，为负试算减发。比较不同地点，核对网损、限制断面的绝对潮流或最高负载率。色带内才达标。',
        'For positive error, study more receiving-area generation. For negative error, study less. Compare locations, losses and the absolute corridor flow or peak loading. Keep both markers inside their bands.',
      ],
      [
        '风险累计按仿真秒数计算，多个同时发生的问题每秒只记一次。执行与执行失败都占用令数。推演显示冻结外部条件下的新增风险。',
        'Risk accrues in simulation seconds. Simultaneous problems count once per second. Executed and failed orders both cost an order. A study shows added exposure with outside inputs held fixed.',
      ],
    ],
    tip: [
      '同一局号可重现扰动。标准和极限通关或结算后可保留首警、换后续，训练重新研判。',
      'Replay a seed for the same incidents. After a Standard or Expert run, keep the opening and change the next event to test a different response.',
    ],
  },
  {
    id: 'balance',
    title: ['负荷、出力与频率', 'Balance and frequency'],
    tags: '网损 残差 供需 交换 潮流收敛 备用 平衡 联络线 发电 频率 50 hz load exchange generation power MW',
    steps: [
      [
        '本地发电 + 外部净受入 ≈ 已供负荷 + 网损。已供负荷 = 需求 − 失供。外部交换正值为受入，负值为外送。',
        'Local generation + net imports ≈ served load + losses. Served load = demand − unserved load. Positive interchange means imports. Negative means exports.',
      ],
      [
        '安澜开班时，发电 574 MW + 净受入 78.4 MW ≈ 需求 648 MW + 网损 4.4 MW。点受入或送出读数，核对失供、网损和残差。',
        'Anlan starts with 574 MW generated + 78.4 imported ≈ 648 MW of demand + 4.4 MW of losses. Tap imports or exports to check unserved load, losses and residual.',
      ],
      [
        '驾驶舱使用准静态交流潮流。外部等值电源平衡各步有功，交换仍有限额。上调备用是还能增加的出力。',
        'The cockpit uses quasi-static AC power flow. An external equivalent balances each step within a grid with interchange limits. Upward reserve measures additional available output.',
      ],
    ],
    tip: [
      '潮流收敛只表示本步计算得到解。系统频率动态不在这里求解，振荡工具另作教学演示。',
      'Convergence means this step has a solution. Frequency dynamics are outside this calculation. The oscillation tool runs a separate teaching model.',
    ],
  },
  {
    id: 'power',
    title: ['机组、直流与爬坡', 'Plants, DC and ramps'],
    tags: '开不动 改不了 数值 不能下令 负荷调整 机组出力 目标值 增发 减发 延迟 没反应 未生效 发电厂 调节 MW DC generator setpoint no effect',
    steps: [
      [
        '点机组或直流，在底部填目标总值。例如实发 120 MW，想增发 20 MW，填 140。用「量测对照」比较可增可降和延时。',
        'Select a plant or DC link and enter its new total setpoint below. To add 20 MW to 120 MW, enter 140. Field readings compares upward and downward room and delays.',
      ],
      [
        '编入方案后仍须复核、签发。受理后先等执行延时，再按爬坡速度逐渐到位。增加 20 MW、速度 5 MW/s，约需 4 秒，另加执行延时。',
        'Review and issue the draft. After the execution delay, output follows the ramp rate. A 20 MW increase at 5 MW/s takes about 4 seconds plus the delay.',
      ],
      [
        '按钮不可用时，检查目标是否改变、范围、调度权限、设备在线状态、是否已有待执行令。AGC 参与机组先看分配。',
        'If the control is disabled, check the changed value, limits, authority, connection and pending orders. Check AGC allocation for participating plants.',
      ],
    ],
    tip: [
      '操作记录能区分受理、执行和拒绝。计划值改变后，继续观察实际出力。',
      'The order log separates acceptance, execution and rejection. After a target changes, track actual output.',
    ],
  },
  {
    id: 'plans',
    title: ['A/B 方案与推演', 'A/B plans and studies'],
    tags: '推演 复核 草案 方案 a/b 比较 对比 预演 失效 一键 重算 双机 拟令 调配 dispatch study preview',
    steps: [
      [
        '方案 A 和 B 各可拟 4 条。拖动或在复核里点箭头换序。拖动电厂到另一座电厂或点「双机调配」，可以拟一减一增两道令。',
        'Draft up to four orders per plan. Drag or use the review arrows to reorder. Drag one plant onto another or open Transfer for two balancing changes.',
      ],
      [
        '对两案分别推演，比较同一时刻的供电、目标、风险和爬坡。窗口最长 30 秒。外部扰动和负荷曲线冻结，待执行令、爬坡与保护仍生效。',
        'Study each plan from the same instant. Compare supply, targets, risk and ramps over up to 30 seconds. External events and demand freeze. Pending orders, ramps and protection continue.',
      ],
      [
        '在复核里选方案，再核对首令。实际下令逐条确认。工况变化后旧推演失效。等回执，再重算余下步骤。',
        'Select a plan in Review and check the first order. Confirm each order individually. A change in grid state invalidates the study. Recalculate the remaining steps after the receipt.',
      ],
    ],
    tip: [
      '等量调配会改变潮流路径。先增或先减、不同延时和爬坡都可能产生短时越限。',
      'Equal and opposite changes reroute power. Sequence, delay and different ramp rates can cause short-lived overloads.',
    ],
  },

  {
    id: 'switch',
    title: ['开关、闭锁与操作票', 'Switches and tickets'],
    tags: '线路 跳闸 票号 理由 闭锁 恢复 复电 失败 拒绝 倒闸 母联 检修 合闸 分闸 双端 unavailable ticket failed blocked breaker',
    steps: [
      [
        '设备退出、挂牌、无远控权限时，先查告警与事件。解除闭锁只恢复操作条件，仍要核实分合位置。',
        'For a trip, tag or remote lock, check Alarms and events. Release restores eligibility. Verify actual switch positions.',
      ],
      [
        '线路首末端分别操作，母联只用一道令。教学恢复顺序为先合首端、再合末端。每次开关操作填写票号和理由。',
        'Operate the two line ends separately. A coupler takes one order. For restoration in the simulator, close the from end before the to end. Enter a ticket and reason for each switching order.',
      ],
      [
        '转供题先核对备用路径，按任务要求保持原线在运直到备用投入。推演恢复供电后的负载率和电压。',
        'For transfers, check the alternate path and keep the original line in service until the alternate is ready if the brief requires it. Study loading and voltage after restoration.',
      ],
    ],
    tip: [
      '这些是合成演练的教学规则。具体任务的接警期限与操作要求见任务简报。',
      'These rules apply to the simulation. Read the brief for each mission’s deadlines and switching conditions.',
    ],
  },
  {
    id: 'agc',
    title: ['AGC 与电压调节', 'AGC and voltage'],
    tags: 'agc 调频 参与组 双机 饱和 无功 Mvar pu 控制 调压 缺额 reactive voltage generation control',
    steps: [
      [
        '给参与机组填正系数，其余设为 0。总目标是参与机组合计出力。达到上下限后，简化 AGC 会把余量分给还有能力的机组。',
        'Give participating units positive weights and set others to zero. The target is their combined output. Simplified AGC reallocates power as units reach limits.',
      ],
      [
        '有调节缺额时先核对可调范围和参与组。退出 AGC 后机组保持已分配目标。手动调节前先核对控制状态。',
        'For a shortfall, check the feasible range and participating units. Leaving AGC retains the assigned targets. Check control mode before changing them manually.',
      ],
      [
        '在支持调压的机组切换「有功 / 电压」。电压目标以 pu 表示，1 pu 为额定基准。无功达到限值时实测可能偏离目标。',
        'Use the MW/voltage toggle on compatible units. Voltage targets use per unit, with 1 pu as the nominal base. Reactive limits can prevent voltage from reaching its target.',
      ],
    ],
    tip: [
      '调压后查看机端与末端电压、无功 Mvar 和越限数。调压不能直接替代有功调度。',
      'Check terminal and remote voltages, Mvar and violations after changing voltage. Active power uses separate controls.',
    ],
  },
  {
    id: 'map',
    title: ['八区地图与全网', 'Map and full grid'],
    tags: '八区 区域 经营区 总调度席 区域调度席 片区调度席 单线图 重点通道 沙盘 全网 母线 线路箭头 图标 图例 探索 过滤 navigation topology locate layers map network',
    steps: [
      [
        '总览看八区交换和跨区通道。点区域或「选择区域」进入现场，仍在执行本班任务。要换成区域任务，使用演练中心或切换任务。',
        'The overview shows interchange across eight regions. Enter a region to inspect the same shift. To take a regional mission, use Training or switch missions.',
      ],
      [
        '重点高亮保留其他通道作参照。沙盘看位置，单线图看连接。全网可以缩放到母线和馈线。按区或电压筛选时，有些跨区、跨电压连接会隐藏。',
        'Focus highlights key ties while retaining the rest. Terrain shows location. The single-line view shows connections. Zoom into buses and feeders on the full grid. Filters can hide cross-region or cross-voltage links.',
      ],
      [
        '绿线正常、琥珀重载、红色越限或故障，虚线表示断开。箭头指示最近一次潮流的方向。暂停时读数停留在该次计算。',
        'Green is normal, amber is heavily loaded, red indicates a limit violation or fault. Dashed lines are open. Arrows follow the last calculated power flow, including while paused.',
      ],
    ],
    tip: [
      '看起来像孤岛时，清除筛选、放大检查联络线，再看两端电压与失供读数。',
      'For an apparent island, clear filters, zoom in on the ties, then check voltages and unserved load.',
    ],
  },
  {
    id: 'waves',
    title: ['振荡读图与辨源', 'Oscillations and source hunt'],
    tags: '振荡 低频 相位 Hz 频率 功率方向 ΔP Δf 频谱 能流 波纹 辨源 波峰 干扰源 传播 故障定位 oscillation frequency source hunt spectrum',
    steps: [
      [
        '演示可看波纹传播。辨源时先记目标频率，在两个相邻同向波峰标 A、B。若相差 2 秒，频率约为 1 ÷ 2 = 0.5 Hz。',
        'The demo shows wavefronts. In a hunt, note the target frequency and mark adjacent crests A and B. Two seconds between them gives about 1 ÷ 2 = 0.5 Hz.',
      ],
      [
        '打开量测工具，点目标频率柱。点线路查看功率正向和同频能流。瞬时 ΔP 会反转，沿相邻线路交叉核对同一频率的方向。',
        'Open the meter and pick the target frequency bar. Select a line for its positive direction and same-frequency energy flow. Instantaneous ΔP can reverse. Cross-check adjacent lines at the same frequency.',
      ],
      [
        '沿区域、片区、馈线逐级排查，选中源母线才算成功。只能锁定一次。提交后可回看波源，结果与调度星级分开。',
        'Drill down through regions, stations and feeders to the source bus. You can lock in one answer. Review the source afterward. Hunt results are separate from dispatch stars.',
      ],
    ],
    tip: [
      '颜色反映瞬时频差的正负和强弱。振幅最大处也可能只是响应最强，先核对方向再判断。',
      'Colors show the sign and strength of the instantaneous deviation. A large response alone cannot identify the source. Check direction before deciding.',
    ],
  },
  {
    id: 'growth',
    title: ['自动成长与带教', 'Progress and coaching'],
    tags: '自动 新手 成长 难度 进阶 标准 跟班 极限 教练 提示 静音 关闭 恢复 级别 主动帮助 level difficulty muted hints progression',
    steps: [
      [
        '首次默认自动跟班。三星通过 3 个不同任务后，新班次用标准。累计通过 6 个，其中至少 3 个在标准或极限取得三星，新班次用极限。',
        'New players start on Auto with Guided. Three distinct clears unlock automatic Standard. Six clears, including three on Standard or higher, move new shifts to Expert.',
      ],
      [
        '同一任务不同局号或分支只算一次。续玩和同题再练保留原规则。演练中心可以直接固定难度，随时能切回自动。',
        'Seeds and branches of one mission count once. Resumes and exact retries keep their rules. Choose a fixed difficulty in Training or return to Auto anytime.',
      ],
      [
        '跟班给分步提示，标准减少提示，极限追加跳闸、缺测和更紧时限。任务复杂度 Lv. 描述题目内容。带教开关只改变提示。',
        'Guided offers step-by-step help. Standard offers fewer prompts. Expert adds a trip, missing data and tighter constraints. Lv. describes mission complexity. The coach switch changes prompts only.',
      ],
    ],
    tip: [
      '使用自动难度和「随进度」时，同题同档连续两次到时未通关，下次会提前提醒、补充排查线索，通关后恢复。静音时可查看简报、量测和手册。',
      'With Auto and Adaptive, two missed handovers on the same mission and tier bring earlier and more detailed clues until you clear it. Briefs, readings and the handbook remain available when muted.',
    ],
  },
  {
    id: 'scenarios',
    title: ['选关与故障编排', 'Missions and events'],
    tags: '任务 简介 席位 进阶 综合处置 共训 专属 选择 挑战 排练 故障编排 自定义 局号 场景种子 脚本 composer custom seed emergency drills campaigns',
    steps: [
      [
        '演练中心可先看简介和阶段目标。专属任务围绕本地网架，共训方便跨区比较，进阶综合处置会有相互影响的目标。',
        'Read the brief and stages before starting. Specialties use the local grid. Shared drills compare regions. Advanced scenarios combine objectives that interact.',
      ],
      [
        '建议先玩应急挑战，练习接警、复电与复稳。进阶的临场研判还要同时守住交换计划和通道约束，第二轮可能需要反向调整。Lv. 表示任务复杂度，跟班、标准、极限决定本局规则。',
        'Try an emergency first to practice alarms and recovery. Advanced field calls also require the interchange schedule and corridor target. A second disturbance can reverse your decision. Lv. rates the mission. Guided, Standard and Expert set the rules for this run.',
      ],
      [
        '故障编排可以替换或叠加事件。时间从开局算起，释放晚于触发。相同种子和偏移设置可以重演。自编练习不计星。',
        'Compose events to replace or join the preset ones. Time starts at shift opening. Release must follow onset. Reuse the seed and jitter settings to replay. Custom runs award no stars.',
      ],
    ],
    tip: [
      '每次新开一班都会留下独立记录。切换前可以回到原班次检查草案。',
      'Each new shift has a separate record. Check your drafts before switching or reopen them later.',
    ],
  },

  {
    id: 'save',
    title: ['存档、备份与复盘', 'Save, backup and replay'],
    tags: '保存 恢复 进度 本地 文件 JSON 换设备 浏览器 Vercel 旧档 迁移 分支 续玩 回放 丢失 restore backup resume local archive history retry',
    steps: [
      [
        '网页试玩与单文件版在当前浏览器保存。下次用同一浏览器和原网址或原文件打开。离线文件与网站的记录分开。',
        'The web and single-file trials save in the current browser. Reopen the same address or file with that browser. Local files and hosted sessions have separate histories.',
      ],
      [
        '在复盘档案导出备份，换设备、移动文件或清理数据前先保存。导入保留本机已有的同一班次。备份含票号和理由，请妥善保管。',
        'Export a backup from the archive before switching devices, moving files or clearing data. Import keeps existing local runs with matching IDs. Protect backups since they include ticket numbers and reasons.',
      ],
      [
        '演练报告可以回放事件和首次达标点。回放中「从此练习」另存分支。单班报告 JSON 只能用于查看，恢复进度请使用备份。',
        'Replay events and first achievements in the report. Branch from a replay to practise separately. A report JSON is for inspection. To restore progress, import a backup.',
      ],
    ],
    tip: [
      '恢复时 A/B 草案保留，推演要按当前版本重算。浏览器禁止存储时，离开前请导出。',
      'Drafts survive restore. Run fresh studies against the current state. Export before leaving if storage is unavailable.',
    ],
  },
  {
    id: 'keys',
    title: ['手机与快捷键', 'Touch and shortcuts'],
    tags: '手机 屏幕 横屏 移动 操作 键盘 快捷键 画质 声音 动效 缩放 搜索 触摸 按键 mobile shortcuts keyboard fullscreen touch zoom',
    steps: [
      [
        '手机点设备后在底部操作，点属性看详细读数。用加减键缩放、拖动空白处平移。点任务名附近的星星或通关条件查看简报。',
        'On a phone, tap a device and use the lower controls. Open Properties for readings. Zoom with + and − and drag empty space to pan. Tap the stars or win conditions for the brief.',
      ],
      [
        '空格运行或暂停，句号单步，/ 搜索。G 切换全网，C 打开调度指令，O 打开振荡。输入框编辑时优先输入。',
        'Space runs or pauses. Period steps and / searches. G toggles the full grid, C opens orders and O opens oscillations. Text inputs take priority.',
      ],
      [
        '? 或 F1 打开帮助。带问号的操作窗口可以叠加读手册。Esc 逐层关闭。显示与帮助里可以调整动态效果和音效。',
        'Press ? or F1 for help. Windows with a help icon can show instructions over your work. Escape closes one layer at a time. Adjust motion and sound in Display & help.',
      ],
    ],
    tip: [
      '屏幕较窄时，窗口中间的内容可以上下滚动。输入目标值前先核对单位。',
      'On small screens, scroll the middle of a window to reach more controls. Check the unit before entering a target.',
    ],
  },
] as const

export type Topic = (typeof topics)[number]['id']
export function findTopics(text: string) {
  const words = text.normalize('NFKC').toLowerCase().trim().split(/\s+/u).filter(Boolean)
  if (!words.length) return topics
  return topics.filter((t) => {
    const content = [...t.title, t.tags, ...t.steps.flat(), ...t.tip]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase()
    return words.every((w) => content.includes(w))
  })
}
