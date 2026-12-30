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
    menu=page.locator('.menu-grid11')
    assert menu.locator('.menu-list11:visible').count()==0
    assert menu.locator('button:visible').count()==5
    page.locator('#menuSearch61').fill('dict')
    menu.locator('[data-act="go:dictionary"]').wait_for()
    assert not menu.locator('[data-act="go:mobile"]').is_visible()
    page.locator('#menuSearch61').fill('zzzzz')
    page.locator('#empty61').wait_for()
    page.locator('#menuSearch61').fill('')
    menu.locator('[data-fold="train"]').click()
    menu.locator('[data-act="go:conversation"]').wait_for()
    menu.locator('[data-fold="train"]').press('Escape')
    assert not menu.locator('.menu-list11:visible').count()
    menu.locator('[data-act="go:about"]').click()
    page.locator('.about61').filter(has_text='Oleksandr Kukushkin').wait_for()
    for lang in ['uk','ru','cs']:
        page.select_option('#lang',lang)
        page.set_viewport_size({'width':320,'height':660})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),lang
    for lang in ['cs','uk','ru','en']:
        for route in ['welcome','method','faq','contact','team','roadmap','status']:
            page.goto(url+'?lang='+lang+'#'+route)
            page.locator('.infoPage73 h1').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(lang,route)
    page.goto(url+'?lang=cs#faq')
    page.locator('.faq73 summary').first.click()
    assert page.locator('.faq73 details[open]').count()==1
    page.goto(url+'?lang=cs#privacy')
    page.locator('.legalSummary73').wait_for()
    page.locator('[data-legal73="3"]').click()
    assert page.locator('#legal73-3').count()==1
    page.locator('.mobile-nav [data-act="go:more"]').click()
    page.locator('#menuSearch61').fill('slovnik')
    menu.locator('[data-act="go:dictionary"]').wait_for()
    page.goto(url+'?lang=en#more')
    page.locator('.menu-grid11 [data-fold="personal"]').click()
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
