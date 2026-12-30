"""Play a peak relay with real controls, reload half-way, then check the awarded medal."""

import os
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from play_trial import offline_url

out = Path(os.getenv("SHOTS", "var/relay"))
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(viewport={"width": 1440, "height": 900}, locale="zh-CN", has_touch=True)
    page.set_default_timeout(15000)
    expect.set_options(timeout=18000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    loc = page.locator
    ribbon = loc(".relayStrip")

    def shot(name):
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(220)
        page.screenshot(path=out / (name + ".jpg"), quality=89)

    def wait():
        loc(".loadingBar").wait_for(state="detached")

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()
        wait()

    def size(w, h, tag, selector):
        page.set_viewport_size({"width": w, "height": h})
        shot(f"{tag}-{w}")
        bad = loc(selector).evaluate_all("""list => list.filter(b=>{
          const r=b.getBoundingClientRect()
          if(!r.width || !r.height)return false
          return r.left<-.5 || r.right>innerWidth+.5 || r.top<0 || r.bottom>innerHeight+1 ||
          b.scrollWidth>b.clientWidth+2 ||
          !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(b=>[b.className,b.innerText])""")
        assert not bad, (w,h,bad)

    def issue(value):
        page.get_by_label("目标值", exact=True).fill(str(value))
        loc(".controlDeck .send").first.tap()
        page.get_by_placeholder("记录处置意图").fill("校核备用与爬坡后调整出力")
        click("确认下令")

    def until(stop):
        for _ in range(22):
            wait()
            if stop():
                return
            loc(".skip").tap()
            wait()
            page.wait_for_timeout(90)
            print(loc(".simClock strong").inner_text(),ribbon.inner_text().replace("\n"," "),flush=True)
        raise AssertionError("No change")

    try:
        target = sys.argv[1] if len(sys.argv)>1 else "offline"
        page.goto(offline_url(page, 4997) if target=="offline" else target)
        click("演练中心")
        click("席位任务")
        loc('.organization [data-model="harbor"]').click()
        loc('.subjectSwitch [data-kind="共训"]').click()
        loc('[data-course="load"]').click()
        click("标准")
        loc('[data-relay-choice="early"]').click()
        expect(loc(".relayChoice")).to_contain_text("+43–51")
        for w,h in [(1440,900),(390,844),(320,650),(852,393),(1280,720)]:
            size(w,h,"lobby",".relayChoice button,.newShift .primary")
        loc(".taskBrief .briefStages").click()
        expect(loc(".stageGuide .relayInfo")).to_contain_text("02:00")
        click("返回选择")
        click("载入演练")
        expect(ribbon).to_contain_text("+43–51")
        click("单令模式")
        until(lambda: loc(".simClock strong").inner_text()=="19:31:05")
        loc('[data-generator="G2"] .nodeBox').click()
        issue(313)
        until(lambda:ribbon.get_attribute("data-relay-window")=="1")
        expect(ribbon).to_contain_text("1/2")
        page.reload()
        expect(ribbon).to_contain_text("1/2")
        for w,h in [(1440,900),(390,844),(320,650),(852,393),(1280,720)]:
            size(w,h,"relay",".relayStrip,.impactOpen,.missionRibbon,.controlDeck .send")
        loc(".languageSwitch:visible").first.click()
        expect(ribbon).to_contain_text("Peak relay")
        size(390,844,"english",".relayStrip,.impactOpen,.missionRibbon")
        ribbon.tap()
        expect(loc(".relayInfo")).to_be_visible()
        assert not re.search(r"[\u4e00-\u9fff]",loc(".relayInfo").inner_text())
        page.keyboard.press("Escape")
        loc(".languageSwitch:visible").first.tap()
        page.set_viewport_size({"width":1280,"height":720})
        issue(298)
        until(lambda:ribbon.get_attribute("data-relay-window")=="-1")
        until(lambda:loc(".simClock strong").inner_text()=="19:35:00")
        expect(ribbon).to_contain_text("已获接力章")
        ribbon.click()
        expect(loc('[data-relay-earned="true"]').first).to_be_visible()
        shot("earned")
        page.keyboard.press("Escape")
        click("复盘档案")
        expect(loc(".relayMedal").first).to_be_visible()
        page.keyboard.press("Escape")
        click("演练报告")
        loc('[data-retry="reverse"]').tap()
        wait()
        expect(ribbon).to_contain_text("+28–36")
        expect(ribbon).to_contain_text("0/2")
        expect(ribbon).to_contain_text("0/15s")
        expect(loc(".simClock strong")).to_have_text("19:30:00")
        assert not errors,errors
        print("PASS peak relay · both 15s windows · on-screen hold, restore, three stars and archive")
    except Exception:
        shot("failed")
        print(loc("body").inner_text()[-550:],errors)
        raise
    finally:
        browser.close()
