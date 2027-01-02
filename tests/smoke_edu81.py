"""Editorial audio and reader management UI with synthetic auth/data, never real accounts."""
import os
import re
from playwright.sync_api import sync_playwright
base=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1360,'height':900},service_workers='block')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base+'edu/a1-b1/01.html')
 page.locator('[data-audio-status] a').wait_for()
 assert page.locator('[data-audio-player]').is_hidden()
 assert page.locator('[data-edu-transcript]').is_hidden()
 assert page.locator('audio').get_attribute('src') is None
 # Proof that the new UI consumes only the authenticated response.
 mock="""globalThis.CzechlyCloud={trustedOrigin:true,api:async(p,m,d)=>{
 if(p==='me')return {id:'test-reader',role:'student',ageConfirmed:true};
 if(p==='edu/grants')return [{book_id:'textbook'}];
 if(p==='edu/books')return [{id:'textbook',visible:true}];
 if(p==='edu/audio')return {track:1,bytes:new Uint8Array([0x49,0x44,0x33]),transcript:'Chráněný testovací přepis'};
 throw Error('Not mocked');
 }};"""
 cloud_script=re.compile(r'/cloud\.js(?:\?.*)?lambda r:r.fulfill(body=mock,content_type='application/javascript'))
 page.reload()
 page.locator('[data-audio-player]').wait_for(state='visible')
 assert page.locator('audio').get_attribute('src').startswith('blob:')
 assert page.locator('[data-transcript-text]').text_content()=='Chráněný testovací přepis'
 page.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'czechly:cloud-session'}))")
 assert page.locator('[data-audio-player]').is_hidden()
 assert page.locator('[data-transcript-text]').text_content()==''
 page.unroute(cloud_script)
 # Render in a controlled page using the actual public admin component.
 page.goto(base+'edu/index.html?lang=cs')
 page.evaluate("""() => {
 document.querySelector('#edu-library').replaceChildren();
 const fixture=document.createElement('div');fixture.id='adminFixture';document.querySelector('#edu-library').append(fixture);
 globalThis.CzechlyCloud={api:async p=>p==='edu/books'?[{id:'textbook',title:'Učebnice',description:'Test',version:'0.4',pages:278,visible:true}]:p==='edu/admin/users'?[{user_id:'11111111-1111-4111-8111-111111111111',username:'Anna'},{user_id:'22222222-2222-4222-8222-222222222222',username:'Boris'}]:[]};
 CzechlyEDU.admin(fixture,{lang:'cs',me:{role:'admin',id:'test-admin'}});
 }""")
 page.locator('#adminFixture [data-edu-admin-tab=readers]').first.click()
 page.locator('#adminFixture [data-edu-user-row]').first.wait_for()
 page.locator('#adminFixture [data-edu-user-search]').fill('anna')
 assert page.locator('#adminFixture [data-edu-user-row]:visible').count()==1
 page.locator('#adminFixture [data-edu-user-search]').fill('22222222')
 assert page.locator('#adminFixture [data-edu-user-row]:visible').count()==1
 page.locator('#adminFixture [data-edu-user-search]').fill('neexistuje')
 assert page.locator('#adminFixture [data-edu-user-empty]').is_visible()
 assert not errors,errors
 print('PASS: closed guest audio, protected transcript, session-change cleanup and live admin reader search')
 browser.close()
)
 page.route(cloud_script,lambda r:r.fulfill(body=mock,content_type='application/javascript'))
 page.reload()
 page.locator('[data-audio-player]').wait_for(state='visible')
 assert page.locator('audio').get_attribute('src').startswith('blob:')
 assert page.locator('[data-transcript-text]').text_content()=='Chráněný testovací přepis'
 page.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'czechly:cloud-session'}))")
 assert page.locator('[data-audio-player]').is_hidden()
 assert page.locator('[data-transcript-text]').text_content()==''
 page.unroute('**/cloud.js?v=90')
 # Render in a controlled page using the actual public admin component.
 page.goto(base+'edu/index.html?lang=cs')
 page.evaluate("""() => {
 document.querySelector('#edu-library').replaceChildren();
 const fixture=document.createElement('div');fixture.id='adminFixture';document.querySelector('#edu-library').append(fixture);
 globalThis.CzechlyCloud={api:async p=>p==='edu/books'?[{id:'textbook',title:'Učebnice',description:'Test',version:'0.4',pages:278,visible:true}]:p==='edu/admin/users'?[{user_id:'11111111-1111-4111-8111-111111111111',username:'Anna'},{user_id:'22222222-2222-4222-8222-222222222222',username:'Boris'}]:[]};
 CzechlyEDU.admin(fixture,{lang:'cs',me:{role:'admin',id:'test-admin'}});
 }""")
 page.locator('#adminFixture [data-edu-admin-tab=readers]').first.click()
 page.locator('#adminFixture [data-edu-user-row]').first.wait_for()
 page.locator('#adminFixture [data-edu-user-search]').fill('anna')
 assert page.locator('#adminFixture [data-edu-user-row]:visible').count()==1
 page.locator('#adminFixture [data-edu-user-search]').fill('22222222')
 assert page.locator('#adminFixture [data-edu-user-row]:visible').count()==1
 page.locator('#adminFixture [data-edu-user-search]').fill('neexistuje')
 assert page.locator('#adminFixture [data-edu-user-empty]').is_visible()
 assert not errors,errors
 print('PASS: closed guest audio, protected transcript, session-change cleanup and live admin reader search')
 browser.close()
