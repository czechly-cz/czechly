"""Brand identity, responsive study room, public project help and privacy-preserving online guide."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1366,'height':920},service_workers='block')
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 for w in [1366,390]:
  page.set_viewport_size({'width':w,'height':920})
  page.goto(url+'?lang=cs#home');page.locator('.eduBridge82').wait_for()
  page.wait_for_function("document.querySelector('.eduBridge82 img')?.naturalWidth > 0")
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.locator('.eduBridge82 button').click();page.locator('.edu-brand-hero82 img').wait_for()
  page.wait_for_function("document.querySelector('.edu-brand-hero82 img')?.naturalWidth > 0")
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.goto(url+'?lang=cs#ai');page.locator('#tutorInput').fill('Kde je knihovna?');page.locator('#ask button').click();page.get_by_text('Digitální knihovna obsahuje',exact=False).wait_for()
  assert page.locator('.tutor-guide-links82 [data-act="go:books"]').count()==1
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.goto(url+'edu/index.html?lang=cs');page.locator('.edu-brand-hero82').wait_for();page.wait_for_function("document.querySelector('.edu-landing-brand img')?.naturalWidth > 0")
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.goto(url+'en/')
  if w <= 760: page.locator('#menuToggle').click()
  page.locator('.brand img').wait_for()
  page.wait_for_function("document.querySelector('.brand img')?.naturalWidth > 0")
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.goto(url+'?lang=ru#ai');page.locator('#tutorInput').fill('Как войти?');page.locator('#ask button').click();page.get_by_text('Аккаунт доступен с 15 лет.',exact=False).wait_for()
 assert not errors,errors
 print('PASS: Czechly, EDU, English, responsive layouts, website guide and multilingual navigation.')
 b.close()
