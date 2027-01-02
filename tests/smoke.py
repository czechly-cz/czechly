"""Static frontend smoke tests; start an HTTP server in apps/web/public first."""
from playwright.sync_api import sync_playwright
import os,sys
url=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url);page.get_by_role('heading',name='Твоє навчання').wait_for()
    page.select_option('#lang','cs')
    page.get_by_role('heading',name='Tvoje studium').wait_for()
    page.screenshot(path='/tmp/czechly-desktop.png',full_page=True)
    nav=page.locator('.nav11')
    assert nav.locator('.menu-list11:visible').count()==0
    assert nav.locator('button:visible').count()==12
    assert nav.locator('[data-act="go:dictionary"]').is_visible()
    nav.locator('[data-fold="resources"]').click()
    nav.locator('[data-act="go:saved"]').wait_for()
    nav.locator('[data-fold="courses"]').click()
    assert nav.locator('.menu-list11:visible').count()==1
    assert not nav.locator('[data-act="go:saved"]').is_visible()
    assert nav.locator('[data-act="go:dictionary"]').is_visible()
    nav.locator('[data-act="go:beginner"]').click()
    page.locator('button[data-act="lesson:sentence"]').click()
    for word in ['Dnes','pracuji','doma']:
        page.locator('.options button').filter(has_text=word).last.click()
    page.locator('[data-act=check]').click();page.get_by_text('Správně!',exact=True).wait_for()
    page.locator('[data-act=next]').click();assert page.locator('#questionCounter').inner_text()=='2 / 10';assert 'studuji' not in page.locator('#questionPrompt').inner_text();page.locator('#fill').fill('studuji');page.locator('[data-act=check]').click();page.get_by_text('Správně!',exact=True).wait_for()
    page.locator('[data-act=next]').click()
    for answer in ['bydlím','čte','mluvíme','pracuje','chodí','vaříte','vidíš','poslouchám']:
        page.locator('#fill').fill(answer);page.locator('[data-act=check]').click();page.get_by_text('Správně!',exact=True).wait_for();page.locator('[data-act=next]').click()
    page.get_by_role('heading',name='Můj pokrok').wait_for()
    assert '10 / 10' in page.locator('main').inner_text()
    page.reload();page.get_by_role('heading',name='Můj pokrok').wait_for();assert '10 / 10' in page.locator('main').inner_text()
    page.locator('button[data-act="go:ai"]').first.click();page.locator('#tutorInput').fill('Jak používat jsem?');page.locator('#ask button').click();page.locator('.chat-answer').wait_for();assert 'Já jsem' in page.locator('.chat-answer').inner_text()
    page.locator('#tutorInput').fill('Další příklad');page.locator('#ask button').click();assert page.locator('.chat-answer').count()==2
    page.locator('[data-act=tutorReset]').click();assert page.locator('.chat-answer').count()==0
    page.locator('[data-act="go:privacy"]').first.click();page.get_by_role('heading',name='Zásady zpracování a ochrany osobních údajů').wait_for()
    page.locator('[data-act="go:terms"]').first.click();page.get_by_role('heading',name='Obchodní podmínky / podmínky používání').wait_for()
    nav.locator('[data-act="go:practice"]').click()
    page.locator('[data-act="go:game"]').click()
    page.locator('[data-act="gameStart:beginner"]').click()
    for i in range(10):
        page.locator('[data-act^="gameAnswer:"]').first.click()
        page.locator('[data-act="gameNext"]').click()
    page.locator('[data-act="gameReset"]').wait_for()
    assert '/ 10' in page.locator('main').inner_text()
    nav.locator('[data-fold="personal"]').click()
    nav.locator('[data-act="go:admin"]').click();page.locator('[data-act=demoAdmin]').click();page.locator('[data-act="edit:byt"]').click();page.locator('input[name=title]').fill('Být – test editace');page.locator('#editor button[type=submit]').click();page.get_by_text('Být – test editace',exact=True).wait_for()
    page.locator('[data-act=new]').click();page.locator('[data-act=addQuestion]').click();assert page.locator('#questionRows fieldset').count()==2
    page.select_option('#lang','ru');page.get_by_role('heading',name='Администрирование').wait_for()
    page.goto(url+'#home');page.get_by_role('heading',name='Твоя учёба').wait_for()
    page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='/tmp/czechly-mobile.png',full_page=True)
    page.select_option('#lang','en')
    page.locator('.intro h1').wait_for()
    page.goto(url+'?lang=en#home')
    page.get_by_role('heading',name='Your learning').wait_for()
    page.locator('button[data-act="go:beginner"]').last.click()
    page.locator('button[data-act="lesson:sentence"]').click()
    page.get_by_role('heading',name='Sentence structure').wait_for()
    assert "Today I work at home." in page.locator('main').inner_text()
    for word in ["Dnes","pracuji","doma"]:
        page.locator('.options button').filter(has_text=word).last.click()
    page.locator('[data-act=check]').click()
    assert "Neutral word order" in page.locator('main').inner_text()
    # Exercise, catalog, print key and editor at a compact width using demo data only.
    page.set_viewport_size({'width':320,'height':750})
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.url
    page.goto(url+'?lang=cs#practice')
    page.locator('#search').fill('test editace')
    page.locator('#catalog [data-act="lesson:byt"]').wait_for()
    fits()
    page.locator('#catalog [data-act="lesson:byt"]').click()
    page.locator('[data-try62]').filter(has_text='jsem').click()
    page.locator('.micro62[data-result=retry]').wait_for()
    page.locator('[data-try62]').filter(has_text='jsi').click()
    page.locator('.micro62[data-result=right]').wait_for()
    fits()
    page.locator('[data-act="worksheet:byt"]').click()
    page.locator('.worksheet-key').filter(has_text='jsi').wait_for()
    page.goto(url+'?lang=cs#admin')
    page.locator('[data-act=demoAdmin]').click()
    page.locator('#adminSearch32').fill('stavba vety')
    page.locator('[data-act="edit:sentence"]').wait_for()
    fits()
    page.locator('[data-act="edit:sentence"]').click()
    page.locator('#questionRows [data-move62="1"]').first.click()
    assert page.locator('#questionRows [data-q=type]').first.input_value()=='fill'
    page.locator('#questionRows [data-move62="-1"]').nth(1).click()
    assert page.locator('#questionRows [data-q=type]').first.input_value()=='order'
    page.locator('#editor input[name=title]').fill('Rozepsaná lekce')
    page.locator('[data-act=theme33]').click()
    assert page.locator('#editor input[name=title]').input_value()=='Rozepsaná lekce'
    fits()
    assert not errors, errors
    print('PASS: desktop/mobile layout; 4 languages; sentence sorting; fill; scoring; persisted progress; curriculum assistant; admin editing and adding question.')
    browser.close()
