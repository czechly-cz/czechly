import { Body, Controller, Post, UseGuards, BadRequestException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { requireRole } from './auth';
import { db } from './db';

@Controller('ai')
export class AiController {
 @Post('ask') @UseGuards(requireRole()) @Throttle({default:{limit:8,ttl:60000}})
 async ask(@Body() b:unknown){
  const v=z.object({question:z.string().min(1).max(400),lang:z.enum(['cs','ru','uk'])}).safeParse(b);
  if(!v.success)throw new BadRequestException();
  const {question,lang}=v.data;
  const rows=await db.lesson.findMany({where:{published:true},select:{title:true,titleUk:true,titleRu:true,textCs:true,textRu:true,textUk:true,examples:true},take:100});
  const q=question.toLowerCase();
  const match=rows.find(l=>[l.title,l.titleUk,l.titleRu].some(t=>q.includes(t.toLowerCase())))||rows.find(l=>/jsem|jsi|být|быть|бути/i.test(q)&&/být/i.test(l.title))||rows.find(l=>/mám|máš|mít/i.test(q)&&/mít/i.test(l.title));
  if(!match)return {mode:'curriculum',answer:{cs:'Tuto otázku zatím nemám pokrytou v lekcích.',ru:'Этого вопроса пока нет в уроках.',uk:'Цього питання поки немає в уроках.'}[lang]};
  return {mode:'curriculum',answer:match[({cs:'textCs',ru:'textRu',uk:'textUk'} as const)[lang]]};
 }
}
