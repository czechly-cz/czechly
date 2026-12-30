from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8765"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1365, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    response = page.goto(BASE + "/edu/", wait_until="networkidle")
    assert response and response.status == 200
    assert page.locator("#edu-language").count() == 1
    assert page.locator("#edu-currency").count() == 1
    assert "Čeština" in page.locator("#hero-title").inner_text()
    assert page.locator("#knihovna").count() == 1

    page.locator("#edu-language").select_option("en")
    assert page.locator("html").get_attribute("lang") == "en"
    assert "opens" in page.locator("#hero-title").inner_text().lower()

    page.locator("#edu-language").select_option("uk")
    assert page.locator("html").get_attribute("lang") == "uk"
    assert "відкриває" in page.locator("#hero-title").inner_text().lower()

    page.locator("#edu-currency").select_option("EUR")
    assert page.locator("html").get_attribute("data-currency") == "EUR"

    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(150)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "EDU page overflows on mobile"

    admin = browser.new_page()
    admin_response = admin.goto(BASE + "/edu/admin.html", wait_until="domcontentloaded")
    assert admin_response and admin_response.status == 200
    assert admin.locator('meta[name="robots"]').get_attribute("content") == "noindex,nofollow"

    assert not errors, "Browser JavaScript errors: " + "; ".join(errors)
    browser.close()
