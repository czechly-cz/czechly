import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Req, Res, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import type { Response } from 'express';
import { db } from './db';
import { requireRole } from './auth';
const str=z.string().trim().min(1).max(5000);
const question=z.object({type:z.enum(['choice','order','fill']),prompt:str,options:z.array(str).max(20),answers:z.array(str).min(1).max(20),explanationCs:str,explanationRu:str,explanationUk:str,explanationEn:z.string().max(5000).optional(),promptEn:z.string().max(5000).optional(),hintEn:z.string().max(5000).optional()});
const lesson=z.object({track:z.enum(['beginner','advanced','profi']),title:str,titleRu:str,titleUk:str,titleEn:z.string().max(5000).nullable().optional(),textCs:str,textRu:str,textUk:str,textEn:z.string().max(5000).nullable().optional(),examples:z.array(z.union([z.tuple([str,str,str]),z.tuple([str,str,str,z.string().max(5000)])])).min(1).max(20),questions:z.array(question).min(1).max(30),published:z.boolean(),publishAt:z.string().datetime({offset:true}).nullable().optional().transform(x=>x?new Date(x):null)});
function parse<T extends z.ZodTypeAny>(s:T,b:unknown):z.infer<T>{const r=s.safeParse(b);if(!r.success)throw new BadRequestException('invalid_data');return r.data}
const normalize=(a:string)=>a.trim().replace(/[.!?]$/,'').replace(/\s+/g,' ').toLocaleLowerCase('cs');
const correct=(q:z.infer<typeof question>,a:string)=>q.answers.some(x=>normalize(x)===normalize(a));
async function getLesson(id:string){const l=await db.lesson.findFirst({where:{id,published:true,OR:[{publishAt:null},{publishAt:{lte:new Date()}}]}});if(!l)throw new NotFoundException();return l}
@Controller()
export class ContentController{
 @Get('health') health(){return {ok:true,aiEnabled:false}}
 @Get('lessons') async lessons(){return (await db.lesson.findMany({where:{published:true,OR:[{publishAt:null},{publishAt:{lte:new Date()}}]},orderBy:{createdAt:'asc'}})).map(l=>({...l,questions:parse(z.array(question),l.questions).map(({answers,explanationCs,explanationRu,explanationUk,explanationEn,...q})=>q)}))}
 @Post('lessons/:id/check') async check(@Param('id') id:string,@Body() b:unknown){const {index,answer}=parse(z.object({index:z.number().int().min(0),answer:str}),b);const qs=parse(z.array(question),(await getLesson(id)).questions);const q=qs[index];if(!q)throw new BadRequestException();return {correct:correct(q,answer),answers:q.answers,explanationCs:q.explanationCs,explanationRu:q.explanationRu,explanationUk:q.explanationUk,explanationEn:q.explanationEn}}
 @Post('lessons/:id/complete') @UseGuards(requireRole()) async complete(@Param('id') id:string,@Body() b:unknown,@Req() req:any){const {answers}=parse(z.object({answers:z.array(str).min(1).max(30)}),b);const qs=parse(z.array(question),(await getLesson(id)).questions);if(qs.length!==answers.length)throw new BadRequestException();const score=qs.reduce((sum,q,i)=>sum+Number(correct(q,answers[i])),0);return db.progress.upsert({where:{userId_lessonId:{userId:req.user.id,lessonId:id}},create:{userId:req.user.id,lessonId:id,score,maxScore:qs.length},update:{score,maxScore:qs.length,completedAt:new Date()}})}
 @Get('progress') @UseGuards(requireRole()) async progress(@Req() req:any){return db.progress.findMany({where:{userId:req.user.id}})}
 @Get('admin/lessons') @UseGuards(requireRole('admin','editor')) async adminLessons(){return db.lesson.findMany({orderBy:{createdAt:'asc'}})}
 @Post('admin/lessons') @UseGuards(requireRole('admin','editor')) async create(@Body() b:unknown){return db.lesson.create({data:parse(lesson,b)})}
 @Put('admin/lessons/:id') @UseGuards(requireRole('admin','editor')) async update(@Param('id') id:string,@Body() b:unknown){return db.lesson.update({where:{id},data:parse(lesson,b)})}
 @Delete('admin/lessons/:id') @UseGuards(requireRole('admin','editor')) async remove(@Param('id') id:string){await db.lesson.delete({where:{id}});return {ok:true}}
 @Get('materials') async materials(){return db.material.findMany({where:{published:true},select:{id:true,title:true,fileName:true}})}
 @Post('admin/materials') @UseGuards(requireRole('admin','editor')) async upload(@Body() b:unknown){const v=parse(z.object({title:z.string().min(1).max(100),fileName:z.string().min(1).max(180),base64:z.string().max(2800000)}),b);const data=Buffer.from(v.base64,'base64');if(data.length>2*1024*1024||data.subarray(0,5).toString()!=='%PDF-')throw new BadRequestException('pdf_only');return db.material.create({data:{title:v.title,fileName:v.fileName.replace(/[^a-zA-Z0-9._-]/g,'_'),data,published:true},select:{id:true,title:true}})}
 @Get('materials/:id/download') async download(@Param('id') id:string,@Res() res:Response){const m=await db.material.findFirst({where:{id,published:true}});if(!m)throw new NotFoundException();res.set({'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+m.fileName.replace(/[^a-zA-Z0-9._-]/g,'_')+'"','X-Content-Type-Options':'nosniff','Content-Security-Policy':"sandbox"}).send(Buffer.from(m.data))}
 @Delete('admin/materials/:id') @UseGuards(requireRole('admin','editor')) async removeFile(@Param('id') id:string){await db.material.delete({where:{id}});return {ok:true}}
}
