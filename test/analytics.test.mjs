import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read=file=>fs.readFileSync(new URL("../"+file,import.meta.url),"utf8");
const manifest=JSON.parse(read("build-manifest.json"));
const config=JSON.parse(read("site.config.json"));
const snippetScript="https://plausible.io/js/pa-Arekh82RLEDNc-v4B9ilE.js";

test("a análise usa somente Plausible e não oferece integração com Google",()=>{
  assert.equal(Object.hasOwn(config.analytics,"measurementId"),false);
  assert.equal(fs.existsSync(new URL("../dist/assets/analytics.js",import.meta.url)),false);
  for(const file of manifest.pages){
    assert.doesNotMatch(read("dist/"+file),/googletagmanager\.com|google-analytics\.com|analyticsMeasurementId|id="analytics-settings"|src="[^\"]*analytics\.js/i,file);
  }
  assert.doesNotMatch(read("content/paginas/privacidade.json"),/Google Analytics/);
});

test("o snippet do Plausible está uma única vez no head das páginas reais",()=>{
  assert.equal(config.analytics.plausibleScript,snippetScript);
  for(const file of manifest.pages){
    if(Object.hasOwn(manifest.redirects||{},file.replace(/\.html$/,"")))continue;
    const html=read("dist/"+file);
    const head=html.match(/<head>([\s\S]*?)<\/head>/)[1];
    assert.equal(html.split(snippetScript).length-1,1,file);
    assert.ok(head.includes('<script async src="'+snippetScript+'"></script>'),file);
    assert.equal((head.match(/plausible\.init\(\)/g)||[]).length,1,file);
  }
});

test("a inicialização fornecida mantém a fila antes do carregamento assíncrono",()=>{
  const head=read("dist/index.html").match(/<head>([\s\S]*?)<\/head>/)[1];
  const inline=[...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(match=>match[1].includes("plausible.init"))[1];
  const context={};context.window=context;
  vm.runInNewContext(inline,context);
  assert.equal(typeof context.plausible,"function");
  assert.deepEqual(Object.keys(context.plausible.o),[]);
  context.plausible("Example");
  assert.equal(context.plausible.q.length,1);
  assert.equal(context.plausible.q[0][0],"Example");
});

test("a página de cláusulas indica redação não definitiva e se vincula ao manifesto",()=>{
  const page=JSON.parse(read("content/paginas/manifesto-clausulas-imutaveis.json"));
  assert.equal(page.slug,"manifesto/clausulas-imutaveis");
  assert.match(page.kicker,/Cláusulas imutáveis/);
  assert.match(page.sections[0].quote,/não é a redação definitiva/);
  assert.doesNotMatch(JSON.stringify(page),/minuta|proposta para revisão|ainda não foi adotada/i);
  const html=read("dist/manifesto/clausulas-imutaveis.html");
  assert.match(html,/<a href="\.\.\/manifesto">Manifesto<\/a>/);
  for(const file of ["manifesto.html","movimento.html","governanca.html","principios/conhecimento.html"]){
    const main=read("dist/"+file).match(/<main id="conteudo"[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.match(main,/cláusulas imutáveis|cláusulas pétreas/i,file);
  }
});
