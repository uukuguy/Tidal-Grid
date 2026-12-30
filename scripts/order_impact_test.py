"""Two real responses to the same trip, through the deck and a saved fork."""

import os
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from play_trial import offline_url, open_harbor

out = Path(os.getenv("SHOTS", "var/order-impact"))
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(
        viewport={"width": 1440, "height": 900}, locale="zh-CN", has_touch=True, reduced_motion="reduce"
    )
    page.set_default_timeout(15000)
    expect.set_options(timeout=16000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    loc = page.locator

    def shot(name):
        page.evaluate("document.fonts.ready")
        page.screenshot(path=out / (name + ".jpg"), quality=89)

    def wait():
        loc(".loadingBar").wait_for(state="detached")

    def tap(button):
        button.tap()
        wait()

    def named(name):
        page.get_by_role("button", name=name, exact=True).first.click()
        wait()

    def issue(value):
        page.get_by_label("目标值", exact=True).fill(str(value))
        loc(".controlDeck .send").first.click()
        page.get_by_placeholder("记录处置意图").fill("核对转供与过载")
        named("确认下令")
        expect(loc(".impactOpen")).to_be_visible()

    def follow():
        tap(loc(".impactOpen"))
        loc("[data-compare-mode]").wait_for()
        for _ in range(10):
            if not loc("[data-order-step]").count():
                break
            tap(loc("[data-order-step]"))
            loc("[data-compare-mode]").wait_for()
        expect(loc("[data-compare-mode]")).to_have_attribute("data-compare-at", "75")
        expect(loc(".simClock strong")).to_have_text("19:31:15")

    def fit(w, h, tag):
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        clipped = page.evaluate("""() => {
          const missed = []
          for (const el of document.querySelectorAll('.impactRail button,.afterTable,.missionRibbon>span')) {
            const r=el.getBoundingClientRect()
            if (!r.width || !r.height) continue
            if(el.scrollWidth>el.clientWidth+2 || r.left<-.5 || r.right>innerWidth+1) missed.push([el.className,el.innerText])
            if (el.matches('.afterActions button,.afterHead button')) {
              if(r.bottom>innerHeight || r.top<0 || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
                missed.push(['occluded',el.className])
            }
          }
          return missed
        }""")
        shot(f"{tag}-{w}")
        assert not clipped, (w, h, clipped)

    try:
        target = sys.argv[1] if len(sys.argv) > 1 else "offline"
        page.goto(offline_url(page, 4979) if target == "offline" else target)
        open_harbor(page)
        loc(".skip").click()
        for _ in range(3):
            named("单步 +5s")
        named("单令模式")
        loc('[data-generator="G2"] .nodeBox').click()
        issue(310)
        follow()
        expect(loc(".afterSignal")).to_have_attribute("data-effect", "down")
        expect(loc(".afterTable")).to_contain_text("119.2%")
        expect(loc(".afterTable")).to_contain_text("116.4%")
        for width, height in [(1440, 900), (1024, 720), (390, 844), (320, 650), (852, 393), (390, 844)]:
            fit(width, height, "before")
        tap(loc("[data-order-retry]"))
        expect(loc(".simClock strong")).to_have_text("19:30:45")
        expect(page.get_by_label("目标值", exact=True)).to_have_value("268")
        expect(loc(".impactOpen")).to_have_attribute("aria-label", "原局对照")
        tap(loc(".impactOpen"))
        expect(loc('[data-compare-mode="parent"]')).to_have_attribute("data-compare-at", "45")
        tap(loc(".afterHead button"))
        issue(230)
        follow()
        tap(loc(".afterTabs button").last)
        expect(loc('[data-compare-mode="parent"]')).to_have_attribute("data-compare-at", "75")
        expect(loc(".afterSignal")).to_have_attribute("data-effect", "up")
        expect(loc(".afterTable")).to_contain_text("119.2%")
        print("Alternative vs original", loc(".afterSignal").inner_text(), flush=True)
        fit(390, 844, "retry")
        tap(loc(".languageSwitch:visible").first)
        expect(loc(".afterCard")).to_contain_text("Vs original")
        assert not re.search(r"[\u4e00-\u9fff]", loc(".afterCard").inner_text())
        for width, height in [(390, 844), (320, 650), (852, 393), (1024, 720), (1440, 900)]:
            fit(width, height, "english")
        page.keyboard.press("Escape")
        expect(loc(".afterCard")).to_have_count(0)
        page.reload()
        tap(loc(".impactOpen"))
        tap(loc(".afterTabs button").last)
        expect(loc('[data-compare-mode="parent"]')).to_have_attribute("data-compare-at", "75")
        expect(loc(".afterTable")).to_contain_text("119.2%")
        tap(loc(".afterPoint").last)
        expect(loc(".afterCard")).to_have_count(0)
        expect(loc(".simClock strong")).to_have_text("19:31:15")
        tap(loc(".impactOpen"))
        tap(loc(".afterTabs button").last)
        tap(loc("[data-order-original]"))
        expect(loc(".afterCard")).to_have_count(0)
        tap(loc(".impactOpen"))
        expect(loc(".afterTabs")).to_have_count(0)
        expect(loc(".afterTable")).to_contain_text("119.2%")
        expect(loc(".afterTable")).to_contain_text("116.4%")
        assert not errors, errors
        print("PASS touch, mouse, no future reads, 30s, reversible retry, reload, bilingual and peak selection")
    except Exception:
        shot("failed")
        print(loc("body").inner_text()[-480:], errors)
        raise
    finally:
        browser.close()
