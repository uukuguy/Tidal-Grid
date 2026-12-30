"""Verify signed exchanges on the trial HUD and the AC balance from a real mission."""
import os
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from play_trial import offline_url

out=Path(os.getenv("SHOTS","var/exchange"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=browser.new_page(viewport={"width":1440,"height":900},has_touch=True,locale="zh-CN")
    page.set_default_timeout(20000)
    expect.set_options(timeout=25000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    loc=page.locator
    meter=loc(".stat[data-balance]")
    def click(label):
        page.get_by_role("button",name=label,exact=True).first.click()
        loc(".loadingBar").wait_for(state="detached")
    def shot(label):
        page.screenshot(path=out/(label+".jpg"),quality=88)
    def switch():
        loc(".languageSwitch:visible").first.tap()
        page.wait_for_timeout(200)
    def fit(label):
        for w,h in [(1440,900),(1280,720),(1024,768),(932,430),(715,930),(561,900),(390,844),(320,640)]:
            page.set_viewport_size({"width":w,"height":h})
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(190)
            bad=page.evaluate("""()=>[...document.querySelectorAll('.exchangeHud button')].flatMap(el=>{
              let r=el.getBoundingClientRect()
              if (!r.width||!r.height) return []
              const value=el.querySelector('b')
              return r.left<0|| r.right>innerWidth+.6 || el.scrollWidth>el.clientWidth+1 ||
                value.offsetHeight>parseFloat(getComputedStyle(value).lineHeight)*1.55 ||
                !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) ?
                [[el.innerText,el.clientWidth,el.scrollWidth,value.offsetHeight]]:[]
            })""")
            if bad: errors.append((label,w,bad))
            if w in (1440,320,390) or bad: shot(label+"-"+str(w))
            expect(meter).to_be_visible()
    def balance():
        meter.tap()
        expect(loc(".liveBalance")).to_be_visible()
        values=loc(".liveBalance b").all_inner_texts()
        print("MW",values,flush=True)
        return [float(re.sub(r"[^.0-9+-]","",v.replace("−","-"))) for v in values]
    try:
        target=sys.argv[1] if len(sys.argv)>1 else "offline"
        page.goto(offline_url(page,4981) if target=="offline" else target)
        expect(meter).to_be_visible()
        fit("wide")
        page.set_viewport_size({"width":1440,"height":900})
        click("演练中心")
        click("应急挑战")
        loc('[data-incident="alert-works"]').click()
        click("接管现场")
        expect(loc(".missionMain h2")).to_have_text("铁水未冷")
        # Challenges open at first trip. Supply to the mill is lost,
        # reversing the opening interchange even with generation unchanged.
        expect(meter).to_have_attribute("data-balance","export")
        expect(meter).to_contain_text("78.2")
        g,e,d,l=balance()
        assert abs(g-e-d-l)<.16 and g==574 and abs(d-493)<0.1
        assert loc(".liveBalance em").nth(1).inner_text()=="−"
        expect(loc(".liveBalance")).to_contain_text("157.6")
        shot("lost-load")
        page.keyboard.press("Escape")
        click("演练中心")
        click("席位任务")
        loc('.organization [data-model="works"]').click()
        loc('.subjectSwitch [data-kind="共训"]').click()
        loc('[data-course="peak-works"]').click()
        click("标准")
        click("载入演练")
        expect(meter).to_have_attribute("data-balance","import")
        page.wait_for_timeout(500)
        print(loc(".stats").inner_text(),flush=True)
        fit("zh")
        switch()
        expect(meter).to_contain_text("Import")
        fit("en")
        assert balance()==[574,78.4,648,4.4]
        shot("balance-en")
        page.keyboard.press("Escape")
        switch()
        page.set_viewport_size({"width":1280,"height":720})
        click("演练中心")
        click("席位任务")
        loc('.organization [data-model="valley"]').click()
        loc('.subjectSwitch [data-kind="共训"]').click()
        loc('[data-course="peak-valley"]').click()
        click("标准")
        click("载入演练")
        expect(meter).to_have_attribute("data-balance","export")
        expect(meter).to_contain_text("31.2")
        shot("export")
        g,e,d,l=balance()
        assert abs(g-abs(e)-d-l)<.15
        shot("balance-zh")
        assert not errors,errors
        print("PASS net interchange, both directions, limits, bilingual and compact sizes")
    except Exception:
        print(loc("body").inner_text()[-320:],errors)
        shot("failed")
        raise
    finally:
        browser.close()
