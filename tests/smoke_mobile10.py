"""Public PWA smoke: offline pack, mobile navigation, no account required."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url+'?lang=en#mobile')
    page.get_by_role('heading',name='Mobile app & offline').wait_for()
    assert page.locator('.mobile-nav button').count()==5
    assert page.locator('.mobile-nav [data-act="go:saved"]').is_visible()
    page.locator('.mobile-nav [data-act="go:more"]').click()
    page.get_by_role('heading',name='More',exact=True).wait_for()
    assert page.locator('.menu-grid11 .menu-section11').count()==4
    for route in ['home','practice','saved','profile','more']:
        assert page.locator('.menu-grid11 [data-act="go:'+route+'"]').count()==0
    assert not page.locator('aside').is_visible()
    page.set_viewport_size({'width':800,'height':812})
    assert not page.locator('aside').is_visible()
    assert page.locator('.mobile-nav').is_visible()
    page.set_viewport_size({'width':1024,'height':812})
    assert page.locator('aside').is_visible()
    assert not page.locator('.mobile-nav').is_visible()
    page.set_viewport_size({'width':375,'height':812})
    page.locator('.menu-grid11 [data-act="go:mobile"]').click()
    page.get_by_role('heading',name='Mobile app & offline').wait_for()
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.get_by_role('button',name='Download PDF pack').click()
    page.get_by_text('PDF pack ready',exact=True).wait_for(timeout=30000)
    context.set_offline(True)
    page.reload()
    page.get_by_role('heading',name='Mobile app & offline').wait_for()
    page.get_by_text('PDF pack ready',exact=True).wait_for()
    assert page.evaluate("fetch('./pdf/czechly-beginner-en.pdf').then(async r=>r.ok&&(await r.text()).startsWith('%PDF-'))")
    page.locator('.mobile-nav [data-act="go:home"]').click()
    page.get_by_role('heading',name='Speak Czech. Without fear.').wait_for()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    print('PASS: mobile navigation, installation page, PDF cache and offline reload')
    browser.close()
