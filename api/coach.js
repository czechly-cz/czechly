// Same-origin inference, no provider, API key, account or stored student input.
const model=require('../coach.js');
module.exports=function coach(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).end();
 if(req.headers.origin&&req.headers.origin!=='https://czechly-sigma.vercel.app')return res.status(403).end();
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).end();
 if(Number(req.headers['content-length'])>512)return res.status(413).end();
 let ids;
 try{ids=req.body?.features}catch{return res.status(400).end()}
 const topic=model.predict(ids);
 if(!topic)return res.status(400).end();
 return res.status(200).json({topic});
}
