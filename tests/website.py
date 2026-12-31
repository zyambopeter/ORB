from hashlib import sha256
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    for width in (1280, 390):
        page = browser.new_page(viewport={"width": width, "height": 860})
        page.goto("http://127.0.0.1:3199")
        page.set_default_timeout(5000)
        page.screenshot(path=f"../ORB-site-{width}.png")
        page.click("#try")
        page.click("#play")
        page.wait_for_function("document.querySelector('strong').textContent.startsWith('24:')")
        page.click("#play")
        page.fill("form input", "Review launch notes")
        page.press("form input", "Enter")
        page.check("#list input")
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        page.click("#reset")
        assert page.inner_text("strong") == "25:00"
        page.keyboard.press("Escape")
        assert page.is_hidden("#panel")
        page.click("header .dark")
        with page.expect_download() as event:
            page.click("#download a.dark")
        expected = Path("website/ORB-0.1.0.sha256").read_text().split()[0]
        assert sha256(event.value.path().read_bytes()).hexdigest() == expected
        print(width, "passed")
        page.close()
    browser.close()
