import {accessibilityErrors} from './accessibility.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'build-manifest.json'),'utf8'));
const errors=accessibilityErrors(dist,manifest);
const decode=text=>text.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'");
const normalized=text=>decode(text.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
for(const file of manifest.pages){
  const absolute=path.join(dist,file);const html=fs.readFileSync(absolute,'utf8');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(item=>item[1]);
  if(ids.some((id,index)=>ids.indexOf(id)!==index))errors.push(file+': IDs duplicados');
  if((html.match(/<h1(?:\s|>)/g)||[]).length!==1)errors.push(file+': esperado um título principal');
  if(!html.includes('lang="pt-BR"'))errors.push(file+': idioma ausente');
  for(const match of html.matchAll(/(?:aria-labelledby|aria-controls|\bfor)="([^"]+)"/g))for(const id of match[1].split(/\s+/))if(!ids.includes(id))errors.push(file+': referência de acessibilidade ausente '+id);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const target=decode(match[1]);if(/^(https?:|mailto:|data:)/i.test(target))continue;
    const [pathname,hash]=target.split('#');
    if(!pathname){if(hash&&!ids.includes(hash))errors.push(file+': âncora ausente '+hash);continue;}
    const resolved=path.resolve(pathname.startsWith('/')?dist:path.dirname(absolute),pathname.split('?')[0].replace(/^\//,''));
    const candidate=pathname.endsWith('/')?path.join(resolved,'index.html'):path.extname(resolved)?resolved:resolved+'.html';
    if(!candidate.startsWith(dist+path.sep)||!fs.existsSync(candidate))errors.push(file+': caminho ausente '+target);
    if(/\.html(?:[?#]|$)/.test(target))errors.push(file+': link público ainda inclui extensão '+target);
  }
  for(const match of html.matchAll(/<script(?![^>]*\btype="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
  for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);
  if(/Tenho um convite/.test(html))errors.push(file+': CTA antigo');
  if(html.includes('As mensagens são encaminhadas para'))errors.push(file+': aviso do formulário removido pelo usuário reapareceu');
  if(!file.startsWith('artigos/')&&/libertarian|libertári|esquerda|anarquismo|consentimento sexual/i.test(html))errors.push(file+': rótulo ou tema excluído');
}
for(const item of manifest.originals){
  const source=item.source?fs.readFileSync(path.join(root,'content',item.source),'utf8'):JSON.parse(fs.readFileSync(path.join(root,'content',item.sourceEntry),'utf8')).originalText;
  const copied=fs.readFileSync(path.join(dist,'artigos/originais',item.slug+'.txt'),'utf8');
  if(source!==copied)errors.push(item.slug+': cópia do original alterada');
  if(crypto.createHash('sha256').update(source).digest('hex')!==item.sha256)errors.push(item.slug+': hash do original divergente');
  const html=fs.readFileSync(path.join(dist,'artigos',item.slug+'.html'),'utf8');
  const original=html.match(/<div class="original-copy"[^>]*>([\s\S]*?)<\/div>/);
  if(!original||normalized(original[1])!==source.replace(/\s+/g,' ').trim())errors.push(item.slug+': texto renderizado diverge do original');
  if(html.indexOf('Resumo de IA')>html.indexOf('id="texto-original"'))errors.push(item.slug+': resumo deve vir antes do original');
}
const css=['site.css','sanctum.css','aurora.css','interiors.css'].map(file=>fs.readFileSync(path.join(dist,'assets',file),'utf8')).join('\n');
for(const match of css.matchAll(/font(?:-size)?\s*:\s*(\d+(?:\.\d+)?)px/g))if(Number(match[1])<12)errors.push('Fonte abaixo de 12px: '+match[0]);
for(const file of ['site.js','motion.js'])new vm.Script(fs.readFileSync(path.join(dist,'assets',file),'utf8'));
const contactHtml=fs.readFileSync(path.join(dist,'participar.html'),'utf8');
for(const id of ['contact-city','contact-country'])if(!new RegExp('<input[^>]*id="'+id+'"[^>]*required').test(contactHtml))errors.push('Campo obrigatório ausente: '+id);
const orderHtml=fs.readFileSync(path.join(dist,'movimento.html'),'utf8');
if(orderHtml.includes('Não existe promessa de superioridade'))errors.push('Trecho removido da ordem reapareceu');
if(!orderHtml.includes('O movimento possui liderança'))errors.push('Liderança não apresentada');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log(`OK: ${manifest.pages.length} páginas, links e âncoras locais, JavaScript, metadados, verificações estáticas de acessibilidade e preservação integral do artigo original.`);
