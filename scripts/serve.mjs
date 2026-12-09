import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const redirects=JSON.parse(fs.readFileSync(path.join(root,'../build-manifest.json'),'utf8')).redirects||{};
const port=Number(process.env.PORT||4178);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return;}
  const legacy=pathname.replace(/^\/+|\/+$/g,'').replace(/\.html$/,'');
  if(Object.hasOwn(redirects,legacy)){res.writeHead(308,{Location:'/'+redirects[legacy]+new URL(req.url,'http://localhost').search});res.end();return;}
  let candidate=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!candidate.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  if(pathname.endsWith('/')&&pathname!=='/'&&fs.existsSync(candidate.replace(/[/\\]index\.html$/,'.html'))){res.writeHead(308,{Location:pathname.slice(0,-1)+new URL(req.url,'http://localhost').search});res.end();return;}
  if(!path.extname(candidate)&&fs.existsSync(candidate+'.html'))candidate+='.html';
  if(fs.existsSync(candidate)&&fs.statSync(candidate).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(candidate)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(candidate).pipe(res);return;}
  res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(path.join(root,'404.html')).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
