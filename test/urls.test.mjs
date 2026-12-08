import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'build-manifest.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'assets/site.js'),'utf8');
const decode=text=>text.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'");
const read=file=>fs.readFileSync(path.join(root,'dist',file),'utf8');

function runPage(file,location){
  const html=read(file);
  const links=[...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(match=>{
    const raw=decode(match[1]);return {getAttribute:()=>raw,href:new URL(raw,location.href).href};
  });
  const scriptSrc=html.match(/<script defer src="([^"]*site\.js)"/)[1];
  const noop=()=>{};
  const element={value:'auto',addEventListener:noop,setAttribute:noop,classList:{remove:noop,contains:()=>false,toggle:noop},querySelectorAll:()=>[]};
  const document={
    documentElement:{dataset:{preference:'auto'},scrollHeight:1000},
    getElementById:id=>['theme-preference','navegacao'].includes(id)?element:null,
    querySelector:selector=>selector==='script[src$="site.js"]'?{src:new URL(scriptSrc,location.href).href}:selector==='.menu-button'?element:selector==='.reading-progress'?{style:{}}:{content:''},
    querySelectorAll:selector=>selector==='a[href]'?links:[]
  };
  vm.runInNewContext(source,{document,location,URL,matchMedia:()=>({matches:false,addEventListener:noop}),addEventListener:noop,innerHeight:1000,scrollY:0});
  return links;
}

test('as páginas usam URLs canônicas sem extensão e relacionam a vila à ordem',()=>{
  for(const file of manifest.pages){
    if(file==='404.html')continue;
    const html=read(file);
    const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    assert.ok(!canonical.endsWith('.html'),file);
    assert.equal(new URL(canonical).pathname,file==='index.html'?'/':'/'+file.replace(/\.html$/,''));
  }
  assert.match(read('ordem.html'),/href="ordem\/vila-libertas"/);
  assert.match(read('ordem/vila-libertas.html'),/href="\.\.\/ordem"/);
  assert.doesNotMatch(read('ordem/vila-libertas.html'),/comunidade física/i);
});

test('a navegação aberta em arquivo no Firefox resolve para os HTML e originais existentes',()=>{
  for(const file of manifest.pages){
    // The error document is served at arbitrary HTTP paths, outside the local reading flow.
    if(file==='404.html')continue;
    const fileUrl=pathToFileURL(path.join(root,'dist',file));
    const links=runPage(file,{href:fileUrl.href,protocol:'file:',pathname:fileUrl.pathname});
    for(const link of links){
      const url=new URL(link.href);
      if(url.protocol!=='file:')continue;
      const destination=fileURLToPath(url);
      assert.ok(fs.existsSync(destination)&&fs.statSync(destination).isFile(),`${file} → ${url.pathname}`);
    }
  }
});

test('links antigos com extensão preservam parâmetros e âncoras ao encaminhar',()=>{
  for(const file of ['index.html','ordem.html','principios/autonomia.html','artigos/quando-uma-pessoa-passa-a-valer-menos.html']){
    let redirected;
    const url=new URL('https://via-libertas.surge.sh/'+file+'?origem=arquivo#leitura');
    runPage(file,{href:url.href,protocol:url.protocol,pathname:url.pathname,search:url.search,hash:url.hash,replace:target=>{redirected=target}});
    assert.equal(redirected,(file==='index.html'?'/':'/'+file.replace(/\.html$/,''))+'?origem=arquivo#leitura');
  }
});

test('a página 404 aponta para a raiz mesmo quando acessada em uma rota profunda',()=>{
  const url=new URL('https://via-libertas.surge.sh/caminho/que/nao/existe');
  const links=runPage('404.html',{href:url.href,protocol:url.protocol,pathname:url.pathname});
  assert.ok(links.some(link=>link.href==='https://via-libertas.surge.sh/'));
  assert.ok(links.some(link=>link.href==='https://via-libertas.surge.sh/artigos'));
});
