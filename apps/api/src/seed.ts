import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { db } from './db';
async function main(){
 const lessons=JSON.parse(readFileSync(resolve(__dirname,'../../web/public/lessons.json'),'utf8'));
 for(const l of lessons)await db.lesson.upsert({where:{id:l.id},create:{...l,published:true},update:{}});
 console.log('Seed complete: '+lessons.length);
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.$disconnect());
