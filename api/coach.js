// Same-origin inference, no provider, API key, account or stored student input.
const model=require('../coach.js');
const guide=require('../guide82.js');
module.exports=function coach(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).end();
 if(req.headers.origin&&!['https://czechly-sigma.vercel.app','https://czechly-edu.vercel.app','https://czechly-learn.vercel.app'].includes(req.headers.origin))return res.status(403).end();
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).end();
 if(Number(req.headers['content-length'])>512)return res.status(413).end();
 if(req.body&&Object.hasOwn(req.body,'guide')){
  const {guide:id,lang}=req.body;
  if(Object.keys(req.body).length!==2||typeof id!=='string'||typeof lang!=='string')return res.status(400).end();
  const answer=guide.reply(id,lang);if(!answer)return res.status(400).end();
  return res.status(200).json({guide:id,answer});
 }
 let ids;
 try{ids=req.body?.features}catch{return res.status(400).end()}
 const topic=model.predict(ids);
 if(!topic)return res.status(400).end();
 return res.status(200).json({topic});
}
