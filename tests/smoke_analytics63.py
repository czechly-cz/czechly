"""Isolated browser test of production-only analytics. No real visitor event is sent."""
import os
from playwright.sync_api import sync_playwright
origin='https://czechly-sigma.vercel.app'
root=os.environ.get('CZECHLY_URL','http://127.0.0.1:8765/').rstrip('/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
    requests=[]
    page=context.new_page()
    def proxy(route):
        if not route.request.url.startswith(origin+'/'): return route.abort()
        path=route.request.url[len(origin):]
        if path=='/_vercel/insights/script.js':
            requests.append(path)
            route.fulfill(content_type='application/javascript',body="""window.events63=[];let filter63;const queue=window.vaq||[];window.va=(op,arg)=>{if(op==='beforeSend')filter63=arg;else if(op==='pageview'){const e=filter63({type:'pageview',url:location.href});if(e)events63.push(e.url)}};for(const x of queue)window.va(...x);""")
        else:
            route.fulfill(response=context.request.get(root+path))
    context.route('**/*',proxy)
    page.goto(origin+'/?lang=cs#home')
    panel=page.locator('.analytics-choice')
    panel.wait_for()
    assert requests==[]
    panel.get_by_role('button',name='Nepovolit',exact=True).click()
    assert not panel.count()
    assert requests==[]
    page.locator('[data-analytics-settings]').wait_for()
    page.locator('#content').wait_for()
    page.locator('[data-analytics-settings]').click()
    panel.get_by_role('button',name='Povolit',exact=True).click()
    page.wait_for_function('window.events63?.length===1')
    assert page.evaluate('events63')==[origin+'/']
    page.evaluate("location.hash='admin'")
    page.wait_for_timeout(200)
    assert page.evaluate('events63.length')==1
    page.evaluate("location.hash='login'")
    page.wait_for_timeout(200)
    assert page.evaluate('events63.length')==1
    page.evaluate("location.hash='beginner'")
    page.wait_for_function('events63.length===2')
    assert page.evaluate('events63[1]')==origin+'/learn/beginner'
    page.locator('[data-act=\"lesson:byt\"]').first.click()
    page.wait_for_function('events63.length===3')
    assert page.evaluate('events63[2]')==origin+'/learn/lesson'
    page.evaluate("window.va('pageview',{})")
    # Filter replaces raw URL even when the SDK would expose a fragment.
    assert page.evaluate('events63.at(-1)')==origin+'/learn/lesson'
    page.locator('[data-analytics-settings]').click()
    panel.get_by_role('button',name='Nepovolit',exact=True).click()
    page.wait_for_function("localStorage.getItem('czechly:analytics-consent-v1')==='no' && !document.querySelector('script[src=\"/_vercel/insights/script.js\"]')")
    assert len(requests)==1
    # Wait for in-flight mocked fetches before disposing their request context.
    context.unroute_all(behavior="wait")
    context.close()
    en=browser.new_context(service_workers='block')
    def proxy_en(route):
        if not route.request.url.startswith(origin+'/'): return route.abort()
        if route.request.url.startswith(origin+'/_vercel/'):
            requests.append('unexpected');route.abort()
        else: route.fulfill(response=en.request.get(root+route.request.url[len(origin):]))
    en.route('**/*',proxy_en)
    ep=en.new_page()
    ep.goto(origin+'/en/')
    ep.get_by_role('button',name='Do not allow').wait_for()
    ep.get_by_role('button',name='Do not allow').click()
    ep.goto(origin+'/?code=synthetic-test-secret#admin')
    ep.wait_for_timeout(500)
    assert len(requests)==1
    en.unroute_all(behavior="wait")
    en.close();browser.close()
print('PASS: consent, denial, withdrawal, OAuth and private-route exclusion, route redaction, English')
