"""Mobile startup works even when lesson downloads or the API are stalled."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    held=[]
    def hold(route):
        held.append(route)
    page.route('**/lessons*.json',hold)
    page.goto(url+'?lang=en#home',wait_until='domcontentloaded')
    page.get_by_role('heading',name='Speak Czech. Without fear.').wait_for(timeout=3000)
    assert page.locator('.mobile-nav button').count()==5
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('.mobile-nav [data-act="go:more"]').click()
    page.locator('.menu-grid11 [data-fold="personal"]').click()
    page.locator('.menu-grid11 [data-act="go:account"]').click()
    page.get_by_role('heading',name='My profile',exact=True).wait_for(timeout=3000)
    assert not errors,errors
    for route in held:
        route.abort()
    browser.close()
    print('PASS: mobile renders home and account with all lesson downloads blocked')
