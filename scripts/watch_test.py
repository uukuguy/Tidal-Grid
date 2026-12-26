"""Play all 18 settings and check clocks, visible signals, reduced motion and controls."""

import json
import os
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "offline"
out = Path(os.getenv("SHOTS", "var/watch"))
out.mkdir(parents=True, exist_ok=True)
hours = json.loads(Path("data/watch-hours.json").read_text())
calls = json.loads(Path("data/judgments.json").read_text())
incidents = json.loads(Path("data/incidents.json").read_text())
issues = []
scenes = set()

with sync_playwright() as pw:
    fx = os.getenv("WATCH_ENGINE") == "firefox"
    browser = (
        pw.firefox.launch()
        if fx
        else pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    )
    ctx = browser.new_context(
        viewport={"width": 1440, "height": 900},
        locale="zh-CN",
        reduced_motion="no-preference",
        has_touch=True,
    )
    page = ctx.new_page()
    page.on("pageerror", lambda e: issues.append(str(e)))
    expect.set_options(timeout=45000)
    page.set_default_timeout(45000)
    offline = url == "offline"
    if offline:
        if fx:
            url = Path("release/index.html").resolve().as_uri()
        else:
            url = "http://127.0.0.1:4899/"
            page.route(
                url,
                lambda route: route.fulfill(
                    path="release/index.html", content_type="text/html;charset=utf-8"
                ),
            )
        ctx.set_offline(True)

    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def size(w, h):
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate(
            """async()=>{await document.fonts.ready; for(let i=0;i<3;i++) await new Promise(requestAnimationFrame)
            const camera=document.querySelector('.world')
            if(camera)await Promise.allSettled(camera.getAnimations().filter(a=>a.transitionProperty==='transform').map(a=>a.finished))
            }"""
        )

    def shot(name):
        page.screenshot(path=out / (name + ".png"))

    def geometry(name):
        result = page.evaluate("""()=>{
          const failures=[];
          for(const e of document.querySelectorAll('.topbar,.mapBottom,.watchBadge,.trainingModes,dialog,.crisisBrief,.centerScroll,.cardHour')){
            if(e.offsetWidth && e.scrollWidth>e.clientWidth+3) failures.push([e.className,e.scrollWidth,e.clientWidth])
          }
          for(const el of document.querySelectorAll('.mapBottom .mapModes button')){
            if(!el.offsetWidth)continue
            const r=el.getBoundingClientRect()
            if(r.left < -1 || r.right > innerWidth+1 || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
              failures.push(['map button', el.textContent.slice(0,35)])
          }
          const badge=document.querySelector('.watchBadge')
          if(badge && badge.offsetWidth){
            const a=badge.getBoundingClientRect()
            const other=document.querySelectorAll('.mapTools,.mapBottom,.incident,.mapNode .nodeBox,.province,.wireTag,.terrainRetry,.coachDock')
            for (const el of other){
              if(!el.offsetWidth || getComputedStyle(el).visibility==='hidden')continue
              const b=el.getBoundingClientRect()
              if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)
                failures.push(['badge',el.className,el.textContent.slice(0,35)])
            }
          }
          return failures
        }""")
        if result:
            print("GEOMETRY", name, result, flush=True)
            issues.append([name, result])

    def start(key, field):
        tap("演练中心")
        expect(page.locator(".trainingModes button")).to_have_count(4)
        assert page.locator(".trainingModes button").evaluate_all("xs=>xs.map(x=>x.dataset.page)") == [
            "library",
            "emergency",
            "judgment",
            "composer",
        ]
        tap("临场研判" if field else "应急挑战")
        selector = "data-judgment" if field else "data-incident"
        card = page.locator("[" + selector + "=" + key + "]")
        card.tap()
        expect(page.locator(".watchForecast:visible")).to_contain_text(hours[key])
        expect(page.locator(".modeIntro:visible")).to_contain_text("双重约束" if field else "应急响应")
        if key in ("alert-plains", "dispatch-harbor"):
            shot(key + "-cards")
        page.locator(".crisisSeed:visible input").fill("20261224")
        tap("接管现场")
        expect(page.locator("dialog")).to_have_count(0)
        expect(page.locator(".watchWeather")).to_be_visible()
        page.wait_for_function(
            "()=>document.querySelector('.mapArt:not(.terrainPreview)')?.naturalWidth>1000"
        )
        page.wait_for_selector(".terrainPreview", state="detached")
        expect(page.locator(".toast")).to_have_count(0)

    def motion():
        def same():
            return page.evaluate(
                "()=>window.staticFrame===document.querySelector('.watchWeather').toDataURL()"
            )

        def remember():
            page.evaluate("()=>{window.staticFrame=document.querySelector('.watchWeather').toDataURL()}")

        remember()
        page.wait_for_timeout(240)
        assert same(), "weather drifted while paused"
        tap("开始运行")
        expect(page.locator(".watchWeather")).to_have_attribute("data-active", "true")
        page.wait_for_function(
            "()=>window.staticFrame!==document.querySelector('.watchWeather').toDataURL()"
        )
        tap("暂停")
        expect(page.locator(".watchWeather")).to_have_attribute("data-active", "false")
        page.locator(".watchBadge").tap()
        expect(page.locator("dialog")).to_be_visible()
        remember()
        page.wait_for_timeout(270)
        assert same(), "weather drifted behind a dialog"
        tap("关闭")
        tap("单线图")
        expect(page.locator(".watchBadge,.watchWeather,.watchSignal")).to_have_count(0)
        tap("沙盘")
        expect(page.locator(".watchWeather")).to_be_visible()

    try:
        page.goto(url, wait_until="commit")
        expect(page.locator(".province")).to_have_count(8)
        assert not page.locator(".watchWeather,.watchBadge,.watchSignal").count()
        cases = [(d["id"], d["events"][0]["at"], False) for d in incidents] + [
            ("dispatch-" + d["model"], 30, True) for d in calls
        ]
        for key, second, field in cases:
            size(1440, 900)
            start(key, field)
            canvas = page.locator(".watchWeather")
            clock = hours[key] + f":{second:02d}"
            expect(canvas).to_have_attribute("data-time", clock)
            expect(page.locator(".simClock strong")).to_have_text(clock)
            expect(canvas).to_have_attribute("data-active", "false")
            expect(page.locator(".watchSignal")).to_have_count(1)
            expect(page.locator(".watchBadge")).to_have_attribute(
                "data-mode", "field" if field else "emergency"
            )
            if field:
                expect(page.locator(".watchBadge [data-in-range]")).to_have_count(2)
            effect = canvas.get_attribute("data-scene")
            assert effect and effect not in scenes
            scenes.add(effect)
            assert canvas.evaluate(
                """e=>{const c=e.getContext('2d');return c.getImageData(e.width*.5,e.height*.3,1,1).data[3]>0}"""
            )
            geometry(key)
            shot(key)
            if key in (
                "alert-isles",
                "alert-union",
                "dispatch-harbor",
                "dispatch-union",
                "alert-ridge",
                "alert-plains",
            ):
                page.locator(".topbar .languageSwitch").tap()
                expect(page.locator("html")).to_have_attribute("lang", "en")
                geometry(key + "-en")
                shot(key + "-en")
                page.locator(".topbar .languageSwitch").tap()
            if key in ["alert-isles", "dispatch-harbor"]:
                motion()
            for w, h in [(390, 844), (320, 568), (844, 390), (1280, 720)]:
                size(w, h)
                label = key + "-" + str(w)
                geometry(label)
                if w == 390:
                    shot(label)
            print(key, clock, effect, "OK", flush=True)
        assert len(scenes) == 18
        page.emulate_media(reduced_motion="reduce")
        page.reload(wait_until="commit")
        expect(page.locator(".watchWeather")).to_be_visible()
        tap("开始运行")
        expect(page.locator(".watchWeather")).to_have_attribute("data-active", "false")
        tap("暂停")
        assert not issues, issues
        print("PASS 18 settings, motion, pause, labels, events, accessibility and restoration")
    except Exception:
        shot("error")
        print(issues[:6], page.locator("body").inner_text()[:350], flush=True)
        raise
    finally:
        browser.close()
