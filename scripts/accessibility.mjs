import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
// Static checks complement keyboard and assistive technology review; they are not a WCAG certification.
// Contrast thresholds: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
const strip=text=>text.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const attribute=(tag,name)=>tag.match(new RegExp("\\b"+name+'="([^"]*)"'))?.[1];
const luminance=color=>{const c=color.replace("#","").match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
export const contrast=(a,b)=>{const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (values[0]+.05)/(values[1]+.05)};
export function contrastPairs(assetRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../assets")){
  const defaults={},dark={};
  for(const name of ["site.css","sanctum.css","aurora.css","interiors.css"]){
    const css=fs.readFileSync(path.join(assetRoot,name),"utf8");
    for(const block of css.matchAll(/(?:^|\n|})\s*(:root(?:\[data-theme=dark\])?)\s*\{([^}]+)\}/g)){
      const values=block[1].includes("data-theme")?dark:defaults;
      for(const declaration of block[2].matchAll(/(--[\w-]+)\s*:\s*(#[\da-fA-F]{6})/g))values[declaration[1]]=declaration[2];
    }
  }
  const palette=values=>Object.fromEntries(Object.entries({paper:"--paper",surface:"--surface",panel:"--panel",copy:"--reading-copy",ink:"--ink",accent:"--rust",muted:"--muted",border:"--control-border"}).map(([key,variable])=>[key,values[variable]]));
  const pairs=[];
  for(const [theme,colors] of Object.entries({light:palette(defaults),dark:palette({...defaults,...dark})})){
    for(const background of ["paper","surface","panel"])for(const foreground of ["copy","ink","accent","muted"])pairs.push({label:theme+" "+foreground+"/"+background,foreground:colors[foreground],background:colors[background],minimum:4.5});
    pairs.push({label:theme+" control border",foreground:colors.border,background:colors.paper,minimum:3});
  }
  for(const [label,foreground,background] of [
    ["header","#fffafa","#50162d"],["header links","#e4e9db","#50162d"],["header hover","#351322","#c2cfb7"],
    ["hero copy","#e0e8df","#1f5c60"],["hero button","#253e3d","#c2cfb7"],["primary button","#fffafa","#1f5c60"],
    ["primary hover","#fffafa","#123c40"],["footer copy","#d3c0c7","#351322"],["footer links","#f1e8ed","#351322"],
    ["footer hover","#351322","#c2cfb7"],["memory copy","#e1e9e0","#1f5c60"]
  ])pairs.push({label,foreground,background,minimum:4.5});
  return pairs;
}
export function accessibilityErrors(dist,manifest){
  const errors=[];
  for(const file of manifest.pages){
    if(Object.hasOwn(manifest.redirects||{},file.replace(/\.html$/,"")))continue;
    const html=fs.readFileSync(path.join(dist,file),"utf8");
    const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    if(!main||!/<main\b[^>]*id="conteudo"[^>]*tabindex="-1"/.test(html))errors.push(file+": destino do salto de conteúdo sem foco");
    if(!/<a class="skip" href="#conteudo">/.test(html))errors.push(file+": salto de navegação ausente");
    let previous=0;
    for(const heading of (main||"").matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)){
      const level=Number(heading[1]);
      if(!strip(heading[2]))errors.push(file+": título vazio");
      if(level>previous+1)errors.push(file+": hierarquia salta de h"+previous+" para h"+level);
      previous=level;
    }
    const labels=new Set([...html.matchAll(/<label\b[^>]*for="([^"]+)"/g)].map(m=>m[1]));
    for(const match of html.matchAll(/<(?:input|textarea|select)\b[^>]*>/g)){
      const tag=match[0];
      if(attribute(tag,"type")==="hidden")continue;
      if(!labels.has(attribute(tag,"id"))&&!attribute(tag,"aria-label")&&!attribute(tag,"aria-labelledby"))errors.push(file+": controle sem rótulo "+(attribute(tag,"id")||tag.slice(0,40)));
    }
    for(const button of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g))if(!attribute(button[0],"aria-label")&&!attribute(button[0],"aria-labelledby")&&!strip(button[2]))errors.push(file+": botão sem nome");
    for(const img of html.matchAll(/<img\b[^>]*>/g))if(!/\balt="/.test(img[0]))errors.push(file+": imagem sem alternativa de texto");
    for(const link of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)){
      if(!strip(link[2])&&!attribute(link[0],"aria-label")&&!attribute(link[0],"aria-labelledby"))errors.push(file+": link sem nome");
      if(attribute(link[0],"target")==="_blank"&&attribute(link[0],"aria-describedby")!=="external-link-hint")errors.push(file+": nova aba sem descrição");
    }
    if(/\btabindex="[1-9]\d*"/.test(html))errors.push(file+": ordem de foco artificial");
    if(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:[,"])/i.test(html))errors.push(file+": zoom bloqueado");
    if(!html.includes('id="motion-toggle-header"')||!html.includes('id="motion-toggle"'))errors.push(file+": controle de movimento ausente");
  }
  for(const pair of contrastPairs(path.join(dist,"assets"))){const ratio=contrast(pair.foreground,pair.background);if(ratio<pair.minimum)errors.push(pair.label+": contraste "+ratio.toFixed(2)+" abaixo de "+pair.minimum)}
  return errors;
}
