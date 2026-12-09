import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read=file=>fs.readFileSync(new URL("../"+file,import.meta.url),"utf8");
const manifest=JSON.parse(read("build-manifest.json"));
const decode=text=>text.replaceAll("&amp;","&").replaceAll("&quot;",'"').replaceAll("&#39;","\u0027");
const publicFiles=manifest.pages.filter(file=>file!=="404.html"&&!Object.hasOwn(manifest.redirects||{},file.replace(/\.html$/,"")));

test("o menu reúne páginas públicas e o Acervo sem listar posts individuais",()=>{
  const expected=publicFiles.filter(file=>!file.startsWith('artigos/')).map(file=>file==="index.html"?"/":"/"+file.replace(/\.html$/,"")).sort();
  for(const file of publicFiles){
    const html=read("dist/"+file);
    const header=html.match(/<header class="header">([\s\S]*?)<\/header>/)[1];
    const menu=header.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.match(menu,/^<a class="nav-home"[^>]*>Home<\/a>/,file);
    const links=[...menu.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(match=>new URL(decode(match[1]),"https://vialibertas.com.br/"+file).pathname);
    assert.deepEqual(links.sort(),expected,file);
    assert.equal((menu.match(/<details class="nav-group/g)||[]).length,4);
    const current=[...menu.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*aria-current="page"/g)];
    assert.equal(current.length,file.startsWith("artigos/")?0:1,file);
    if(current.length)assert.equal(new URL(decode(current[0][1]),"https://vialibertas.com.br/"+file).pathname,file==="index.html"?"/":"/"+file.replace(/\.html$/,""));
    if(file.startsWith("artigos/"))assert.match(menu,/<a class="nav-direct is-current"[^>]*>Acervo<\/a>/);
    assert.match(menu,/nav-panel-projetos/);
    assert.match(html,/aria-label="Redes e comunidade"/);
    assert.ok(html.includes('href="https://discord.gg/tvvbXrevuj"'));
    assert.ok(html.includes('href="https://t.me/+dhfRbL3TXVpiMDRh"'));
  }
});

test("o acervo de memórias reúne as páginas e os caminhos de retorno",()=>{
  const hub=read("dist/memorias.html").match(/<main id="conteudo"[^>]*>([\s\S]*?)<\/main>/)[1];
  for(const slug of ["giovanni-di-giovanni","fabiane-maria-de-jesus","antonio-oliveira-coimbra"]){
    assert.ok(hub.includes('href="memoria/'+slug+'"'));
    assert.match(read("dist/memoria/"+slug+".html"),/<a href="\.\.\/memorias">Memórias<\/a>/);
  }
  assert.match(read("dist/sitemap.xml"),/<loc>https:\/\/vialibertas.com.br\/memorias<\/loc>/);
  assert.doesNotMatch(hub,/<(?:img|video|iframe)\b/i);
});

function harness(){
  let focused=null;
  const node=(children=[])=>{
    const events=new Map(),classes=new Set();
    const element={children,attributes:{},style:{},hidden:true,value:"auto",
      addEventListener(type,callback){if(!events.has(type))events.set(type,[]);events.get(type).push(callback)},
      emit(type,event={}){for(const callback of events.get(type)||[])callback(event)},
      setAttribute(name,value){this.attributes[name]=value},
      contains(target){return target===this||children.some(child=>child.contains(target))},
      focus(){focused=this},
      classList:{contains:name=>classes.has(name),remove:name=>classes.delete(name),toggle(name,enabled){if(enabled)classes.add(name);else classes.delete(name)}}
    };
    return element;
  };
  const groups=[0,1].map(()=>{const summary=node(),link=node(),group=node([summary,link]);let open=false;Object.defineProperty(group,"open",{get:()=>open,set:value=>{if(open===value)return;open=value;group.emit("toggle")}});group.querySelector=()=>summary;group.summary=summary;group.link=link;return group});
  const cta=node(),menu=node(),nav=node([...groups,cta]);
  nav.querySelectorAll=selector=>selector===".nav-group"?groups:selector==="a"?[...groups.map(group=>group.link),cta]:[];
  const preference=node(),progress=node(),global=node(),media=new Map();
  const document={documentElement:{dataset:{preference:"auto"},scrollHeight:1000},getElementById:id=>id==="theme-preference"?preference:id==="navegacao"?nav:null,querySelector:selector=>selector===".menu-button"?menu:selector===".reading-progress"?progress:{content:""}};
  const matchMedia=query=>{if(!media.has(query))media.set(query,Object.assign(node(),{matches:false}));return media.get(query)};
  vm.runInNewContext(read("assets/site.js"),{document,location:{protocol:"https:",pathname:"/"},matchMedia,addEventListener:global.addEventListener.bind(global),innerHeight:1000,scrollY:0});
  return {groups,menu,nav,cta,global,media,get focused(){return focused}};
}

test("os dropdowns fecham os demais, preservam o foco interno e respondem a Escape",()=>{
  const h=harness();h.menu.emit("click");
  assert.equal(h.menu.attributes["aria-expanded"],"true");
  assert.equal(h.nav.attributes["data-enhanced"],"true");
  assert.equal(h.menu.hidden,false);
  h.groups[0].open=true;h.groups[1].open=true;
  assert.equal(h.groups[0].open,false);
  h.groups[1].emit("focusout",{relatedTarget:h.groups[1].link});
  assert.equal(h.groups[1].open,true);
  h.global.emit("keydown",{key:"Escape",preventDefault(){}});
  assert.equal(h.groups[1].open,false);assert.equal(h.focused,h.groups[1].summary);
  assert.equal(h.menu.attributes["aria-expanded"],"true");
  h.global.emit("keydown",{key:"Escape",preventDefault(){}});
  assert.equal(h.menu.attributes["aria-expanded"],"false");assert.equal(h.focused,h.menu);
});

test("o menu fecha ao sair de um grupo, clicar fora, seguir um link ou mudar para desktop",()=>{
  const h=harness();h.menu.emit("click");h.groups[0].open=true;
  h.groups[0].emit("focusout",{relatedTarget:h.groups[1].summary});
  assert.equal(h.groups[0].open,false);
  h.groups[1].open=true;h.global.emit("click",{target:{}});
  assert.equal(h.menu.attributes["aria-expanded"],"false");assert.equal(h.groups[1].open,false);
  h.menu.emit("click");h.groups[0].open=true;h.cta.emit("click");
  assert.equal(h.menu.attributes["aria-expanded"],"false");assert.equal(h.groups[0].open,false);
  h.menu.emit("click");h.groups[0].open=true;h.media.get("(min-width: 1151px)").emit("change",{matches:true});
  assert.equal(h.menu.attributes["aria-expanded"],"false");assert.equal(h.groups[0].open,false);
});
