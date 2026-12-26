"""Run with Playwright for Python and a local Chromium against a disposable relay."""
import os
from playwright.sync_api import expect, sync_playwright

url = "http://127.0.0.1:" + os.environ.get("PORT", "3001")
roster = ["Rochelle · captain", "Kyle · engineer"]


def identity(page):
    return page.evaluate("localStorage.getItem('tcV1PlayerId')")


def join(page, code):
    page.fill("#joinCode", code)
    page.click("#joinRoom")
    page.wait_for_selector(".crew-chip.active")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-webgl"])
    host, guest = [browser.new_context().new_page() for _ in range(2)]
    for page, name in zip([host, guest], ["Rochelle", "Kyle"]):
        page.goto(url)
        page.fill("#crewName", name)
    host.click("#createRoom")
    code = host.inner_text(".topbar h1")
    join(guest, code)
    for page, partner, role, other in [(guest, host, roster[1], roster[0]),
                                       (host, guest, roster[0], roster[1])]:
        prior = identity(page)
        assert prior and prior != identity(partner)
        page.reload()
        expect(page.locator(".crew-chip.active")).to_have_text(role)
        assert identity(page) == prior
        expect(partner.locator(".crew-chip")).to_have_count(2)
        page.click("[data-local=leave]")
        page.wait_for_selector("#joinRoom")
        assert identity(page) is None
        expect(partner.locator(".crew-chip")).to_have_text([other])
        join(page, code)
        assert identity(page) and identity(page) != prior
        expect(page.locator(".crew-chip.active")).to_have_text(role)
        expect(partner.locator(".crew-chip")).to_have_text([other, role])
        print("Refresh, leave and rejoin passed for", role)
    browser.close()
