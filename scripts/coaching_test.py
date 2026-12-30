"""Play shifts with a blank profile. Set TOUCH_FIRST=390x844 to use touch for the first handover."""

import os
import sys
from pathlib import Path

from play_trial import offline_url
from playwright.sync_api import expect, sync_playwright

out = Path(os.getenv("SHOTS", "var/coaching"))
out.mkdir(parents=True, exist_ok=True)
target = sys.argv[1] if len(sys.argv) > 1 else "offline"

with sync_playwright() as pw:
    browser = (
        pw.firefox.launch()
        if os.getenv("BROWSER") == "firefox"
        else pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    )
    context = browser.new_context(
        viewport={"width": 1440, "height": 900}, locale="zh-CN", has_touch=True, reduced_motion="reduce"
    )
    page = context.new_page()
    page.set_default_timeout(32000)
    expect.set_options(timeout=32000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    clock = page.locator(".simClock strong")
    coach = page.locator(".coachDock")
    action = page.locator(".coachAct")
    dialog = page.locator("dialog[open]").last

    def idle():
        page.locator(".loadingBar").wait_for(state="detached")

    touch = False

    def activate(control):
        if touch:
            control.tap()
        else:
            control.click()

    def click(name):
        activate(page.get_by_role("button", name=name, exact=True).first)
        idle()

    def cue(name):
        expect(coach).to_have_attribute("data-cue", name)

    def act():
        activate(action)
        idle()

    def size(w=1440, h=900):
        page.set_viewport_size({"width": w, "height": h})

    def shot(name):
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(300)
        page.screenshot(path=out / (name + ".png"))

    def handed_over(state="cleared"):
        for _ in range(18):
            idle()
            if coach.count() and coach.get_attribute("data-cue") == "end":
                break
            if touch:
                act()
            else:
                click("值守")
        cue("end")
        act()
        expect(page.locator(".resultBanner")).to_have_attribute("data-state", state)

    def report_next(expected, tier="guided"):
        button = page.locator(".nextOffer button")
        expect(button).to_have_attribute("data-next", expected)
        expect(button).to_have_attribute("data-difficulty", tier)
        return button

    def alarm():
        page.locator("[data-cue^=alarm-]").wait_for()
        act()
        target = dialog.locator("[data-coach-target]")
        name = target.locator("b").inner_text()
        activate(target.locator(".secondary"))
        idle()
        expect(dialog).to_have_count(0)
        return name

    def study():
        page.locator(".planFoot .study").click()
        idle()
        expect(page.locator(".showImpact")).to_be_visible()

    def issue(ticket="", check_manual=False):
        click("核对首令")
        if ticket:
            page.locator("input[placeholder='如 YG-001']").fill(ticket)
        reason = page.locator("input[placeholder='记录处置意图']")
        reason.fill("核对供电和交换")
        if check_manual:
            if touch:
                dialog.locator(".inlineHelp").tap()
            else:
                page.keyboard.press("F1")
            sheet = page.locator(".handbookOverlay")
            expect(sheet).to_be_visible()
            expect(sheet.locator(".helpArticle")).to_have_attribute("data-reading", "power")
            if touch:
                sheet.get_by_role("button", name="关闭", exact=True).tap()
            else:
                page.keyboard.press("Escape")
            expect(sheet).to_have_count(0)
            expect(reason).to_have_value("核对供电和交换")
        click("确认下令")
        expect(dialog).to_have_count(0)

    def dispatch(mw):
        page.locator('.powerControl input[type="number"]').fill(str(mw))
        activate(page.locator(".powerControl .send"))
        expect(page.locator(".planCard").first).to_be_visible()

    def select_unit(unit, mw):
        click("任务简报")
        page.locator(".fieldLink").click()
        page.locator("[data-asset=" + unit + "]").click()
        dispatch(mw)

    def prescribe(model, seed, tier):
        click("演练中心")
        click("临场研判")
        page.locator('[data-judgment="dispatch-' + model + '"]').click()
        expect(dialog.locator(".autoTier:visible")).to_have_attribute("aria-pressed", "true")
        expect(dialog.locator("[data-tier=" + tier + "]:visible")).to_have_attribute(
            "data-suggested", "true"
        )
        entry = dialog.locator(".crisisSeed:visible input")
        entry.fill(str(seed))
        click("接管现场")
        expect(clock).to_have_text({"metro": "23:32:30", "flex": "19:30:30"}[model])
        return alarm()

    def language():
        page.locator("dialog[open] .languageSwitch").last.click()

    def english():
        issues = page.evaluate("""() => [...document.querySelectorAll('body *')].flatMap(e=>{
          if(e.closest('button.languageSwitch,[translate=no]')||!e.getClientRects().length||
             getComputedStyle(e).visibility==='hidden'||e.tagName==='SCRIPT'||e.tagName==='STYLE')return []
          return [...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent)
          .concat(['aria-label','title','alt','placeholder'].map(k=>e.getAttribute(k)))
          .filter(s=>s&&/[一-鿿]/.test(s))
        })""")
        assert not issues, issues[:12]

    try:
        page.goto(offline_url(page, 4864) if target == "offline" else target, wait_until="commit")
        cue("start")
        expect(clock).to_have_text("19:30:00")
        expect(page.locator(".province")).to_have_count(8)
        expect(page.locator(".missionMain .tierTag")).to_have_text("跟班")
        # An idle player receives a second cue, with no modal, focus theft or clock change.
        page.locator(".coachSpeech[data-clue=true]").wait_for(timeout=26000)
        expect(page.locator(".coachClue")).to_have_count(0)
        expect(page.locator(".coachSpeech")).to_contain_text("首警会自动暂停")
        page.locator(".mapModes button").first.click(trial=True)
        expect(dialog).to_have_count(0)
        expect(clock).to_have_text("19:30:00")
        shot("first-clue")
        page.locator(".coachSpeech").click()
        expect(page.locator(".coachClue")).to_be_visible()
        page.locator(".coachClue button").click()
        expect(page.locator(".coachClue")).to_have_count(0)
        page.locator(".coachBadge").click()
        expect(page.locator("[data-help=preferences]")).to_have_attribute("aria-pressed", "true")
        page.keyboard.press("Escape")
        page.locator(".coachMute").click()
        expect(coach).to_have_count(0)
        page.reload(wait_until="commit")
        expect(page.locator(".missionRibbon")).to_be_visible()
        expect(coach).to_have_count(0)
        page.keyboard.press("F1")
        expect(page.locator("[data-hints=off]")).to_have_attribute("aria-pressed", "true")
        page.locator("[data-hints=adaptive]").click()
        page.locator("[data-help=manual]").click()
        expect(page.locator("[data-topic]")).to_have_count(18)
        query = page.locator(".helpSearch input")
        query.fill("ramp")
        expect(page.locator("[data-topic=power]")).to_have_count(1)
        query.fill("频率")
        page.locator("[data-topic=waves]").click()
        size(390, 844)
        language()
        expect(page.locator(".helpArticle")).to_contain_text("0.5 Hz")
        english()
        language()
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        cue("start")
        print("Idle prompt, persistence, bilingual help and restoring coaching OK", flush=True)
        viewport = os.getenv("TOUCH_FIRST")
        touch = bool(viewport)
        if viewport:
            size(*map(int, viewport.split("x")))
        else:
            size()
        act()
        assert "岚港" in alarm()
        cue("port")
        act()
        cue("select")
        act()
        cue("unit-G2")
        if not touch:
            # Read a real shortfall before issuing anything. No clock cost,
            # rounded negative zero or stale A-lane warning after switching.
            dispatch(1172)
            act()
            cue("review")
            expect(coach).to_contain_text("云港增发 100.0 MW，还差 80.0 MW")
            expect(page.locator(".showImpact")).not_to_contain_text("-0.0")
            expect(clock).to_have_text("19:30:30")
            page.locator(".languageSwitch:visible").first.click()
            expect(coach).to_contain_text("80.0 MW short")
            expect(coach).to_contain_text("Yungang gain")
            page.locator(".languageSwitch:visible").first.click()
            click("方案 B")
            cue("select")
            act()
            cue("unit-G2")
        dispatch(1292)
        cue("draft")
        act()
        cue("review")
        expect(coach).to_contain_text("推演末读数达标，仍在爬坡")
        expect(coach).not_to_contain_text("80.0 MW")
        act()
        chosen = dialog.locator("section.current .studyTargets")
        expect(chosen.locator(".studyCriterion[data-met=true]")).to_have_count(2)
        expect(chosen).to_contain_text("216.0")
        if not touch:
            other = dialog.locator("section:not(.current) > .studyTargets")
            expect(other).to_contain_text("100.0")
            expect(other.locator(".studyCriterion[data-met=false]")).to_have_count(2)
        issue(check_manual=True)
        cue("ramp-G2")
        handed_over()
        report_next("dispatch-flex")
        expect(page.locator(".nextOffer")).to_contain_text("1 个")
        if touch:
            shot("touch-handover")
            print("First watch, inline help and touch controls OK", viewport, flush=True)
            touch = False
            size()
        click("关闭")
        print("System desk → Yungang → issued a studied order → cleared first watch", flush=True)
        # Same measurements, two drafts. Neither study should use the shift clock or risk.
        opening = prescribe("flex", 0, "guided")
        cue("measure")
        act()
        expect(dialog.locator(".shock")).to_have_count(1)
        expect(dialog.locator(".callGauges")).to_contain_text("+91.5")
        before = dialog.locator(".shock tbody").inner_text()
        shot("readings-zh")
        language()
        english()
        shot("readings-en")
        language()
        page.locator("[data-asset=G3]").click()
        cue("unit-G3")
        dispatch(143)
        study()
        expect(coach).to_have_class("coachDock caution")
        click("方案 B")
        select_unit("G4", 230)
        study()
        click("复核")
        expect(dialog.locator(".studyTargets")).to_have_count(2)
        expect(dialog.locator(".studyTargets").first).to_contain_text("+30 s")
        expect(dialog.locator(".studyTargets").last.locator(".callGauges [data-met=true]")).to_have_count(2)
        expect(clock).to_have_text("19:30:30")
        expect(page.locator(".riskClock")).to_contain_text("0/110")
        shot("compare-zh")
        language()
        english()
        shot("compare-en")
        language()
        issue()
        handed_over()
        report_next("dispatch-metro")
        expect(page.locator(".nextOffer")).to_contain_text("2 个")
        expect(page.locator("[data-retry=turn]")).to_have_count(0)
        expect(page.locator(".fieldReadings .shock")).to_have_count(1)
        page.locator("[data-retry=open]").click()
        assert alarm() != opening
        expect(page.locator(".coachSpeech")).to_contain_text("减少")
        print("Two alternative plans, target lamps, no clock cost and a new signed error OK", flush=True)
        # Restore both paths, then balance. The same one-order strategy cannot finish this call.
        prescribe("metro", 0, "guided")
        cue("loss")
        for n, link in enumerate(["L713", "L714"]):
            click("任务简报")
            page.locator(".fieldLink").click()
            paths = dialog.locator(".paths")
            if paths.get_attribute("open") is None:
                paths.locator("summary").click()
            paths.locator("[data-path=" + link + "]").click()
            page.locator(".controlDeck .breaker").last.locator("button").click()
            click("复核")
            issue("C-" + str(n))
        select_unit("G3", 97)
        study()
        click("复核")
        issue()
        handed_over()
        report_next("dispatch-harbor", "standard")
        shot("promotion")
        click("关闭")
        page.reload(wait_until="commit")
        cue("end")
        print("Restoration and a third distinct clear → Standard. Reload retained progress", flush=True)
        assert prescribe("flex", 0, "standard") == opening
        cue("meters")
        act()
        assert dialog.locator(".shock tbody").inner_text() == before
        page.locator("[data-asset=G4]").click()
        dispatch(230)
        study()
        click("复核")
        issue()
        for _ in range(14):
            if page.locator("[data-cue^=alarm-]").count():
                break
            click("值守")
        follow = alarm()
        cue("meters")
        act()
        expect(dialog.locator(".shock")).to_have_count(2)
        expect(dialog.locator(".callGauges")).to_contain_text("Δ -")
        page.locator("[data-asset=G4]").click()
        dispatch(123)
        click("复核")
        issue()
        handed_over()
        expect(dialog.locator(".shock")).to_have_count(2)
        expect(dialog.locator(".varyShift")).to_contain_text("局号 0")
        page.locator("[data-retry=turn]").click()
        assert alarm() == opening
        act()
        assert dialog.locator(".shock tbody").inner_text() == before
        page.locator("[data-asset=G4]").click()
        dispatch(230)
        click("复核")
        issue()
        for _ in range(14):
            if page.locator("[data-cue^=alarm-]").count():
                break
            click("值守")
        assert alarm() != follow
        cue("meters")
        act()
        expect(dialog.locator(".callGauges")).to_contain_text("Δ +")
        expect(dialog.locator(".shock")).to_have_count(2)
        language()
        english()
        assert not errors, errors[:3]
        print("Same first readings, different second event and opposite correction. No errors.", flush=True)
        language()
        page.keyboard.press("Escape")
        # Two genuine missed handovers at the same level. No edited scores
        # or storage writes, and no need for a player to find a slider.
        handed_over("incomplete")
        expect(dialog.locator("[data-recovery]")).to_have_count(0)
        click("关闭")
        assert prescribe("flex", 0, "standard") == opening
        handed_over("incomplete")
        expect(dialog.locator("[data-recovery]")).to_be_visible()
        language()
        english()
        language()
        click("带教再练")
        expect(coach).to_have_attribute("data-extra", "true")
        expect(page.locator(".missionMain .tierTag")).to_have_text("标准")
        if coach.get_attribute("data-cue") == "start":
            act()
        assert alarm() == opening
        cue("measure")
        expect(page.locator(".coachSpeech")).to_contain_text("增加")
        shot("assisted-retry")
        select_unit("G4", 230)
        click("复核")
        issue()
        for _ in range(14):
            if page.locator("[data-cue^=alarm-]").count():
                break
            click("值守")
        assert alarm() == follow
        cue("measure")
        expect(page.locator(".coachSpeech")).to_contain_text("减少")
        select_unit("G4", 123)
        click("复核")
        issue()
        handed_over()
        expect(coach).not_to_have_attribute("data-extra", "true")
        click("关闭")
        assert prescribe("flex", 0, "standard") == opening
        cue("meters")
        expect(coach).not_to_have_attribute("data-extra", "true")
        assert not errors, errors[:3]
        print("Two misses → extra live cues at unchanged tier → clear → normal cues restored", flush=True)
    except Exception:
        print("Last cue", coach.all_inner_texts(), "clock", clock.all_inner_texts(), flush=True)
        shot("failure")
        raise
    finally:
        context.close()
        browser.close()
