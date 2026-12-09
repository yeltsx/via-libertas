import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read=file=>fs.readFileSync(new URL("../"+file,import.meta.url),"utf8");
const main=file=>read("dist/"+file).match(/<main id="conteudo"[^>]*>([\s\S]*?)<\/main>/)[1];
const manifest=JSON.parse(read("build-manifest.json"));
const decode=text=>text.replaceAll("&amp;","&").replaceAll("&quot;",'"').replaceAll("&#39;","'");
test("o sitemap visual contém cada página e artigo uma vez, organizados por assunto",()=>{
  const html=main("paginas.html");
  const targets=[...html.matchAll(/<a class="catalog-link"[^>]*href="([^"]+)"/g)].map(m=>new URL(decode(m[1]),"https://vialibertas.com.br/paginas.html").pathname).sort();
  const expected=manifest.pages.filter(file=>!["404.html","paginas.html"].includes(file)&&!Object.hasOwn(manifest.redirects,file.replace(/\.html$/,""))).map(file=>file==="index.html"?"/":"/"+file.replace(/\.html$/,"")).sort();
  assert.deepEqual(targets,expected);
  assert.match(html,/id="catalog-search"/);
  assert.match(html,/id="catalog-count" role="status" aria-live="polite"/);
  for(const group of ["movimento","principios","memorias","projetos","acervo"])assert.match(html,new RegExp('id="mapa-'+group+'"'));
});
test("a home destaca Giovanni, projetos, comunidade e diversidade sem a lista de posts",()=>{
  const home=main("index.html");
  assert.match(home,/class="wrap home-paths"/);
  assert.match(home,/href="memoria\/giovanni-di-giovanni"/);
  assert.match(home,/href="memorias">Outras memórias/);
  assert.doesNotMatch(home,/memory-note|article-grid|Antônio Oliveira Coimbra/);
  assert.match(home,/Você Não Está Sozinho\./);
  assert.match(home,/href="projetos\/vnes"/);
  assert.match(home,/https:\/\/vnes.com.br\//);
  assert.match(home,/https:\/\/discord.gg\/tvvbXrevuj/);
  assert.match(home,/https:\/\/t.me\/\+dhfRbL3TXVpiMDRh/);
  assert.match(home,/Identidade, origem, raça, deficiência, neurodivergência e condição econômica não decidem quem merece voz\./);
  for(const file of ["projetos.html","projetos/vnes.html"])assert.match(main(file),/VNES/);
  assert.match(read("dist/projetos/vnes.html"),/<a href="\.\.\/projetos">Projetos<\/a>/);
});
function harness({reduced=false,saved=null,blocked=false,io=true,catalog=false}={}){
  const events=new Map(),storage=new Map(saved?[["via-libertas-motion",saved]]:[]);
  const node=(search="",top=1500)=>{
    const listeners=new Map(),classes=new Set();
    return {dataset:{search},hidden:false,disabled:false,textContent:"",value:"",attributes:{},
      addEventListener:(type,fn)=>listeners.set(type,fn),emit:(type,event={})=>listeners.get(type)?.(event),
      setAttribute(name,value){this.attributes[name]=value},
      getBoundingClientRect:()=>({top}),
      classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name)},
      closest(){return this.classList.contains("reveal-pending")?this:null}
    };
  };
  const target=node(),toggle=node(),headerToggle=node(),search=node(),count=node(),empty=node(),jumps=node();
  const items=[node("Giovanni di Giovanni Florença memória"),node("VNES apoio emocional escuta")];
  const groups=items.map(item=>Object.assign(node(),{querySelectorAll:()=>[item]}));
  let mediaListener,observerCallback,disconnects=0;
  const observed=new Set();
  const preference={matches:reduced,addEventListener:(type,fn)=>mediaListener=fn};
  const root={dataset:{}};
  const document={
    documentElement:root,
    getElementById:id=>({"motion-toggle":toggle,"motion-toggle-header":headerToggle,...(catalog?{"catalog-search":search,"catalog-count":count,"catalog-empty":empty}:{})}[id]||null),
    querySelector:()=>jumps,
    querySelectorAll:selector=>selector==="[data-catalog-group]"?groups:selector==="[data-catalog-item]"?items:[target],
    addEventListener:(type,fn)=>events.set(type,fn)
  };
  const context={document,matchMedia:()=>preference,innerHeight:1000,
    localStorage:{getItem:key=>{if(blocked)throw Error("blocked");return storage.get(key)},setItem:(key,value)=>{if(blocked)throw Error("blocked");storage.set(key,value)}},
    addEventListener:(type,fn)=>events.set(type,fn)
  };
  if(io)context.IntersectionObserver=class{
    constructor(callback){observerCallback=callback}
    observe(element){observed.add(element)}
    unobserve(element){observed.delete(element)}
    disconnect(){observed.clear();disconnects++}
  };
  vm.runInNewContext(read("assets/motion.js"),context);
  return {root,target,toggle,headerToggle,storage,items,groups,search,count,empty,jumps,observed,
    intersect(){observerCallback([{target,isIntersecting:true}])},
    system(value){preference.matches=value;mediaListener()},
    event:(type,event={})=>events.get(type)?.(event),
    get disconnects(){return disconnects}
  };
}
test("movimento respeita o dispositivo e a pausa persistida, sem depender do armazenamento",()=>{
  const h=harness({saved:"paused"});
  assert.equal(h.root.dataset.motion,"reduced");
  assert.equal(h.toggle.attributes["aria-pressed"],"true");
  assert.equal(h.target.classList.contains("reveal-pending"),false);
  h.headerToggle.emit("click");
  assert.equal(h.toggle.attributes["aria-pressed"],"false");
  assert.equal(h.root.dataset.motion,"full");
  assert.equal(h.storage.get("via-libertas-motion"),"full");
  h.system(true);
  assert.equal(h.toggle.disabled,true);
  assert.equal(h.root.dataset.motion,"reduced");
  h.system(false);
  assert.equal(h.toggle.disabled,false);
  assert.equal(h.root.dataset.motion,"full");
  const blocked=harness({blocked:true,reduced:true});
  assert.equal(blocked.root.dataset.motion,"reduced");
  assert.equal(blocked.target.classList.contains("reveal-pending"),false);
  assert.equal(harness({io:false}).target.classList.contains("reveal-pending"),false);
});
test("conteúdo aparece ao entrar na tela, receber foco ou retornar pelo histórico",()=>{
  const h=harness();
  assert.equal(h.target.classList.contains("reveal-pending"),true);
  h.event("pageshow",{persisted:false});
  assert.equal(h.target.classList.contains("reveal-pending"),true);
  h.intersect();
  assert.equal(h.target.classList.contains("reveal-pending"),false);
  assert.equal(h.observed.size,0);
  h.target.classList.add("reveal-pending");h.event("focusin",{target:h.target});
  assert.equal(h.target.classList.contains("reveal-pending"),false);
  h.target.classList.add("reveal-pending");h.event("pageshow",{persisted:true});
  assert.equal(h.target.classList.contains("reveal-pending"),false);
});
test("a busca ignora acentos, combina termos e recupera o mapa ao limpar",()=>{
  const h=harness({catalog:true});
  h.search.value="florenca memoria";h.search.emit("input");
  assert.equal(h.items[0].hidden,false);assert.equal(h.items[1].hidden,true);
  assert.equal(h.groups[1].hidden,true);assert.equal(h.count.textContent,"1 caminho encontrado");
  assert.equal(h.empty.hidden,true);assert.equal(h.jumps.hidden,true);
  h.search.value="não existe";h.search.emit("input");
  assert.equal(h.empty.hidden,false);assert.equal(h.count.textContent,"0 caminhos encontrados");
  h.search.value="";h.search.emit("input");
  assert.equal(h.count.textContent,"2 caminhos para explorar");
  assert.ok(h.items.every(item=>!item.hidden));assert.ok(h.groups.every(group=>!group.hidden));
  assert.equal(h.empty.hidden,true);assert.equal(h.jumps.hidden,false);
});
