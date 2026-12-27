"""Regression for Czechly 3.3, using public demo only; no real user data."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':390,'height':844})
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url+'?lang=en')
    page.get_by_role('heading',name='Speak Czech. Without fear.').wait_for()
    page.locator('[data-act=theme33]').click()
    assert page.locator('html').get_attribute('data-theme')=='dark'
    page.locator('[data-act=theme33]').click()
    page.goto(url+'?lang=en#dictionary')
    page.locator('[data-act^="vsave:"]').first.click()
    page.goto(url+'?lang=en#saved')
    page.get_by_role('heading',name='My vocabulary').wait_for()
    assert page.locator('[data-act^="vsave:"]').count()==1
    page.locator('[data-act=vreview]').click()
    page.locator('[data-act=vreveal]').click()
    page.locator('[data-act="vrate:1"]').click()
    page.goto(url+'?lang=en#games')
    page.locator('[data-act="puzzleStart:beginner"]').click()
    assert page.locator('[data-act^="puzzlePick:"]').count()>=3
    page.goto(url+'?lang=en#exam')
    page.locator('[data-act="examStart:beginner"]').click()
    assert page.locator('.quiz').count()==1
    page.goto(url+'?lang=en#lesson/sentence')
    page.get_by_role('heading',name='Sentence structure').wait_for()
    assert page.locator('.practice33').count()==1
    page.goto(url+'?lang=en#listening')
    page.get_by_role('heading',name='Listening & pronunciation').wait_for()
    page.goto(url+'?lang=en#home')
    page.get_by_role('heading',name='Speak Czech. Without fear.').wait_for()
    assert not page.locator('[data-act="go:listening"]').count()
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    context.set_offline(True)
    page.reload()
    page.get_by_role('heading',name='Speak Czech. Without fear.').wait_for()
    page.goto(url+'?lang=en#beginner')
    page.locator('[data-act="lesson:sentence"]').wait_for()
    assert not errors, errors
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print('PASS: dark theme, saved vocabulary, review, games, exam, direct share link, pronunciation route, public offline app.')
    browser.close()
