"""Public study list, collaboration and audio metadata; no private data or actual account."""
import os
from playwright.sync_api import sync_playwright
base=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1360,'height':980},service_workers='block')
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base+'?lang=cs#home')
 page.locator('.studyHub84').wait_for()
 page.locator('.quickLinks86').wait_for()
 assert page.locator('.quickLinks86 button').count()==4
 page.locator('.quickSearch86').click()
 page.locator('#quickInput86').fill('slovník')
 page.locator('.quickResult86').first.wait_for()
 page.keyboard.press('Escape')
 assert not page.locator('#quickDialog86').is_visible()
 assert page.locator('.quickSearch86').evaluate('(el) => el === document.activeElement')
 page.keyboard.press('Control+k')
 page.locator('#quickInput86').fill('slovník')
 page.locator('.quickResult86').first.wait_for()
 page.keyboard.press('Enter')
 page.locator('#dictionarySearch').wait_for()
 page.goto(base+'?lang=cs#beginner')
 page.locator('#sort86').wait_for()
 page.locator('.lesson-card').first.wait_for()
 page.locator('#sort86').select_option('title')
 page.locator('[data-status62="saved"]').click()
 assert page.locator('.lesson-card').count()==0
 page.goto(base+'?lang=cs#home')
 page.locator('.routine85').wait_for()
 assert page.locator('.routine-score85 strong').inner_text()=='0/3'
 page.locator('[data-act="routine85:words"]').click()
 assert page.locator('[data-act="routine85:words"]').get_attribute('aria-pressed')=='true'
 assert page.locator('.routine-score85 strong').inner_text()=='1/3'
 page.reload()
 page.locator('.routine85').wait_for()
 assert page.locator('.routine-score85 strong').inner_text()=='1/3'
 page.locator('[data-act="routine85:words"]').click()
 assert page.locator('.routine-score85 strong').inner_text()=='0/3'
 page.locator('.studyTile84').first.get_by_role('button').click()
 page.locator('.lesson-card').first.locator('button').click()
 page.locator('.saveLesson84').wait_for()
 page.locator('.saveLesson84').click()
 assert page.locator('.saveLesson84').get_attribute('aria-pressed')=='true'
 page.evaluate("location.hash='studylist'")
 page.locator('.studyPage84').wait_for()
 assert page.locator('.studyRow84').count()==2
 page.locator('#studyQuery91').fill('zzzzxyz')
 assert page.locator('.studyRow84').count()==0
 page.locator('#studyQuery91').fill('')
 assert page.locator('.studyRow84').count()==2
 page.locator('#studyTrack91').select_option('profi')
 assert page.locator('.studyRow84').count()==0
 page.locator('#studyTrack91').select_option('all')
 assert page.locator('.studyRow84').count()==2
 page.reload()
 page.locator('.studyPage84').wait_for()
 assert page.locator('.studyRow84').count()==2
 page.locator('.studyRow84').first.locator('.saveLesson84').click()
 assert page.locator('.studyRow84').count()==1
 page.goto(base+'?lang=cs#cooperation')
 page.locator('.cooperationGrid84').wait_for()
 assert page.locator('.cooperationGrid84 article').count()==3
 page.set_viewport_size({'width':390,'height':844})
 page.goto(base+'?lang=cs#studylist')
 page.locator('.studyStats91').wait_for()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.goto(base+'?lang=cs#home')
 page.locator('.studyHub84').wait_for()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.locator('.quickSearch86').click()
 page.locator('#quickInput86').fill('slovník')
 page.locator('.quickResult86').first.wait_for()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.locator('[data-search-close86]').click()
 page.locator('[data-act="routine85:speak"]').click()
 assert page.locator('.routine-score85 strong').inner_text()=='1/3'
 assert page.locator('.routine-day85').count()==7
 page.goto(base+'edu/a1-b1/index.html?lang=en')
 page.locator('.audioFilters84').wait_for()
 assert page.locator('a.track:visible').count()==30
 page.locator('.audioFilters84 select').select_option('B1')
 assert page.locator('a.track:visible').count()==10
 page.locator('.audioFilters84 input').fill('zzzzxyz')
 assert page.locator('a.track:visible').count()==0
 page.locator('.audioFilters84 button').click()
 assert page.locator('a.track:visible').count()==30
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 assert not errors,errors
 browser.close()
print('Study, collaboration and audio catalogue smoke passed')
