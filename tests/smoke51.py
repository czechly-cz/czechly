"""Public English path, mobile layout, offline return, life practice and real post destinations."""
import os
from playwright.sync_api import sync_playwright
base=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    page=context.new_page()
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: errors.append(r.url) if 'instagram.com' in r.url else None)
    def fit():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.url
    page.goto(base+'en/')
    page.locator('.intro h1').wait_for()
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    fit()
    page.locator('.intro .cta').click()
    page.locator('.keys').wait_for()
    assert page.locator('[data-letter]').count()==42
    fit()
    with page.expect_response(lambda r:'/audio/cs/' in r.url and r.status in (200,206)) as sound:
        page.get_by_role('button',name='Č',exact=True).click()
    assert sound.value.headers['content-type'].startswith('audio/mpeg')
    page.locator('#letter').filter(has_text='čaj').wait_for()
    page.locator('[data-answer="čaj"]').wait_for()
    for word in ['čaj','Ch','cena']:
        page.locator('[data-answer="'+word+'"]').click()
        page.locator('[data-next]').click()
    page.locator('.check').filter(has_text='All three correct').wait_for()
    page.locator('a[href="#course"]').first.click()
    page.locator('#course').filter(has_text='1 / 10 complete').wait_for()
    context.set_offline(True)
    page.reload()
    page.locator('#course').filter(has_text='1 / 10 complete').wait_for()
    page.goto(base+'?lang=cs#life')
    page.locator('[data-act="zTopic:office"]').click()
    page.locator('[data-act="xScene:office1"]').wait_for()
    fit()
    page.reload()
    page.locator('[data-act="xMessage:office"]').click()
    page.locator('#draft50').fill('podat')
    page.locator('#answer50 button').click()
    page.locator('.result50.right50').wait_for()
    page.locator('[data-act="zReturn:office"]').click()
    page.locator('[data-act="xScene:office1"]').wait_for()
    page.goto(base+'?lang=cs#posts')
    page.locator('.post51').first.wait_for()
    assert page.locator('a.post51[href^="https://www.instagram.com/czechly.cz/p/"]').count()==3
    fit()
    page.set_viewport_size({'width':1280,'height':900})
    fit()
    assert not errors,errors
    print('PASS: mobile English, MP3, saved checks, offline, SMS-style exercise, Instagram links without embeds')
    browser.close()
