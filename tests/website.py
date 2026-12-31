"""Set SITE_URL to a running ORB export, including its trailing slash."""
from hashlib import sha256
from os import getenv
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

if getenv("CI"):
    import sys
    import traceback
    def report_error(kind, value, tb):
        line = [f.lineno for f in traceback.extract_tb(tb) if f.filename == __file__]
        detail = str(value).replace("%", "%25").replace("\n", "%0A").replace("\r", "%0D")
        print(f"::error file=tests/website.py,line={line[-1] if line else 1}::{kind.__name__} {detail[:800]}")
        sys.__excepthook__(kind, value, tb)
    sys.excepthook = report_error

url = getenv("SITE_URL", "http://127.0.0.1:3199/")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    for width in (1440, 390, 820, 320):
        page = browser.new_page(viewport={"width": width, "height": 900},
                                reduced_motion="no-preference" if width == 1440 else "reduce")
        page.set_default_timeout(12000)
        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.goto(url, wait_until="networkidle")
        page.screenshot(path=f"../ORB-site-{width}.png")
        def button(name):
            return page.get_by_role("button", name=name, exact=True)
        button("Try Live Demo").click()
        page.wait_for_timeout(600)
        assert page.evaluate("document.querySelector('.island').getBoundingClientRect().right <= innerWidth")
        button("Play music").click()
        for attempt in range(100):
            if page.locator("audio").evaluate("audio => audio.currentTime") > 0:
                break
            page.wait_for_timeout(100)
        else:
            raise AssertionError("Audio playback did not advance")
        button("Next track").click()
        expect(page.locator(".summary")).to_contain_text("Still Water")
        button("Pause music").click()
        button("Focus").click()
        button("Start timer").click()
        expect(page.locator(".pane strong")).to_contain_text("24:")
        button("Pause timer").click()
        page.fill("form input", "Review launch notes")
        page.press("form input", "Enter")
        page.check(".pane input[type=checkbox]")
        button("Reset timer").click()
        assert page.inner_text(".pane strong") == "25:00"
        button("Notes").click()
        page.fill("textarea", "Launch")
        button("Clocks").click()
        page.select_option(".pane select", "Europe/London")
        page.locator(".tabs [aria-label=Founder]").click()
        button("Show 7 days").click()
        expect(page.locator(".pane .stats")).to_contain_text("7 days")
        button("AI usage").click()
        expect(page.locator(".pane")).to_contain_text("70%")
        button("Theme").click()
        button("Midnight").click()
        button("Alerts").click()
        button("Send test notification").click()
        expect(page.locator(".toast")).to_be_visible()
        for el in page.locator(".choices button").all():
            el.click()
            expect(el).to_have_attribute("aria-pressed","true")
        assert page.locator(".market article").count() == 7
        page.select_option(".settings select", "3")
        page.locator(".settings input").first.press("ArrowLeft")
        button("Reset").click()
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        for name in ["Privacy Policy", "About", "Terms", "Refund Policy"]:
            button(name).click()
            expect(page.locator("dialog h3")).to_have_text(name)
            button("Close").click()
        expect(page.locator("#pricing .plans article")).to_have_count(5)
        for q in page.locator("summary").all():
            q.click()
            expect(q.locator("..")).to_have_attribute("open", "")
        if button("Menu").is_visible():
            button("Menu").click()
        page.locator('nav a[href="#pricing"]').click()
        page.wait_for_url("**/#pricing")
        page.locator("header .cta").click()
        link = page.locator("#download a.white")
        if link.count():
            with page.expect_download() as event:
                link.click()
            expected = page.request.get(url+"ORB-0.1.0.sha256").text().split()[0]
            assert sha256(event.value.path().read_bytes()).hexdigest() == expected
        else:
            expect(page.locator("#download")).to_contain_text("Coming soon")
        assert not errors, errors
        print(width, "passed")
        page.close()
    browser.close()
