"""Decode actual MP3s on a mobile viewport, replay offline, check the selection."""
import os
from playwright.sync_api import sync_playwright
base=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script('''window.audioTests=[];
    const AudioCtor=window.Audio;
    window.Audio=function(...args){
      const el=new AudioCtor(...args);
      el.addEventListener("playing",()=>window.audioTests.push([el.src,el.playbackRate]));
      return el;
    };''')
    page.goto(base+'?lang=cs#pronunciation')
    page.get_by_role('heading',name='Poslech a výslovnost',exact=True).wait_for()
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.evaluate('audioTests.length')==0
    def click(action):
        page.locator('[data-act="'+action+'"]').first.click()
    def hear(action,voice,rate):
        before=page.evaluate('audioTests.length')
        click(action)
        page.wait_for_function('n=>audioTests.length>n',arg=before,timeout=10000)
        src,value=page.evaluate('audioTests.at(-1)')
        assert '/audio/cs/'+voice+'/' in src and abs(value-rate)<.01,(src,value)
        assert not page.locator('.speech-error41').count()
        return src
    ref=hear('voice41:kasandra','kasandra',1)
    click('rate41:0.75')
    alt=hear('voice41:jirka','jirka',.75)
    assert ref.split('/')[-1]==alt.split('/')[-1]
    click('listenStart:beginner')
    hear('listenPlay','jirka',.75)
    click('listenPick:0')
    page.locator('.feedback').wait_for()
    click('listenReset')
    page.wait_for_function("async src=>!!(await (await caches.open('czechly-speech-41')).match(src))",arg=alt)
    context.set_offline(True)
    page.reload()
    page.locator('[data-act="voice41:jirka"][aria-pressed=true]').wait_for()
    page.locator('[data-act="rate41:0.75"][aria-pressed=true]').wait_for()
    assert hear('voice41:jirka','jirka',.75)==alt
    assert hear('voice41:kasandra','kasandra',.75)==ref
    assert not errors,errors
    print('PASS: mobile playback, same sentence in both voices, speed, listening quiz and offline replay')
    browser.close()
