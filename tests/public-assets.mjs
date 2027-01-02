import assert from 'node:assert/strict';
import fs from 'node:fs';

/** Verify the exact versioned URL requested by the page is in the public cache. */
export function assertPublicAssetCached(name,{base='',page='index.html'}={}){
 const html=fs.readFileSync(base+page,'utf8');
 const sw=fs.readFileSync(base+'sw.js','utf8');
 const urls=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>x.startsWith(name+'?v='));
 assert.equal(urls.length,1,'Expected one versioned reference to '+name+' in '+page);
 assert.ok(urls[0].length>name.length+3,'Missing cache version: '+name);
 assert.ok(sw.includes("'./"+urls[0]+"'"),'Service worker missing exact URL '+urls[0]);
 assert.ok(fs.existsSync(base+name),'Missing asset '+base+name);
}
