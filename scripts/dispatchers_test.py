"""Check the personal dispatcher picker, portraits, local aliases and privacy."""

import os
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

target = sys.argv[1] if len(sys.argv) > 1 else "offline"
out = Path(os.getenv("SHOTS", "var/dispatchers"))
out.mkdir(exist_ok=True, parents=True)
errors = []
requests = []
members = ["lin", "yue", "qi", "chen", "lu", "shen"]
names = dict(zip(members, ["林岑", "岳松", "齐川", "陈望潮", "陆晴", "沈知澜"], strict=True))
alias = "潮汐 <b>青鸟</b>"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(
        locale="zh-CN", viewport={"width": 1440, "height": 900}, has_touch=True, reduced_motion="reduce"
    )
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: requests.append(r.url))
    page.set_default_timeout(60000)
    expect.set_options(timeout=45000)
    offline = target == "offline"
    if offline:
        target = "http://127.0.0.1:4878/"
        page.route(
            target, lambda r: r.fulfill(path="release/index.html", content_type="text/html;charset=utf-8")
        )
        page.context.set_offline(True)

    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def check(name):
        problems = page.evaluate("""async()=>{
          await document.fonts.ready; await new Promise(requestAnimationFrame)
          const visible=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth)
          const issues=visible('.topbar,.operator,.dispatcherMenu,.crewName,.crewAlias,.dispatcherMenu .modalFoot')
            .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])
          const nav=visible('.topbar .brand,.topbar nav,.topbar .topControls')
          for (let i=1;i<nav.length;i++)
            if(nav[i-1].getBoundingClientRect().right>nav[i].getBoundingClientRect().left+1)issues.push('top overlap')
          return issues
        }""")
        if problems or name.endswith(("390", "1440")):
            page.screenshot(path=out / (name + ".png"))
        if problems:
            errors.append((name, problems))

    def layouts(name):
        for w, h in (
            (320, 568),
            (360, 640),
            (375, 812),
            (390, 844),
            (430, 932),
            (568, 320),
            (667, 375),
            (800, 600),
            (1024, 768),
            (1181, 720),
            (1280, 720),
            (1440, 900),
        ):
            page.set_viewport_size({"width": w, "height": h})
            check(name + str(w))

    def member(k):
        return page.locator("[data-member=" + k + "]")

    def profile():
        page.locator(".topbar .localOperator").tap()
        expect(page.locator(".dispatcherMenu")).to_be_visible()

    try:
        page.goto(target, wait_until="commit")
        expect(page.locator(".province")).to_have_count(8)
        saved_badge = "localStorage.getItem('tide-file:dispatcher:1')"
        badge = page.evaluate(saved_badge)
        first = page.evaluate("JSON.parse(" + saved_badge + ").selected")
        assert first in names
        portrait = page.locator(f".localOperator [data-portrait={first}]")
        expect(portrait).to_be_visible()
        expect(page.locator(".localOperator")).to_have_attribute("title", "选择调度员 · " + names[first])
        page.reload(wait_until="commit")
        expect(portrait).to_be_visible()
        assert page.evaluate(saved_badge) == badge
        assert portrait.evaluate("""async el=>{
            const image=new Image()
            image.src=getComputedStyle(el).backgroundImage.split('"')[1]
            await image.decode()
            return [image.naturalWidth,image.naturalHeight]
        }""") == [288, 192]
        assert not any("/crew-" in u for u in requests)
        tap("任务简报")
        expect(page.locator(".crewSignature bdi")).to_have_text(names[first])
        tap("关闭")
        tap("单步 +5s")
        expect(page.locator(".simClock strong")).to_have_text("19:30:05")
        saved = page.evaluate("localStorage.getItem('tide-file')")
        profile()
        expect(member(first)).to_have_attribute("aria-pressed", "true")
        expect(member("default")).to_have_attribute("aria-pressed", "false")
        for k in members:
            member(k).tap()
            expect(member(k)).to_have_attribute("aria-pressed", "true")
            assert page.locator(".crewBio strong").inner_text() == member(k).inner_text()
        positions = page.locator(".crewGrid .crewPortrait").evaluate_all("""async els => {
            const image = new Image()
            image.src=getComputedStyle(els[0]).backgroundImage.split('"')[1]
            await image.decode()
            if(image.naturalWidth!==1536)throw Error('Missing crew art')
            return els.map(e=>getComputedStyle(e).backgroundPosition)
        }""")
        assert len(set(positions)) == 6
        layouts("zh")
        field = page.locator("#crew-alias")
        field.fill("九" * 19)
        expect(page.get_by_role("button", name="使用此身份")).to_be_disabled()
        field.fill(alias)
        member("yue").tap()
        field.fill("风间")
        member("shen").tap()
        expect(field).to_have_value(alias)
        tap("使用此身份")
        expect(page.locator(".localOperator")).to_have_attribute("title", "选择调度员 · " + alias)
        expect(page.locator(".localOperator [data-portrait=shen]")).to_be_visible()
        page.reload(wait_until="commit")
        expect(page.locator(".simClock strong")).to_have_text("19:30:05")
        assert page.evaluate("localStorage.getItem('tide-file')") == saved
        tap("任务简报")
        expect(page.locator(".crewSignature bdi")).to_have_text(alias)
        expect(page.locator(".crewSignature b")).to_have_count(0)
        tap("关闭")
        profile()
        page.locator("dialog .languageSwitch").tap()
        layouts("en")
        member("yue").tap()
        expect(field).to_have_value("风间")
        tap("Use default name")
        expect(field).to_have_value("")
        tap("Use profile")
        expect(page.locator(".localOperator")).to_have_attribute("title", "Choose dispatcher · Yue Song")
        page.locator(".topbar .languageSwitch").tap()
        tap("演练中心")
        tap("应急挑战")
        page.locator("[data-incident=alert-isles]").tap()
        tap("接管现场")
        expect(page.locator(".localOperator [data-call=true]")).to_be_visible()
        profile()
        expect(page.locator(".crewGrid [data-call=true]")).to_have_count(1)
        check("alert1440")
        member("default").tap()
        field.fill("山河")
        tap("使用此身份")
        page.reload(wait_until="commit")
        expect(page.locator(".localOperator")).to_have_attribute("title", "选择调度员 · 山河")
        expect(page.locator(".localOperator [data-portrait]")).to_have_count(0)
        profile()
        expect(member("default")).to_have_attribute("aria-pressed", "true")
        expect(field).to_have_value("山河")
        member("shen").tap()
        expect(field).to_have_value(alias)
        if offline:
            assert not any(u.endswith("version.json") for u in requests)
        assert not errors, errors
        print(
            "PASS first portrait, all six faces, plain icon, aliases, local recovery, alarm state, 12 sizes in both languages"
        )
    finally:
        browser.close()
