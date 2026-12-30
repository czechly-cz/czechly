import assert from 'node:assert/strict';
const origin = 'https://czechly-sigma.vercel.app';
const endpoints = [
  ['/', /Czechly/, /text\/html/i],
  ['/en/', /Czech Learning Platform/i, /text\/html/i],
  ['/app.js', /function render\(/, /javascript/i],
  ['/lessons.json', /^\s*\[/, /json/i],
  ['/manifest.webmanifest', /Czechly/, /json|manifest/i],
  ['/analytics.js', /CzechlyAnalytics/, /javascript/i],
  ['/_vercel/insights/script.js', /\S/, /javascript/i]
];
for (const [path, content, mime] of endpoints) {
  let failure;
  for (let attempt=0;attempt<3;attempt++) {
    try {
      const r=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(15000)});
      assert.equal(r.status,200,path);
      assert.match(r.headers.get('content-type')||'',mime,path);
      const body=await r.text();
      assert.match(body,content,path);
      console.log('OK '+path);
      failure=null;break;
    } catch (e) {
      failure=e;
      if(attempt<2)await new Promise(r=>setTimeout(r,5000));
    }
  }
  if(failure)throw failure;
}
