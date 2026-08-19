// Merca Casa V22 - servidor sin dependencias externas.
// Guarda usuarios, sesiones, códigos de recuperación y datos de la app
// en mercacasa-db.json para que npm install NO sea necesario.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = require('url');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DB_FILE = process.env.DB_PATH || path.join(ROOT, 'mercacasa-db.json');

function loadDB(){
  try { return JSON.parse(fs.readFileSync(DB_FILE,'utf8')); }
  catch { return {users:[],sessions:[],recoveryCodes:[],userData:{}}; }
}
let db = loadDB();
function saveDB(){
  const tmp=DB_FILE+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(db,null,2),'utf8');
  fs.renameSync(tmp,DB_FILE);
}
function id(prefix='id'){return prefix+'_'+crypto.randomBytes(10).toString('hex');}
function normalize(v){return String(v||'').trim().toLowerCase();}
function hashPassword(p){return crypto.createHash('sha256').update(String(p)).digest('hex');}
function token(){return crypto.randomBytes(32).toString('hex');}
function recoveryCode(){
  const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let out=''; for(let i=0;i<8;i++) out+=chars[crypto.randomInt(chars.length)]; return out;
}
function publicUser(u){return {id:u.id,username:u.username,email:u.email,createdAt:u.createdAt};}
function send(res,status,data,headers={}){
  const body=JSON.stringify(data);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});
  res.end(body);
}
function parseBody(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>200000) req.destroy();});req.on('end',()=>{try{resolve(s?JSON.parse(s):{});}catch(e){reject(e);}});req.on('error',reject);});}
function authUser(req){
  const h=String(req.headers.authorization||''); if(!h.startsWith('Bearer ')) return null;
  const t=h.slice(7).trim(); const s=db.sessions.find(x=>x.token===t && x.expiresAt>Date.now());
  return s ? db.users.find(u=>u.id===s.userId)||null : null;
}
function cleanup(){
  const now=Date.now(); db.sessions=db.sessions.filter(s=>s.expiresAt>now); db.recoveryCodes=db.recoveryCodes.filter(c=>c.expiresAt>now && !c.used); saveDB();
}
setInterval(cleanup, 10*60*1000).unref();

const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json'};
function serveStatic(req,res){
  const parsed=url.parse(req.url); let pathname=decodeURIComponent(parsed.pathname||'/');
  if(pathname==='/') pathname='/index.html';
  const file=path.normalize(path.join(ROOT,pathname));
  if(!file.startsWith(ROOT)) return send(res,403,{error:'Acceso denegado'});
  fs.stat(file,(err,st)=>{
    if(err||!st.isFile()) return send(res,404,{error:'Archivo no encontrado'});
    const ext=path.extname(file).toLowerCase();
    res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Cache-Control':'no-cache'});
    fs.createReadStream(file).pipe(res);
  });
}

const server=http.createServer(async(req,res)=>{
  try{
    const pathname=url.parse(req.url).pathname;
    if(pathname.startsWith('/api/')){
      const body=['POST','PUT','PATCH'].includes(req.method)?await parseBody(req):{};
      // health
      if(pathname==='/api/health' && req.method==='GET') return send(res,200,{ok:true,database:DB_FILE});
      // register
      if(pathname==='/api/auth/register' && req.method==='POST'){
        const username=String(body.username||'').trim(), email=normalize(body.email), password=String(body.password||'');
        if(username.length<2) return send(res,400,{error:'El usuario debe tener al menos 2 caracteres.'});
        if(!/^\S+@\S+\.\S+$/.test(email)) return send(res,400,{error:'Escribe un correo electrónico válido.'});
        if(password.length<6) return send(res,400,{error:'La contraseña debe tener al menos 6 caracteres.'});
        if(db.users.some(u=>normalize(u.username)===normalize(username))) return send(res,409,{error:'Este nombre de usuario ya está registrado.'});
        if(db.users.some(u=>normalize(u.email)===email)) return send(res,409,{error:'Este correo ya está registrado.'});
        const u={id:id('usr'),username,email,passwordHash:hashPassword(password),createdAt:new Date().toISOString()}; db.users.push(u);
        const t=token(); db.sessions.push({token:t,userId:u.id,expiresAt:Date.now()+30*86400000}); saveDB();
        return send(res,200,{ok:true,user:publicUser(u),token:t});
      }
      // login
      if(pathname==='/api/auth/login' && req.method==='POST'){
        const who=normalize(body.user), password=String(body.password||'');
        const u=db.users.find(x=>normalize(x.username)===who || normalize(x.email)===who);
        if(!u || u.passwordHash!==hashPassword(password)) return send(res,401,{error:'El usuario, correo o contraseña no son correctos.'});
        const t=token(); db.sessions.push({token:t,userId:u.id,expiresAt:Date.now()+30*86400000}); saveDB();
        return send(res,200,{ok:true,user:publicUser(u),token:t});
      }
      // recovery: visible local code, no email required
      if(pathname==='/api/auth/recovery/request' && req.method==='POST'){
        const username=String(body.username||'').trim(); const u=db.users.find(x=>normalize(x.username)===normalize(username));
        if(!u) return send(res,404,{error:'No encontramos una cuenta con ese nombre de usuario.'});
        const code=recoveryCode(); db.recoveryCodes=db.recoveryCodes.filter(x=>x.userId!==u.id && !x.used); db.recoveryCodes.push({id:id('rc'),userId:u.id,code,expiresAt:Date.now()+10*60*1000,used:false,createdAt:Date.now()}); saveDB();
        return send(res,200,{ok:true,userId:u.id,code,expiresInSeconds:600});
      }
      if(pathname==='/api/auth/recovery/reset' && req.method==='POST'){
        const username=String(body.username||'').trim(), code=String(body.code||''), password=String(body.password||'');
        if(password.length<6) return send(res,400,{error:'La nueva contraseña debe tener al menos 6 caracteres.'});
        const u=db.users.find(x=>normalize(x.username)===normalize(username));
        const rc=db.recoveryCodes.find(x=>u && x.userId===u.id && !x.used && x.expiresAt>Date.now() && x.code.toUpperCase()===code.toUpperCase());
        if(!u || !rc) return send(res,400,{error:'El código no es válido o ya venció.'});
        u.passwordHash=hashPassword(password); rc.used=true; db.sessions=db.sessions.filter(s=>s.userId!==u.id); saveDB();
        return send(res,200,{ok:true});
      }
      if(pathname==='/api/auth/logout' && req.method==='POST'){
        const h=String(req.headers.authorization||''); const t=h.startsWith('Bearer ')?h.slice(7).trim():''; db.sessions=db.sessions.filter(s=>s.token!==t); saveDB(); return send(res,200,{ok:true});
      }
      if(pathname==='/api/data' && (req.method==='GET'||req.method==='PUT')){
        const u=authUser(req); if(!u) return send(res,401,{error:'La sesión no es válida o ha vencido.'});
        if(req.method==='GET') return send(res,200,{ok:true,data:db.userData[u.id]||null,updatedAt:db.userData[u.id]?.updatedAt||null});
        const incoming=body||{}; const safe={items:Array.isArray(incoming.items)?incoming.items:[],categories:incoming.categories&&typeof incoming.categories==='object'?incoming.categories:{},savedLists:Array.isArray(incoming.savedLists)?incoming.savedLists:[],budget:Number(incoming.budget||0),updatedAt:new Date().toISOString()};
        db.userData[u.id]=safe; saveDB(); return send(res,200,{ok:true,updatedAt:safe.updatedAt});
      }
      return send(res,404,{error:'Ruta API no encontrada'});
    }
    serveStatic(req,res);
  }catch(e){ console.error(e); send(res,500,{error:'Error interno del servidor.'}); }
});
server.listen(PORT,()=>console.log(`\nMerca Casa listo en http://localhost:${PORT}\nBase de datos: ${DB_FILE}\nNo necesitas npm install.\n`));
