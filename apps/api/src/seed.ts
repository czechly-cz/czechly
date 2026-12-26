import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { db } from './db';
async function main(){
 const lessons=['lessons.json','lessons32-beginner.json','lessons32-advanced.json','lessons32-profi.json'].flatMap(file=>JSON.parse(readFileSync(resolve(__dirname,'../../web/public',file),'utf8')));
 for(const l of lessons){const {vocabulary,...row}=l;await db.lesson.upsert({where:{id:row.id},create:{...row,publishAt:row.publishAt?new Date(row.publishAt):null},update:{}});}
 console.log('Seed complete: '+lessons.length);
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.$disconnect());
