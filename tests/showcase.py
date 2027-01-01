"""Playwright acceptance tests against ORB's static website export."""
from os import getenv
from shutil import which
from playwright.sync_api import sync_playwright, expect

URL = getenv("SITE_URL", "http://127.0.0.1:3199/")


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=True)


def check(page, width):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    page.goto(URL, wait_until="networkidle")
    stage = page.locator(".orb-stage")
    stage.evaluate("e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-84,behavior:'instant'})")
    tabs = stage.get_by_role("tab")
    expect(tabs).to_have_count(12)
    widget = stage.locator("[data-widget]")
    if width == 1440:
        rail = page.locator(".orb-rail")
        rail.evaluate("""el => scrollBy({top: (el.offsetHeight - el.firstChild.clientHeight)*0.6, behavior:'instant'})""")
        expect(tabs.nth(7)).to_have_attribute("aria-selected","true")
        rail.evaluate("el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-84,behavior:'instant'})")
        expect(tabs.first).to_have_attribute("aria-selected","true")
    for i in range(12):
        tabs.nth(i).click()
        expect(widget).to_have_attribute("data-widget", str(i))
        expect(tabs.nth(i)).to_have_attribute("aria-selected", "true")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if width == 1440:
            if i == 0:
                for name in ["Complete AI task", "GitHub commit", "Deploy"]:
                    button(widget, name).click()
                expect(widget.locator("code")).to_contain_text("Successful deployment")
            elif i == 1:
                widget.get_by_label("Search applications").fill("founder")
                expect(widget.locator(".orb-grid button")).to_have_count(1)
                button(widget, "Wallpaper").click()
                button(widget, "Silver peaks").click()
                expect(stage.locator(".wall1")).to_have_count(1)
            elif i == 2:
                button(widget, "Start sprint").click()
                expect(widget).to_contain_text("24:59")
                button(widget, "Pause sprint").click()
                button(widget, "File shelf").click()
                widget.locator("input[type=file]").set_input_files(
                    {"name":"orb.txt", "mimeType":"text/plain", "buffer":b"Hello"})
                with page.expect_download() as download:
                    button(widget, "Export JSON").click()
                assert "Hello" in download.value.path().read_text()
                button(widget,"Clipboard").click()
                widget.get_by_label("Search clipboard").fill("launch")
                widget.locator("button").last.click()
            elif i == 3:
                button(widget, "Translate").click()
                expect(widget).to_contain_text("Bonjour")
            elif i == 4:
                button(widget,"Play session track").click()
                expect(button(widget,"Pause session track")).to_be_visible()
                button(widget,"Skip track").click()
                expect(widget).to_contain_text("Still Water")
                widget.get_by_label("Volume", exact=True).fill("20")
                expect(widget.get_by_label("Seek audio")).not_to_have_attribute("max", "1")
                widget.get_by_label("Seek audio").fill("5")
                button(widget,"Pause session track").click()
            elif i == 5:
                button(widget,"Install").first.click()
                button(widget,"Allow").click()
                button(widget,"Uninstall").click()
            elif i == 6:
                expect(widget.get_by_label("Daily notes")).to_have_value("\nReview the launch notes")
                utility = widget.get_by_label("Daily utility")
                for j in range(10):
                    utility.select_option(str(j))
                    if j == 1:
                        widget.get_by_label("Item name").fill("Review")
                        button(widget,"Add").click()
                        widget.get_by_role("checkbox").check()
                    elif j == 7:
                        for key in "3+4=":
                            button(widget,key).click()
                        expect(widget.locator("output")).to_have_text("7")
                    elif j == 8:
                        widget.get_by_label("Quantity").fill("10")
                        expect(widget).to_contain_text("6.21371")
                    elif j == 9:
                        with page.expect_download():
                            button(widget,"Save PNG").click()
            elif i == 7:
                button(widget,"Memory").click()
                button(widget,"Baseline model").click()
                expect(widget).to_contain_text("unused resources")
            elif i == 8:
                button(stage,"Fullscreen showcase").click()
                expect(widget).to_contain_text("Fullscreen detected")
                button(stage,"Exit fullscreen showcase").click()
                button(widget,"Run workload").click()
                expect(widget).to_contain_text("85%")
            elif i == 9:
                widget.get_by_label("Width",exact=True).fill("610")
                expect(stage.locator(".orb-shell")).to_have_css("width","610px")
                button(widget,"Restore defaults").click()
            elif i == 10:
                button(widget,"30 days").click()
                button(widget,"Simulate Sale").click()
                expect(widget).to_contain_text("1 new demo")
                button(widget,"Website traffic").click()
        if i == 11:
            for mode in ["Founder","Developer","Student","Gaming","Music","Deep Focus","Minimal","Custom"]:
                button(widget,mode).click()
                expect(stage.locator(".orb-head b")).to_have_text(mode)
        assert stage.locator(".orb-body").evaluate("e=>e.scrollWidth<=e.clientWidth+2"), (width,i)
    print(width, "categories and modes passed")
    button(stage,"Expand dashboard").click()
    expect(stage.locator(".orb-shell")).to_have_attribute("data-state","Dashboard")
    button(stage,"Restore island").click()
    apps = page.locator(".app-view")
    apps.scroll_into_view_if_needed()
    if width < 500:
        apps.evaluate("""el=>{
        const touch = x => new Touch({identifier:1,target:el,clientX:x,clientY:120});
        el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[touch(230)]}));
        el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[touch(80)]}))
        }""")
        expect(apps.locator(".app-caption h3")).to_have_text("Calendar")
    button(apps,"All Apps").click()
    apps.get_by_label("Search all apps").fill("Notes")
    button(apps,"Notes").click()
    expect(apps.locator(".app-caption h3")).to_have_text("Notes")
    button(apps,"Next").click()
    expect(apps.locator(".app-caption h3")).to_have_text("Weather")
    page.keyboard.press("ArrowLeft")
    expect(apps.locator(".app-caption h3")).to_have_text("Notes")
    button(apps,"Previous").click()
    button(apps,"Reset demo").click()
    expect(apps.locator(".app-caption h3")).to_have_text("Music")
    if width == 1440:
        button(apps,"Fullscreen apps").click()
        button(apps,"Exit fullscreen apps").click()
        button(apps,"Resume App Tour").click()
        expect(apps.locator(".app-caption h3")).to_have_text("Calendar",timeout=8500)
        button(apps,"Pause App Tour").click()
    lab = page.locator(".activity-lab")
    for s in ["Hover","Expanded","Focus","Dashboard","Collapsed","Notification"]:
        button(lab,s+" state").click()
        expect(lab.locator(".orb-shell")).to_have_attribute("data-state",s)
    expect(lab.locator(".orb-events button")).to_have_count(12)
    if width == 1440:
        lab.locator(".orb-events button").nth(1).click()
        expect(lab.locator(".orb-banner")).to_contain_text("New subscription")
        expect(lab.locator(".orb-banner")).to_contain_text("Successful deployment",timeout=7000)
        expect(lab.locator(".orb-shell")).to_have_attribute("data-state","Collapsed",timeout=7000)
    if width == 1440:
        page.reload(wait_until="networkidle")
        expect(page.locator(".orb-stage")).to_be_attached()
        page.locator(".orb-stage").evaluate("e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-84,behavior:'instant'})")
        tabs.nth(6).click()
        expect(widget.get_by_label("Daily notes")).to_have_value("\nReview the launch notes")
        widget.get_by_label("Daily utility").select_option("1")
        expect(widget.get_by_role("checkbox")).to_be_checked()
    assert not errors, errors
    print(width, "tour and island states passed")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    for size in map(int,getenv("WIDTHS","1440 820 390 320").split()):
        page = browser.new_page(viewport={"width":size,"height":920},
            reduced_motion="no-preference" if size==1440 else "reduce")
        page.set_default_timeout(9000)
        check(page,size)
        page.close()
    browser.close()
