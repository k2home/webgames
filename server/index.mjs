import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { createHash, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';

const root=resolve(process.env.WEBGAMES_DIR||'/opt/webgames');
const webRoot=resolve(process.env.WEBGAMES_WEB_ROOT||'/var/www/webgames');
const token=process.env.WEBGAMES_ADMIN_TOKEN||'';
const port=Number(process.env.WEBGAMES_API_PORT||3001);
const csvEndpoints={
 '/api/tabu/cards':{path:resolve(root,'src/games/tabu/cards.csv'),header:'id,category,word,forbidden1,forbidden2,forbidden3,forbidden4,forbidden5,forbidden6,difficulty,region'},
 '/api/schaetzmeister/questions':{path:resolve(root,'src/games/schaetzmeister/questions.csv'),header:'id,category,question,reference_value,unit,difficulty,explanation,source,source_url,kind'}
};
function authorized(req){
 const supplied=req.headers.authorization?.replace(/^Bearer\\s+/i,'')||'';
 if(!token||!supplied)return false;
 return timingSafeEqual(createHash('sha256').update(supplied).digest(),createHash('sha256').update(token).digest());
}
function send(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(payload));}
function run(command,args){return new Promise((ok,fail)=>{const child=spawn(command,args,{cwd:root,stdio:'inherit'});child.on('error',fail);child.on('exit',code=>code===0?ok():fail(new Error(command+' exit '+code)));});}
const server=createServer(async(req,res)=>{
 if(req.method==='GET'&&req.url==='/api/health')return send(res,200,{ok:true});
 const endpoint=csvEndpoints[req.url];
 if(req.method==='GET'&&req.url==='/api/schaetzmeister/questions'){
  try{const csv=await readFile(csvEndpoints['/api/schaetzmeister/questions'].path,'utf8');res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Cache-Control':'no-store'});return res.end(csv);}
  catch{return send(res,404,{error:'Fragen-CSV nicht gefunden.'});}
 }
 if(req.method!=='PUT'||!endpoint)return send(res,404,{error:'Nicht gefunden.'});
 if(!authorized(req))return send(res,401,{error:'Kennwort falsch oder fehlt.'});
 try{
  let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>5*1024*1024)return send(res,413,{error:'CSV ist zu groß (maximal 5 MB).'});}
  const parsed=JSON.parse(body);const csv=parsed.csv;
  if(typeof csv!=='string')return send(res,400,{error:'CSV-Inhalt fehlt.'});
  const lines=csv.replace(/^\\uFEFF/,'').split(/\\r?\\n/).filter(x=>x.trim());
  if(lines.length<2||lines[0].replaceAll('"','')!==endpoint.header)return send(res,400,{error:'CSV-Kopfzeile oder Datensätze fehlen.'});
  await mkdir(dirname(endpoint.path),{recursive:true});
  const tmp=endpoint.path+'.tmp';await writeFile(tmp,csv.replace(/^\\uFEFF/,''),'utf8');await rename(tmp,endpoint.path);
  await run('npm',['run','build']);await mkdir(webRoot,{recursive:true});await run('rsync',['-a','--delete',root+'/dist/',webRoot+'/']);
  return send(res,200,{ok:true,message:'CSV gespeichert und Webgames neu veröffentlicht.'});
 }catch(error){console.error(error);return send(res,500,{error:'Speichern oder Neuaufbau fehlgeschlagen. Serverprotokoll prüfen.'});}
});
server.listen(port,'127.0.0.1',()=>console.log('Webgames API läuft auf 127.0.0.1:'+port));
