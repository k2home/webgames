import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir, access, open, rmdir } from 'node:fs/promises';
import { createHash, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';

const root=resolve(process.env.WEBGAMES_DIR||'/opt/webgames');
const webRoot=resolve(process.env.WEBGAMES_WEB_ROOT||'/var/www/webgames');
const token=process.env.WEBGAMES_ADMIN_TOKEN||'';
const port=Number(process.env.WEBGAMES_API_PORT||3001);
const updateLock='/run/webgames-update.lock';
const updateLog='/var/log/webgames-update.log';
const csvEndpoints={
 '/api/tabu/cards':{path:resolve(root,'src/games/tabu/cards.csv'),header:'id,category,word,forbidden1,forbidden2,forbidden3,forbidden4,forbidden5,forbidden6,difficulty,region'},
 '/api/schaetzmeister/questions':{path:resolve(root,'src/games/schaetzmeister/questions.csv'),header:'id,category,question,reference_value,unit,difficulty,explanation,source,source_url,kind'}
};
function authorized(req){
 const supplied=req.headers.authorization?.replace(/^Bearer\s+/i,'')||'';
 if(!token||!supplied)return false;
 return timingSafeEqual(createHash('sha256').update(supplied).digest(),createHash('sha256').update(token).digest());
}
function send(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(payload));}
function run(command,args){return new Promise((ok,fail)=>{const child=spawn(command,args,{cwd:root,stdio:'inherit'});child.on('error',fail);child.on('exit',code=>code===0?ok():fail(new Error(command+' exit '+code)));});}
function capture(command,args,timeout=15000){return new Promise((ok,fail)=>{const child=spawn(command,args,{cwd:root,stdio:['ignore','pipe','pipe']});let out='';let err='';const timer=setTimeout(()=>{child.kill('SIGKILL');fail(new Error('Timeout: '+command));},timeout);child.stdout.on('data',x=>out+=x);child.stderr.on('data',x=>err+=x);child.on('error',e=>{clearTimeout(timer);fail(e);});child.on('exit',code=>{clearTimeout(timer);code===0?ok(out.trim()):fail(new Error(err||command+' exit '+code));});});}
async function exists(path){try{await access(path);return true;}catch{return false;}}
const server=createServer(async(req,res)=>{
 if(req.method==='GET'&&req.url==='/api/health')return send(res,200,{ok:true});
 if((req.method==='GET'&&req.url==='/api/update/status')||(req.method==='POST'&&req.url==='/api/update')){
  if(!authorized(req))return send(res,401,{error:'Server-Kennwort falsch oder fehlt.'});
  if(req.method==='GET'){
   try{
    const [localCommit,remoteLine]=await Promise.all([
     capture('git',['rev-parse','HEAD']),
     capture('git',['ls-remote','origin','refs/heads/main'])
    ]);
    const remoteCommit=remoteLine.split(/\s+/)[0]||'';
    const updating=await exists(updateLock);
    let lastLog='';
    try{const log=await readFile(updateLog,'utf8');lastLog=log.slice(-3500);}catch{}
    return send(res,200,{ok:true,branch:'main',localCommit,remoteCommit,updateAvailable:Boolean(remoteCommit&&remoteCommit!==localCommit),updating,lastLog});
   }catch(error){console.error(error);return send(res,502,{error:'GitHub-Stand konnte nicht ermittelt werden. Serverprotokoll prüfen.'});}
  }
  try{
   await mkdir(updateLock);
   const logHandle=await open(updateLog,'a',0o600);
   await logHandle.writeFile('\n\n===== Web-Update gestartet: '+new Date().toISOString()+' =====\n');
   const child=spawn('bash',[resolve(root,'update.sh'),'--skip-dependencies','--from-web'],{cwd:root,detached:true,stdio:['ignore',logHandle.fd,logHandle.fd]});
   child.once('error',async error=>{console.error(error);try{await logHandle.close();}catch{};try{await rmdir(updateLock);}catch{};if(!res.headersSent)send(res,500,{error:'Update-Prozess konnte nicht gestartet werden.'});});
   child.once('spawn',async()=>{await logHandle.close();send(res,202,{ok:true,accepted:true,message:'Update wurde gestartet. Die Seite wird nach erfolgreichem Build automatisch aktualisiert.'});child.unref();});
   return;
  }catch(error){try{await rmdir(updateLock);}catch{};console.error(error);return send(res,500,{error:'Update konnte nicht gestartet werden.'});}
 }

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
