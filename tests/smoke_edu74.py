"""Public catalogue and authenticated reader UI. A mock service uses a synthetic PDF, never a real account."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
# Build a tiny valid 2-page PDF in memory with xref. No third-party PDF test dependency.
objs=[b'<< /Type /Catalog /Pages 2 0 R >>',b'<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>',b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 7 0 R >> >> /Contents 5 0 R >>',b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>']
for content in [b'BT /F1 24 Tf 50 700 Td (Czechly test page one) Tj ET',b'BT /F1 24 Tf 50 700 Td (Czechly test page two) Tj ET']:
 objs.append(b'<< /Length '+str(len(content)).encode()+b' >>\nstream\n'+content+b'\nendstream')
objs.append(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
pdf=bytearray(b'%PDF-1.4\n'); offsets=[0]
for i,obj in enumerate(objs,1):
 offsets.append(len(pdf));pdf+=str(i).encode()+b' 0 obj\n'+obj+b'\nendobj\n'
xref=len(pdf);pdf+=b'xref\n0 8\n0000000000 65535 f \n'
for i in offsets[1:]:pdf+=f'{i:010d} 00000 n \n'.encode()
pdf+=f'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1360,'height':1000},service_workers='block')
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base+'?lang=cs#books')
 page.locator('.edu-card').first.wait_for()
 page.wait_for_load_state('networkidle')
 assert page.locator('.edu-card').count()==3
 assert page.locator('a[href*="reader.html"]').count()==0
 page.locator('[data-edu-search]').fill('ucebnice')
 assert page.locator('.edu-card').count()==1
 page.locator('[data-edu-search]').fill('xyzz000')
 assert page.locator('.edu-card').count()==0
 page.locator('[data-edu-search]').fill('')
 page.locator('[data-edu-filter]').select_option('mine')
 assert page.locator('.edu-card').count()==0
 page.locator('[data-edu-filter]').select_option('all')
 assert page.locator('.edu-card').count()==3
 assert page.locator('[data-edu-resources] article').count()==20
 page.locator('[data-edu-resource-filter=type]').select_option('grammar')
 assert page.locator('[data-edu-resources] article').count()==3
 page.locator('[data-edu-resource-filter=level]').select_option('profi')
 assert page.locator('[data-edu-resources] article').count()==1
 assert page.locator('[data-edu-resources] a').get_attribute('href').endswith('czechly-v3-register.pdf')
 assert page.locator('#magazine83 article').count()==5
 assert page.locator('#teachers84 article').count()==3

 for book,start,end in [('textbook','014','184'),('workbook','012','135'),('dictionary','012','128')]:
  page.locator('[data-edu="sample:'+book+'"]').click()
  d=page.locator('dialog[open]')
  d.locator('img').wait_for(state='visible')
  assert d.locator('[data-preview-count]').inner_text().endswith('1 / 7')
  assert d.locator('img').get_attribute('src').endswith(book+'-'+start+'.webp')
  page.wait_for_function("document.querySelector('dialog[open] img').naturalWidth > 0")
  assert d.locator('[data-preview-prev]').is_disabled()
  d.locator('[data-preview-next]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('2 / 7')
  d.locator('[data-preview-i="6"]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('7 / 7')
  assert d.locator('[data-preview-next]').is_disabled()
  assert d.locator('img').get_attribute('src').endswith(book+'-'+end+'.webp')
  page.wait_for_function("document.querySelector('dialog[open] img').naturalWidth > 0")
  d.locator('[data-preview-prev]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('6 / 7')
  d.locator('[data-preview-close]').click()
  assert d.count()==0

 page.screenshot(path='/tmp/czechly-edu-desktop.png',full_page=True)
 for lang in ['ru','uk','en']:
  page.goto(base+'?lang='+lang+'#books');page.locator('.edu-card').first.wait_for()
  assert page.locator('.edu-card').count()==3 and 'undefined' not in page.locator('.edu74').inner_text()
 page.set_viewport_size({'width':375,'height':812})
 page.goto(base+'?lang=cs#books');page.locator('.edu-card').first.wait_for()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.screenshot(path='/tmp/czechly-edu-mobile.png',full_page=True)
 page.goto(base+'edu/reader.html?book=textbook&lang=cs')
 page.get_by_text('Přístup nebyl ověřen nebo soubor není dostupný.',exact=True).wait_for()
 assert page.get_by_text('EDU-AUTH',exact=True).is_visible()
 # New standalone publisher, separate from the study-room shell.
 page.goto(base+'edu/index.html?lang=cs')
 page.locator('.edu-card').first.wait_for()
 assert page.locator('.edu-card').count()==3
 assert page.locator('.edu-landing-brand').is_visible()
 assert page.locator('#edu-next').is_visible()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 for book,start,end in [('textbook','014','184'),('workbook','012','135'),('dictionary','012','128')]:
  page.locator('[data-edu="sample:'+book+'"]').click()
  d=page.locator('dialog[open]')
  d.locator('img').wait_for(state='visible')
  assert d.locator('[data-preview-count]').inner_text().endswith('1 / 7')
  assert d.locator('img').get_attribute('src').endswith(book+'-'+start+'.webp')
  page.wait_for_function("document.querySelector('dialog[open] img').naturalWidth > 0")
  assert d.locator('[data-preview-prev]').is_disabled()
  d.locator('[data-preview-next]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('2 / 7')
  d.locator('[data-preview-i="6"]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('7 / 7')
  assert d.locator('[data-preview-next]').is_disabled()
  assert d.locator('img').get_attribute('src').endswith(book+'-'+end+'.webp')
  page.wait_for_function("document.querySelector('dialog[open] img').naturalWidth > 0")
  d.locator('[data-preview-prev]').click()
  assert d.locator('[data-preview-count]').inner_text().endswith('6 / 7')
  d.locator('[data-preview-close]').click()
  assert d.count()==0

 # Simulate the server returning a valid granted book. Use real local v0.4 file only in
 # the explicit local test when available; GitHub CI uses the in-memory fake document.
 sample=Path(os.environ['EDU_TEST_PDF']) if os.environ.get('EDU_TEST_PDF') else None
 actual=sample.read_bytes() if sample else bytes(pdf)
 pages=278 if sample else 2
 mock="""globalThis.CzechlyCloud={trustedOrigin:true,api:async(p,m,d)=>{
 const b={id:'textbook',title:'Učebnice',version:'0.4',pages:PAGES,visible:true,file_path:'test'};
 const me={id:'mock-user',role:'student',ageConfirmed:true};
 if(p==='me')return me;
 if(p==='edu/open')return {book:b,bytes:new Uint8Array(BYTES),userId:me.id};
 if(p==='edu/reading'&&m==='GET')return window.__saved||null;
 if(p==='edu/reading'&&m==='PUT'){window.__saved=d;return null;}
 if(p==='edu/books')return [b];if(p==='edu/grants')return [{book_id:'textbook'}];throw Error('not mocked');
 }};""".replace('PAGES',str(pages)).replace('BYTES',json.dumps(list(actual)))
 # Emulate missing JS APIs from older Chromium/Safari in both browser and PDF worker.
 compat="""for(const [obj,props] of [[Uint8Array.prototype,['toHex','toBase64']],[Uint8Array,['fromBase64','fromHex']],[Map.prototype,['getOrInsert','getOrInsertComputed']],[Promise,['try']]])for(const key of props)delete obj[key];"""
 page.add_init_script(compat)
 def old_worker(route):
  response=route.fetch()
  route.fulfill(response=response,body=compat+'\n'+response.text(),content_type='application/javascript')
 page.route('**/pdf.worker.min.mjs?v=76',old_worker)
 page.route('**/cloud.js?v=81',lambda route:route.fulfill(body=mock,content_type='application/javascript'))
 page.goto(base+'edu/reader.html?book=textbook&lang=cs')
 page.locator('canvas').wait_for(timeout=30000)
 page.wait_for_function("document.querySelector('#text')?.textContent.length > 10",timeout=30000)
 assert page.locator('canvas').evaluate('(c)=>c.width>100 && c.height>100')
 # Reader tools: search, focus, and two-page layout. Use the fixture in CI.
 if not sample:
  page.set_viewport_size({'width':1360,'height':1000})
  page.locator('#search80 input').fill('Czechly test')
  page.locator('#search80 button').click()
  page.wait_for_function("document.querySelectorAll('#searchResults80 button').length===2")
  page.get_by_role('button',name='Dvojstrana',exact=True).click()
  page.wait_for_function("document.querySelectorAll('canvas').length===2")
  page.get_by_role('button',name='Soustředěné čtení',exact=True).click()
  assert page.locator('.edu-reader-side').is_hidden()
  page.get_by_role('button',name='Soustředěné čtení',exact=True).click()
  assert page.locator('.edu-reader-side').is_visible()
  page.get_by_role('button',name='Dvojstrana',exact=True).click()
  page.wait_for_function("document.querySelectorAll('canvas').length===1")
 page.get_by_role('button',name='Další ›').click()
 page.wait_for_function("window.__saved?.page===2")
 page.get_by_role('button',name='Přidat záložku').click()
 page.wait_for_function("window.__saved?.bookmarks.includes(2)")
 page.locator('#note').fill('Test poznámky');page.get_by_role('button',name='Uložit poznámku').click()
 page.wait_for_function("window.__saved?.notes['2']==='Test poznámky'")
 assert page.locator('#reader-progress83').evaluate('(p)=>p.value')==2
 page.get_by_role('button',name='Tmavý režim',exact=True).click()
 assert page.locator('body').get_attribute('data-theme')=='dark'
 page.get_by_role('button',name='Světlý režim',exact=True).click()
 assert page.locator('body').get_attribute('data-theme')=='light'
 page.locator('#notes83').locator('..').locator('summary').click()
 assert page.locator('#notes83 button').count()==1
 page.locator('#note').fill('Neuložená změna')
 page.once('dialog',lambda dialog:dialog.dismiss())
 page.get_by_role('button',name='‹ Předchozí',exact=True).click()
 assert page.locator('#page').input_value()=='2'
 assert page.locator('#note').input_value()=='Neuložená změna'
 page.locator('#note').fill('Test poznámky')

 page.screenshot(path='/tmp/czechly-edu-reader.png',full_page=True)
 # Stable mocked library response with an existing reading position.
 page.unroute('**/cloud.js?v=81')
 resume=mock.replace("return window.__saved||null;","return {page:2,bookmarks:[2],notes:{}};")
 page.route('**/cloud.js?v=81',lambda route:route.fulfill(body=resume,content_type='application/javascript'))
 page.goto(base+'edu/index.html?lang=cs')
 page.get_by_role('link',name='Pokračovat ve čtení',exact=True).wait_for()
 page.locator('[data-edu-filter]').select_option('started')
 assert page.locator('.edu-card').count()==1
 page.unroute('**/cloud.js?v=81')
 page.route('**/cloud.js?v=81',lambda route:route.fulfill(body=mock,content_type='application/javascript'))

 assert not errors,errors
 print('PASS: public preview; four languages; mobile layout; guest blocked; actual PDF.js rendering, page navigation, bookmarked page and note sync.')
 # A PDF decode error must not be reported as a failed account login.
 invalid=mock.replace('new Uint8Array('+json.dumps(list(actual))+')','new Uint8Array([37,80,68,70,45])')
 page.unroute('**/cloud.js?v=81')
 page.route('**/cloud.js?v=81',lambda route:route.fulfill(body=invalid,content_type='application/javascript'))
 page.goto(base+'edu/reader.html?book=textbook&lang=cs')
 page.get_by_text('EDU-PDF',exact=True).wait_for(timeout=30000)
 assert page.get_by_role('button',name='Zkusit znovu',exact=True).is_visible()
 assert page.get_by_role('link',name='Přihlásit se',exact=True).count()==0
 browser.close()
