// Username is translated into a verified Auth identifier only on the server.
// Password is checked by Supabase Auth; no password or identifier is logged or returned.
const trustedOrigins=new Set(["https://czechly-cz.github.io","https://czechly-sigma.vercel.app"]);
const url=Deno.env.get("SUPABASE_URL")!;
const anon=Deno.env.get("SUPABASE_ANON_KEY")!;
const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
async function rpc(name:string,body:unknown){
 const r=await fetch(url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify(body)});
 if(!r.ok)throw Error("Server unavailable");
 return await r.json();
}
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin");
 const headers:Record<string,string>={"Access-Control-Allow-Headers":"apikey, authorization, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 const generic=()=>reply({error:"Invalid username or password"},401);
 if(!origin||!trustedOrigins.has(origin))return reply({error:"Forbidden"},403);
 headers["Access-Control-Allow-Origin"]=origin;
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Forbidden"},403);
 try{
  if(Number(req.headers.get("content-length")||0)>4096)return reply({error:"Too large"},413);
  const bytes=await req.text();if(bytes.length>4096)return reply({error:"Too large"},413);
  const {username,password}=JSON.parse(bytes);
  if(typeof username!=="string"||!/^[a-zA-Z0-9_]{3,30}$/.test(username)||typeof password!=="string"||password.length<8||password.length>256)return generic();
  // Global cap protects the free instance; per-user cap protects login attempts.
  if(!await rpc("czechly_login_attempt",{p_bucket:"global",p_limit:120}))return reply({error:"Try again later"},429);
  // HMAC buckets avoid storing plaintext names in rate-limit records.
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(service),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const hash=Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(username.toLowerCase())))).map(x=>x.toString(16).padStart(2,"0")).join("");
  if(!await rpc("czechly_login_attempt",{p_bucket:"user:"+hash,p_limit:8}))return reply({error:"Try again later"},429);
  const prof=await fetch(url+"/rest/v1/czechly_profiles?select=user_id&username=eq."+encodeURIComponent(username.toLowerCase())+"&age_confirmed=eq.true&limit=1",{headers:{apikey:service,Authorization:"Bearer "+service}});
  if(!prof.ok)throw Error("Server unavailable");
  const uid=(await prof.json())[0]?.user_id;
  if(!uid){await new Promise(r=>setTimeout(r,350));return generic()}
  const authUser=await fetch(url+"/auth/v1/admin/users/"+encodeURIComponent(uid),{headers:{apikey:service,Authorization:"Bearer "+service}});
  if(!authUser.ok)return generic();
  const result=await authUser.json();
  const identity={email:result.email_confirmed_at?result.email:null,phone:result.phone_confirmed_at?result.phone:null};
  if(!identity?.email&&!identity?.phone){await new Promise(r=>setTimeout(r,350));return generic()}
  const r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:anon,"Content-Type":"application/json"},body:JSON.stringify({...(identity.email?{email:identity.email}:{phone:identity.phone}),password})});
  if(!r.ok)return generic();
  const data=await r.json();
  return reply({access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at,expires_in:data.expires_in,token_type:data.token_type});
 }catch{return reply({error:"Authentication unavailable"},503)}
});
