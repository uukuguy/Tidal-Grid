"""Exercise announcements with a local build and simulated new deployments, never real saves."""

import json
import os
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

target = sys.argv[1]
out = Path(os.getenv("SHOTS", "var/updates"))
out.mkdir(exist_ok=True, parents=True)
current = json.loads(Path("dist-vercel/version.json").read_text())
fresh = {**current, "version": "99.0.0-beta.10", "title": ["测试提醒", "Update test"]}
requests = []
loads = []
errors = []
notice = current


def respond(route):
    requests.append(route.request.all_headers())
    if notice is None:
        return route.abort()
    route.fulfill(json=notice)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    context = browser.new_context(
        locale="zh-CN", reduced_motion="reduce", viewport={"width": 1440, "height": 900}
    )
    context.add_cookies([{"name": "synthetic", "value": "absent-in-version-request", "url": target}])
    context.route("**/version.json", respond)
    page = context.new_page()
    page.set_default_timeout(15000)
    expect.set_options(timeout=15000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("load", lambda: loads.append(page.url))
    page.add_init_script("""{
      const interval = window.setInterval;
      window.setInterval = function(fn, ms, ...rest) {
        if(ms===600000) window.checkOnInterval=fn
        return interval.call(this,fn,ms,...rest)
      }
    }""")

    def button(label):
        return page.get_by_role("button", name=label, exact=True).first

    def check():
        with page.expect_response("**/version.json"):
            page.evaluate("window.checkOnInterval()")

    def bounds(tag):
        for w, h in [(320, 568), (390, 844), (568, 320), (844, 390), (1140, 700), (1280, 720), (1440, 900)]:
            page.set_viewport_size({"width": w, "height": h})
            issues = page.locator(".topbar, dialog:visible, .releasePrompt").evaluate_all("""async els => {
                await document.fonts.ready; await new Promise(requestAnimationFrame);
                return els.filter(e=>{
                  const r=e.getBoundingClientRect()
                  return e.scrollWidth>e.clientWidth+2 || (e.matches('.releasePrompt') &&
                    (r.left<0 || r.right>innerWidth+1 || r.bottom>innerHeight || e.scrollHeight>e.clientHeight+2))
                }).map(e=>[e.className,e.scrollWidth,e.clientWidth])
            }""")
            if issues or w in (390, 1440):
                page.screenshot(path=out / (tag + str(w) + ".png"))
            assert not issues, (tag, w, issues)

    try:
        with page.expect_response("**/version.json", timeout=65000):
            page.goto(target)
        expect(page.locator(".province")).to_have_count(8)
        badge = page.locator(".versionBadge")
        clock = page.locator(".simClock strong")
        assert len(requests) == 1
        assert not {"cookie", "referer", "authorization"}.intersection(requests[0])
        expect(badge).to_have_attribute("title", "版本与更新 · v" + current["version"])
        button("单步 +5s").click()
        expect(clock).to_have_text("19:30:05")
        saved_id = page.evaluate("localStorage.getItem('tide-file')")
        assert saved_id
        button("开始运行").click()
        expect(button("暂停")).to_be_visible()
        notice = fresh
        check()
        expect(badge).to_have_attribute("data-update", fresh["version"])
        expect(button("暂停")).to_be_visible()
        assert len(loads) == 1 and not page.locator("dialog").count()
        prompt = page.locator(".releasePrompt")
        expect(prompt).to_have_attribute("data-version", fresh["version"])
        expect(prompt).to_contain_text("发现新版本")
        expect(prompt).to_contain_text("测试提醒")
        assert not prompt.evaluate("p=>p.contains(document.activeElement)")
        bounds("prompt")
        button("稍后提醒").click()
        expect(prompt).to_have_count(0)
        check()
        expect(badge).to_have_attribute("data-update", fresh["version"])
        expect(prompt).to_have_count(0)
        expect(button("暂停")).to_be_visible()
        # A new announcement supersedes a snooze but must preserve a name edit.
        page.locator(".localOperator").click()
        page.locator("#crew-alias").fill("未提交的名字")
        notice = {**fresh, "version": "99.0.0-beta.11"}
        check()
        expect(badge).to_have_attribute("data-update", notice["version"])
        expect(prompt).to_have_count(0)
        expect(page.locator("#crew-alias")).to_have_value("未提交的名字")
        page.keyboard.press("Escape")
        expect(prompt).to_have_attribute("data-version", notice["version"])
        page.keyboard.press("Escape")
        expect(prompt).to_have_count(0)
        check()
        expect(prompt).to_have_count(0)
        # Expire the local reminder without changing the simulation clock.
        page.evaluate("""()=>{
            const key='tide-update-reminder:1'
            const saved=JSON.parse(localStorage.getItem(key))
            localStorage.setItem(key,JSON.stringify({...saved,until:Date.now()-1}))
        }""")
        fresh = notice
        button("开始运行").click()
        check()
        expect(prompt).to_be_visible()
        button("查看更新").click()
        expect(prompt).to_have_count(0)
        expect(button("开始运行")).to_be_visible()
        expect(page.locator(".releaseNotes")).to_contain_text("测试提醒")
        notes = page.locator(".releaseNotesLink")
        docs = "https://github.com/uukuguy/Tidal-Grid/blob/main/docs/"
        expect(notes).to_have_attribute("href", docs + "RELEASES.zh-CN.md")
        expect(notes).to_have_attribute("rel", "noopener noreferrer")
        expect(notes).to_have_attribute("target", "_blank")
        expect(notes).to_have_text("完整更新说明")
        expect(button("更新并载入")).to_be_enabled()
        stored_time = clock.inner_text()
        bounds("available")
        button("稍后更新").click()
        expect(prompt).to_have_count(0)
        bounds("badge")
        notice = {"version": "99.0.1"}
        check()
        expect(badge).to_have_attribute("data-update", fresh["version"])
        badge.click()
        expect(page.locator(".updateState")).to_have_attribute("data-state", "error")
        notice = None
        button("更新并载入").click()
        expect(button("更新并载入")).to_be_enabled()
        expect(page.locator(".updateState")).to_have_attribute("data-state", "error")
        assert len(loads) == 1
        notice = {**current, "version": "0.1.0-beta.1"}
        button("检查更新").click()
        expect(page.locator(".applyUpdate")).to_have_count(0)
        page.locator(".modalHead .languageSwitch").click()
        expect(page.locator(".updateState")).to_contain_text("Up to date")
        notice = fresh
        with page.expect_response("**/version.json"):
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        expect(page.locator(".releaseNotes")).to_contain_text("Update test")
        expect(notes).to_have_attribute("href", docs + "RELEASES.md")
        expect(notes).to_have_text("Full release notes")
        bounds("english")
        page.evaluate("localStorage.removeItem('tide-file')")
        button("Update & reload").click()
        expect(page.locator(".applyUpdate [role=alert]")).to_be_visible()
        assert len(loads) == 1
        page.evaluate("id=>localStorage.setItem('tide-file',id)", saved_id)
        with page.expect_event("load"):
            button("Update & reload").click()
        expect(clock).to_have_text(stored_time)
        assert len(loads) == 2 and saved_id == page.evaluate("localStorage.getItem('tide-file')")
        expect(badge).to_have_attribute("data-update", fresh["version"])
        notice = current
        with page.expect_response("**/version.json"):
            page.evaluate("window.dispatchEvent(new Event('online'))")
        expect(page.locator(".versionBadge[data-update]")).to_have_count(0)
        expect(prompt).to_have_count(0)
        # Expire only the focus throttle. The simulation is paused and the browser timer stays real.
        before = len(requests)
        page.evaluate("window.dispatchEvent(new Event('focus'))")
        assert len(requests) == before
        notice = {**fresh, "version": "99.0.0-beta.12"}
        with page.expect_response("**/version.json"):
            page.evaluate("""()=>{
              const now = Date.now
              try {
                Date.now = () => now() + 61000
                window.dispatchEvent(new Event('focus'))
              } finally {Date.now = now}
            }""")
        expect(badge).to_have_attribute("data-update", notice["version"])
        expect(prompt).to_contain_text("Update available")
        bounds("prompt-en")
        button("Remind me later").click()
        expect(prompt).to_have_count(0)
        with page.expect_response("**/version.json"):
            page.reload()
        expect(badge).to_have_attribute("data-update", notice["version"])
        expect(prompt).to_have_count(0)
        expect(clock).to_have_text(stored_time)
        assert not errors, errors
        print(
            "PASS popup, running, protected edits, later, expiry, newer version, rollback, offline, failed save, reload, focus"
        )
    finally:
        browser.close()
