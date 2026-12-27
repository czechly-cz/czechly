import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('apps/web/public/app.js','utf8');
test('mobile shell and profile do not wait for stalled content downloads',async()=>{
 const root={innerHTML:'',textContent:'',addEventListener(){}},pending=[];
 const ctx=vm.createContext({document:{querySelector:s=>s==='#app'?root:null,documentElement:{dataset:{}}},window:{addEventListener(){},scrollTo(){}},location:{hostname:'localhost',protocol:'http:',search:'?lang=en',hash:'#home'},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},navigator:{onLine:true},fetch:()=>new Promise(resolve=>pending.push(resolve)),console,setTimeout,clearTimeout});
 vm.runInContext(source,ctx);
 await new Promise(resolve=>setImmediate(resolve));
 assert.match(root.innerHTML,/Speak Czech\. Without fear\./);
 assert.match(root.innerHTML,/mobile-nav/);
 assert.equal(pending.length,4);
 await vm.runInContext("go('account')",ctx);
 assert.match(root.innerHTML,/My profile/);
 assert.match(root.innerHTML,/Guest mode/);
 // Resolve every request so the test doesn't leave pending fetches.
 for(const resolve of pending)resolve({ok:true,json:async()=>[]});
});
