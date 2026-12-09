import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {accessibilityErrors,contrastPairs,contrast} from "../scripts/accessibility.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const main=file=>read("dist/"+file).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
test("cada princípio tem ilustração própria e título acessível no índice e na página",()=>{
  const principles=JSON.parse(read("content/principles.json")),hub=main("principios.html");
  assert.equal(principles.length,10);
  for(const [index,item] of principles.entries()){
    assert.ok(hub.includes('principle-art-'+index+'" aria-hidden="true"'));
    assert.ok(hub.includes("<h2>"+item.title+"</h2>"));
    assert.ok(main(item.slug+".html").includes('principle-art-'+index+'" aria-hidden="true"'));
  }
  const png=fs.readFileSync(path.join(root,"assets/principles-sheet.png"));
  assert.equal(png.readUInt32BE(16),1024);assert.equal(png.readUInt32BE(20),1536);
});
test("o VNES usa o mesmo símbolo original na home, em Projetos e na página do projeto",()=>{
  for(const file of ["index.html","projetos.html","projetos/vnes.html"])assert.match(main(file),/vnes-symbol\.svg/);
  const symbol=read("assets/vnes-symbol.svg");
  assert.match(symbol,/viewBox="0 0 40 40"/);
  assert.ok(symbol.includes('M11 18c4 7 13 7 17 0'));
  assert.ok(symbol.includes('M5 9h22a8 8'));
});
test("a memória de Fabiane tem cronologia, referências por seção e identificação no menu e no mapa",()=>{
  const page=JSON.parse(read("content/paginas/memoria-fabiane-maria-de-jesus.json"));
  const html=main("memoria/fabiane-maria-de-jesus.html");
  assert.equal(page.sources.length,7);
  assert.equal(page.timeline.length,4);
  assert.ok(page.sections.flatMap(s=>s.paragraphs).join(" ").split(/\s+/).length>1400);
  assert.match(html,/id="cronologia"/);assert.match(html,/id="fontes"/);
  assert.doesNotMatch(html,/<(?:img|video|iframe)\b/i);
  for(const section of page.sections)for(const index of section.references||[])assert.ok(index>=1&&index<=page.sources.length);
  for(const [index,source] of page.sources.entries()){assert.ok(html.includes('id="fonte-'+(index+1)+'"'));assert.ok(html.includes(source.url.replaceAll("&","&amp;")))}
  for(const file of ["memorias.html","paginas.html","index.html"])assert.match(read("dist/"+file),/memoria\/fabiane-maria-de-jesus/);
  assert.match(html,/não haveria pessoa certa para ser entregue àquela tortura/);
  assert.match(html,/não descrevem, por si, a situação prisional atual/i);
});
test("todas as páginas passam nos controles estáticos e nas combinações de contraste verificadas",()=>{
  const manifest=JSON.parse(read("build-manifest.json"));
  assert.deepEqual(accessibilityErrors(path.join(root,"dist"),manifest),[]);
  for(const pair of contrastPairs())assert.ok(contrast(pair.foreground,pair.background)>=pair.minimum,pair.label);
  assert.match(read("assets/interiors.css"),/@view-transition\s*\{\s*navigation:auto/);
  assert.match(read("assets/interiors.css"),/prefers-reduced-motion:reduce/);
  assert.match(read("assets/interiors.css"),/forced-colors:active/);
});
