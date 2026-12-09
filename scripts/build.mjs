import {createInteriors} from './interiors.mjs';
import {createPresentation} from './presentation.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'dist');
const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8'));
const readCollection=folder=>fs.readdirSync(path.join(root,'content',folder)).filter(name=>name.endsWith('.json')).sort().map(name=>({...JSON.parse(fs.readFileSync(path.join(root,'content',folder,name),'utf8')),_sourceFile:folder+'/'+name})).filter(item=>item.published!==false);
const pages=readCollection('paginas');
const articles=readCollection('artigos').sort((a,b)=>Number(Boolean(b.originalFile))-Number(Boolean(a.originalFile)));
const principles=JSON.parse(fs.readFileSync(path.join(root,'content/principles.json'),'utf8'));
const homeContent=JSON.parse(fs.readFileSync(path.join(root,'content/home.json'),'utf8'));
if(config.analytics?.plausibleScript&&!/^https:\/\/plausible\.io\/js\/pa-[A-Za-z0-9_-]+\.js$/.test(config.analytics.plausibleScript))throw Error("O script do Plausible deve usar o endereço personalizado HTTPS fornecido pelo serviço.");
const originalLocks=JSON.parse(fs.readFileSync(path.join(root,'content/originals-lock.json'),'utf8'));
const allSlugs=new Set(['','artigos','principios','404','paginas']);
for(const item of [...pages,...articles.map(item=>({...item,slug:'artigos/'+item.slug}))]){
  if(!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(item.slug)||allSlugs.has(item.slug))throw Error('Endereço de conteúdo inválido ou repetido: '+item.slug);
  if(!item.title?.trim())throw Error('Conteúdo sem título: '+item.slug);
  allSlugs.add(item.slug);
}
for(const page of pages){page.kicker||='Via Libertas';page.intro||='';page.description||=page.intro||page.title;page.sections??=[];page.sections.forEach((part,index)=>{part.id||='secao-'+(index+1);if(!/^[a-z0-9-]+$/.test(part.id))throw Error('Identificador de seção inválido em '+page.slug)})}

for(const page of pages)for(const link of page.related||[])if(!allSlugs.has(link.slug))throw Error('Link relacionado aponta para página não publicada: '+link.slug);
for(const item of principles)if(!allSlugs.has(item.slug))throw Error('Princípio aponta para página não publicada: '+item.slug);
for(const memory of [homeContent.memory,...(homeContent.additionalMemories||[])])if(!memory?.name||!allSlugs.has(memory.slug))throw Error('Cada memória da página inicial precisa de nome e de uma página publicada.');
if(!Array.isArray(homeContent.axioms)||homeContent.axioms.some(text=>typeof text!=='string'||!text.trim()))throw Error('As máximas da página inicial precisam conter textos válidos.');
for(const link of [...(config.socialLinks||[]),...(homeContent.community?.links||[]),...pages.flatMap(page=>page.sections.flatMap(section=>section.links||[])),{url:homeContent.publicProject?.url,label:homeContent.publicProject?.name}])if(!link.label||!/^https:\/\//.test(link.url||''))throw Error('Link público inválido na comunidade ou nos projetos.');
for(const page of pages)for(const index of [...page.sections.flatMap(part=>part.references||[]),...(page.timeline||[]).flatMap(item=>item.references||[])])if(!Number.isInteger(index)||index<1||index>(page.sources?.length||0))throw Error("Referência de fonte inválida em "+page.slug);
if(path.dirname(out)!==root||path.basename(out)!=='dist')throw Error('Destino de build inseguro');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
const esc=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const strip=text=>String(text).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const outputFile=slug=>slug?slug+'.html':'index.html';
const href=(from,to)=>{
  if(from==='404')return '/'+(to||'');
  const relative=path.posix.relative(path.posix.dirname(outputFile(from)),outputFile(to))||path.posix.basename(outputFile(to));
  return (to?relative.replace(/\.html$/,''):relative.replace(/index\.html$/,''))||'./';
};
const asset=(from,name)=>from==='404'?'/assets/'+name:path.posix.relative(path.posix.dirname(outputFile(from)),'assets/'+name);
const canonical=slug=>config.url+'/'+(slug||'');
const words=text=>strip(text).split(/\s+/).filter(Boolean).length;
const minutes=text=>Math.max(1,Math.ceil(words(text)/200));
const mark=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M18 54V31a14 14 0 0 1 28 0v23M25 54V31a7 7 0 0 1 14 0v23M13 54h38M32 3v8M6 29h8M50 29h8M12 10l6 6M52 10l-6 6" stroke="currentColor" stroke-width="1.5"/><path d="M32 38v22m-5-5 5 5 5-5" stroke="var(--rust)" stroke-width="1.5"/></svg>`;
const art=`<svg viewBox="0 0 150 170" fill="none" aria-hidden="true"><path d="M29 152V66a46 46 0 0 1 92 0v86M40 152V66a35 35 0 0 1 70 0v86M52 152V66a23 23 0 0 1 46 0v86M14 152h122" stroke="currentColor"/><circle cx="75" cy="80" r="9" stroke="currentColor"/><path d="M75 2v10M6 67h13m112 0h13M18 15l10 10M132 15l-10 10M66 152v-31h18v31" stroke="currentColor"/></svg>`;
const themeInit=`(()=>{let p='auto';try{const s=localStorage.getItem('via-libertas-theme');if(['auto','light','dark'].includes(s))p=s}catch{}const d=p==='dark'||(p==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.preference=p;document.documentElement.dataset.theme=d?'dark':'light'})();`;

const motionInit=`(()=>{let p=false;try{p=localStorage.getItem('via-libertas-motion')==='paused'}catch{}document.documentElement.dataset.motion=p||matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'full'})();`;
const interiors=createInteriors({esc,href,asset,mark,principles,homeContent,pages});
const axiomText=text=>esc(text).replaceAll('proibi-la.','<span class="keep-together">proibi-la.</span>');
const emphasis=text=>{let result=esc(text);for(const phrase of homeContent.axioms||[])result=result.replaceAll(esc(phrase),'<strong class="principle-emphasis">'+esc(phrase)+'</strong>');return result;};

function externalLinks(links){return links?.length?'<div class="community-actions">'+links.map(link=>'<a class="button outline" href="'+esc(link.url)+'" target="_blank" rel="noopener noreferrer">'+esc(link.label)+' <span aria-hidden="true">↗</span></a>').join('')+'</div>':'';}

function brand(from){return `<a class="brand" href="${href(from,'')}" aria-label="Via Libertas — início">${mark}<span><span class="brand-name">Via Libertas</span><span class="brand-sub">${esc(config.tagline||'Liberdade sem submissão.')}</span></span></a>`;}
function navigationGroups(){
  const link=(slug,label)=>({slug,label});
  const memoryPages=pages.filter(page=>page.slug.startsWith("memoria/"));
  const knownMemories=[homeContent.memory,...(homeContent.additionalMemories||[])];
  const groups=[
    {key:"movimento",label:"O movimento",description:"Conheça a proposta, os espaços e as formas de participar.",items:[link("manifesto","Manifesto"),link("manifesto/clausulas-imutaveis","Cláusulas imutáveis"),link("movimento","O movimento"),link("movimento/vila-libertas","Vila Libertas"),link("governanca","Governança"),link("plataforma","Plataforma e comunidade"),link("privacidade","Privacidade"),link("paginas","Explore todas as páginas")]},
    {key:"principios",label:"Princípios",description:"Os fundamentos da nossa forma de viver a liberdade.",items:[link("principios","Todos os princípios"),...principles.map(item=>link(item.slug,item.title))]},
    {key:"memorias",label:"Memórias",description:"Nomes, histórias e a dignidade que não se negocia.",items:[link("memorias","Todas as memórias"),...memoryPages.map(page=>link(page.slug,knownMemories.find(item=>item.slug===page.slug)?.name||page.memoryName||page.title))]},
    {key:"projetos",label:"Projetos",description:"Nosso compromisso com as pessoas em iniciativas públicas.",items:[link("projetos","Todos os projetos"),...pages.filter(page=>page.slug.startsWith("projetos/")).map(page=>link(page.slug,page.slug==="projetos/vnes"?"VNES · Você Não Está Sozinho":page.title))]}
  ];
  const covered=new Set(["participar","artigos",...groups.flatMap(group=>group.items.map(item=>item.slug))]);
  for(const page of pages)if(!covered.has(page.slug)){groups[0].items.push(link(page.slug,page.title));covered.add(page.slug)}
  return groups;
}
function header(from){
  const menu=navigationGroups().map(group=>`<details class="nav-group${group.items.some(item=>item.slug===from)?" is-current":""}"><summary aria-controls="nav-panel-${group.key}">${esc(group.label)}<span class="nav-chevron" aria-hidden="true"></span></summary><div class="nav-panel" id="nav-panel-${group.key}"><div class="nav-panel-heading"><p class="eyebrow">${esc(group.label)}</p><p>${esc(group.description)}</p></div><ul class="nav-links">${group.items.map(item=>`<li><a href="${href(from,item.slug)}"${item.slug===from?' aria-current="page"':""}>${esc(item.label)}<span aria-hidden="true">↗</span></a></li>`).join("")}</ul></div></details>`).join("");
  const socials=(config.socialLinks||[]).map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}<span aria-hidden="true">↗</span></a>`).join("");
  return `<a class="skip" href="#conteudo">Pular para o conteúdo</a><div class="reading-progress" aria-hidden="true"></div><div class="topbar-shell"><div class="wrap topline"><p><i class="dot" aria-hidden="true"></i> Um movimento para o livre pensamento</p><div class="topline-tools"><nav class="header-socials" aria-label="Redes e comunidade">${socials}</nav><button class="motion-toggle header-motion-toggle" id="motion-toggle-header" type="button" aria-pressed="false" hidden>Pausar animações</button><label class="theme-control" for="theme-preference"><span>Aparência</span><select id="theme-preference"><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Escuro</option></select></label></div></div></div><header class="header"><div class="wrap header-inner">${brand(from)}<button class="menu-button" aria-label="Abrir menu" aria-controls="navegacao" aria-expanded="false" hidden><span></span><span></span></button><nav class="nav" id="navegacao" aria-label="Navegação principal"><a class="nav-home" href="${href(from,"")}"${from===""?' aria-current="page"':""}>Home</a>${menu}<a class="nav-direct${from.startsWith("artigos")?" is-current":""}" href="${href(from,"artigos")}"${from==="artigos"?' aria-current="page"':""}>Acervo</a><a class="nav-cta" href="${href(from,"participar")}"${from==="participar"?' aria-current="page"':""}>Quero fazer parte <span aria-hidden="true">↗</span></a></nav></div></header>`;
}
function memoryCards(from){return interiors.memoryCards(from)}
const presentation=createPresentation({esc,href,asset,mark,homeContent,config,pages,articles,navigationGroups,brand,axiomText,externalLinks});
const footer=presentation.footer;

const externalHints=html=>html.replace(/<a\b([^>]*\btarget="_blank"[^>]*)>/g,'<a$1 aria-describedby="external-link-hint">');
function shell(slug,title,description,body,jsonld){
  const plausibleSnippet=config.analytics?.plausibleScript?`<!-- Privacy-friendly analytics by Plausible -->
<script async src="${esc(config.analytics.plausibleScript)}"></script>
<script>
window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
plausible.init()
</script>`: '';
  const ld=jsonld?`<script type="application/ld+json">${JSON.stringify(jsonld).replaceAll('<','\\u003c')}</script>`:'';
  return externalHints(`<!doctype html><html lang="pt-BR" data-theme="light" data-preference="auto"><head><meta charset="utf-8">${plausibleSnippet}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#50162d"><title>${esc(title)} — Via Libertas</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical(slug)}"><meta property="og:type" content="${slug.startsWith('artigos/')?'article':'website'}"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${esc(title)} — Via Libertas"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical(slug)}"><link rel="icon" href="${asset(slug,'favicon.svg')}" type="image/svg+xml"><script>${themeInit}${motionInit}</script><link rel="stylesheet" href="${asset(slug,'site.css')}"><link rel="stylesheet" href="${asset(slug,'sanctum.css')+'?v=8'}"><script>window.VIA_SETTINGS=${JSON.stringify({contactEmail:config.contact}).replaceAll('<','\\u003c')};</script><link rel="stylesheet" href="${asset(slug,'aurora.css')+'?v=1'}"><script defer src="${asset(slug,'site.js')+'?v=3'}"></script><link rel="stylesheet" href="${asset(slug,'interiors.css')+'?v=1'}"><script defer src="${asset(slug,'motion.js')+'?v=2'}"></script>${ld}</head><body data-page="${esc(slug||"home")}">${header(slug)}<main id="conteudo" tabindex="-1">${body}</main>${footer(slug)}<span class="visually-hidden" id="external-link-hint">Link externo. Abre em uma nova aba.</span></body></html>`);
}
function write(slug,html){const target=path.resolve(out,outputFile(slug));if(!target.startsWith(out+path.sep))throw Error('Destino fora de dist');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);}
function breadcrumbs(slug,label,parent){return `<nav class="wrap breadcrumbs" aria-label="Você está aqui"><a href="${href(slug,'')}">Início</a><span aria-hidden="true">/</span>${parent?`<a href="${href(slug,parent[0])}">${esc(parent[1])}</a><span aria-hidden="true">/</span>`:''}<span aria-current="page">${esc(label)}</span></nav>`;}
function pageHero(page,meta=''){const parent=page.slug.startsWith('principios/')?['principios','Princípios']:page.slug.startsWith('movimento/')?['movimento','O movimento']:page.slug.startsWith('memoria/')?['memorias','Memórias']:page.slug.startsWith('manifesto/')?['manifesto','Manifesto']:page.slug.startsWith('projetos/')?['projetos','Projetos']:null;return interiors.pageHero(page,meta,breadcrumbs(page.slug,principles.find(item=>item.slug===page.slug)?.title||page.title,parent))}
function topicCards(from,items=principles){return interiors.topicCards(from,items)}
function articleCards(from,items=articles,featured=true){return `<div class="article-grid" id="article-grid">${items.map((item,index)=>`<a class="article-card${featured&&index===0?' featured':''}" href="${href(from,'artigos/'+item.slug)}" data-category="${esc(item.category)}" data-search="${esc(item.title+' '+item.summary+' '+item.category)}"><span class="article-art">${art}</span><div class="article-body"><span class="eyebrow">${esc(item.kind)} · ${esc(item.category)}</span><${from==='artigos'?'h2':'h3'}>${esc(item.title)}</${from==='artigos'?'h2':'h3'}><p>${esc(item.summary)}</p><span class="card-bottom"><span>${item.readTime} MIN DE LEITURA</span><span aria-hidden="true">↗</span></span></div></a>`).join('')}</div>`;}
function sources(items){return interiors.sources(items)}
function originalHtml(text){
  return text.trimEnd().split(/\n\s*\n/).map(block=>{
    const lines=block.split('\n');
    if(lines.every(line=>/^ {4}/.test(line))){
      if(lines.length>1)return `<ul>${lines.map(line=>`<li>${esc(line.trim())}</li>`).join('')}</ul>`;
      return `<blockquote><p>${esc(block.trim())}</p></blockquote>`;
    }
    return `<p>${esc(block.trim())}</p>`;
  }).join('\n');
}
for(const item of articles){
  item.kind||='Artigo';item.summary||='';item.category||='Reflexões';
  if(item.originalFile){
    const originalPath=path.resolve(root,'content',item.originalFile);
    if(!originalPath.startsWith(path.join(root,'content')+path.sep))throw Error('Caminho de original inválido');
    item.original=fs.readFileSync(originalPath,'utf8');item.body=originalHtml(item.original);
    item.sha256=crypto.createHash('sha256').update(item.original).digest('hex');
    if(originalLocks[item.originalFile]&&originalLocks[item.originalFile]!==item.sha256)throw Error('O original preservado foi alterado: '+item.originalFile);
  }else if(item.originalText?.trim()){
    item.original=item.originalText;item.body=originalHtml(item.original);item.sha256=crypto.createHash('sha256').update(item.original).digest('hex');
  }
  if(!item.body?.trim())throw Error('Artigo sem texto: '+item.slug);
  item.readTime=minutes(item.original||item.body);
}

const home=presentation.home();
write('',shell('','O caminho de quem é livre',config.description,home,{'@context':'https://schema.org','@type':'Organization',name:config.name,url:config.url,description:config.description}));

const form=from=>`<section class="contact-box" id="contato" aria-labelledby="contact-title"><h2 id="contact-title">Comece a conversa.</h2><p class="contact-intro">Apresente seu convite, faça uma pergunta ou proponha uma colaboração. Use o nome pelo qual prefere ser chamado.</p><form id="contact-form" action="https://formsubmit.co/${config.contact}" method="POST" accept-charset="UTF-8"><input type="hidden" name="_subject" value="Via Libertas — contato pelo site"><input type="hidden" name="_template" value="table"><div class="form-trap" aria-hidden="true"><label for="contact-website">Deixe vazio<input id="contact-website" name="_honey" tabindex="-1" autocomplete="off"></label></div><div class="form-grid"><label class="field" for="contact-name">Nome ou nome de preferência *<input id="contact-name" name="name" autocomplete="name" maxlength="100" required placeholder="Como prefere ser chamado"></label><label class="field" for="contact-email">E-mail *<input id="contact-email" type="email" name="email" autocomplete="email" maxlength="180" required placeholder="voce@exemplo.com"></label></div><div class="form-grid location-grid"><label class="field" for="contact-social">Rede social <span class="muted">(opcional)</span><input id="contact-social" name="social" maxlength="220" placeholder="@perfil e plataforma, ou link"></label><label class="field" for="contact-city">Cidade *<input id="contact-city" name="city" autocomplete="address-level2" maxlength="100" required placeholder="Sua cidade"></label><label class="field" for="contact-country">País *<input id="contact-country" name="country" autocomplete="country-name" maxlength="100" required placeholder="Seu país"></label></div><label class="field" for="contact-subject">Sobre o que quer conversar? *<select id="contact-subject" name="subject" required><option value="" disabled selected>Selecione um assunto</option><option>Quero fazer parte</option><option>Apresentar um convite</option><option>Acesso à plataforma</option><option>Propor uma colaboração</option><option>Artigos e ideias</option><option>Privacidade e dados</option><option>Outro assunto</option></select></label><label class="field" for="contact-inviter">Quem o convidou? <span class="muted">(opcional)</span><input id="contact-inviter" name="inviter" maxlength="100" placeholder="Primeiro nome ou pseudônimo"></label><label class="field" for="contact-message">Sua mensagem *<textarea id="contact-message" aria-describedby="contact-message-hint" name="message" maxlength="7000" required placeholder="O que trouxe você até aqui? O que gostaria de conhecer, questionar ou construir?"></textarea><span class="field-hint" id="contact-message-hint">Compartilhe apenas o necessário. Não envie documentos nem informações íntimas de terceiros.</span></label><label class="consent" for="contact-permission"><input id="contact-permission" type="checkbox" name="contact_permission" value="Autorizo o uso dos dados para responder ao meu contato" required><span>Autorizo o uso destes dados para responder ao meu contato, conforme a <a href="${href(from,'privacidade')}" target="_blank" rel="noopener noreferrer">política de privacidade</a>.</span></label><p class="local-note" id="local-form-note" hidden>Você abriu uma cópia local. Neste modo, prepararemos a mensagem no seu aplicativo de e-mail. Revise-a e confirme o envio nele.</p><div class="form-actions"><button id="contact-submit" class="button" type="submit"><span id="contact-submit-label">Enviar mensagem</span><span aria-hidden="true">↗</span></button><a class="text-link" id="contact-mail-fallback" href="mailto:${config.contact}">Prefiro enviar por e-mail</a></div><div class="form-result" id="form-result" role="status" aria-live="polite" hidden></div><noscript><p class="local-note">Na versão publicada, o formulário usa o serviço de encaminhamento de e-mails. Se estiver usando uma cópia local, utilize a opção de envio por e-mail.</p></noscript></form></section><section class="faq"><h2>Perguntas antes de se aproximar</h2><details><summary>Posso conversar sem já ter um convite?</summary><p>Sim. O contato permite conhecer a proposta. O ingresso no movimento envolve convite e reconhecimento mútuo, sem aprovação automática pelo formulário.</p></details><details><summary>Preciso concordar com tudo?</summary><p>Não. Esperamos respeito à autonomia alheia, honestidade na discussão e disposição para escutar. A discordância faz parte do livre pensamento.</p></details><details><summary>O endereço do YunoHost é público?</summary><p>Não. As orientações de acesso são compartilhadas diretamente com participantes.</p></details><details><summary>Como funciona o acesso ao Diaelo?</summary><p>As orientações sobre as ferramentas e as formas de participação são compartilhadas diretamente com a comunidade.</p></details></section>`;

for(const page of pages){
  const sections=page.sections.map(part=>`<section id="${esc(part.id)}" tabindex="-1"><h2>${esc(part.title)}</h2>${(part.paragraphs||[]).map(text=>`<p>${emphasis(text)}</p>`).join('')}${part.quote?`<blockquote>${esc(part.quote)}</blockquote>`:''}${externalLinks(part.links)}${interiors.citations(part.references)}</section>`).join('')+(page.body?`<section id="leitura"><h2>${esc(page.bodyTitle||'Leitura')}</h2>${page.body}</section>`:'');
  const toc=`<aside class="toc"><p class="eyebrow">Nesta página</p><nav class="toc-links" aria-label="Nesta página">${page.timeline?.length?'<a href="#cronologia">Cronologia</a>':""}${page.sections.map(part=>`<a href="#${part.id}">${esc(part.title)}</a>`).join('')}${page.form?'<a href="#contato">Entre em contato</a>':''}${page.sources?.length?'<a href="#fontes">Fontes e referências</a>':""}</nav><div class="toc-extra"><a href="${href(page.slug,'principios')}">Todos os princípios ↗</a><a href="${href(page.slug,'governanca')}">Como decidimos ↗</a></div></aside>`;
  const related=page.related?.length?'<nav class="sitemap-links" aria-label="Leituras relacionadas">'+page.related.map(item=>'<a href="'+href(page.slug,item.slug)+'">'+esc(item.label)+' →</a>').join('')+'</nav>':'';
  if(page.slug==="projetos"){
    write(page.slug,shell(page.slug,page.title,page.description,pageHero(page)+`<section class="wrap section" id="projetos-publicos" data-reveal>${presentation.projectCard(page.slug)}</section><div class="wrap memory-index-copy prose">${sections}${related}</div>`));
    continue;
  }
  if(page.slug==="memorias"){
    write(page.slug,shell(page.slug,page.title,page.description,pageHero(page)+`<section class="wrap section memory-index" id="memorias-preservadas" aria-label="Memórias preservadas">${memoryCards(page.slug)}</section><div class="wrap memory-index-copy prose">${sections}${related}${sources(page.sources)}</div>`));
    continue;
  }
  const neighbors=`<nav class="page-neighbors" aria-label="Continue explorando"><a href="${href(page.slug,'principios')}"><span>Explore</span>Os nossos princípios ↗</a><a href="${href(page.slug,page.slug==='plataforma'?'participar':'plataforma')}"><span>Continue</span>${page.slug==='plataforma'?'Quero fazer parte':'A nossa plataforma'} ↗</a></nav>`;
  const seal=page.slug==='movimento'?`<div class="wrap order-emblem" aria-hidden="true"><div class="mystic-seal"><svg viewBox="0 0 240 240" fill="none"><circle cx="120" cy="120" r="109" stroke="currentColor"/><circle cx="120" cy="120" r="96" stroke="currentColor" stroke-dasharray="1 7"/><circle cx="120" cy="120" r="79" stroke="currentColor"/><path d="M78 170v-60a42 42 0 0 1 84 0v60M89 170v-60a31 31 0 0 1 62 0v60M66 170h108M120 13v30m0 154v30M13 120h30m154 0h30M44 44l22 22m108 108 22 22M44 196l22-22m108-108 22-22" stroke="currentColor"/><path d="M120 95c-21 27-16 40 0 49 16-9 21-22 0-49Z" stroke="currentColor"/></svg><span>CONSCIÊNCIA · VIA · LIBERDADE</span></div><p>A chama se reconhece.<br>O caminho se percorre.</p></div>`:'';
  const body=pageHero(page)+seal+`<div class="wrap reading-layout">${toc}<div class="prose reading-chapters">${interiors.timeline(page)}${sections}${related}${sources(page.sources)}${page.form?form(page.slug):''}${neighbors}</div></div>`;
  write(page.slug,shell(page.slug,page.title,page.description,body));
}

const hub={slug:'principios',kicker:'O que defendemos',title:'Liberdade radical. Responsabilidade comum.',intro:'Os princípios não são um teste de fidelidade. São o ponto de partida para discutir como a autonomia pode ser vivida sem dominar outras pessoas — e quais condições precisam existir para que isso aconteça.'};
const hubBody=pageHero(hub)+`<section class="wrap section" id="principios-publicados"><p class="site-map-intro">Cada página desenvolve um eixo do Via Libertas: o que defendemos, o que essas escolhas exigem e quais dificuldades precisam ser enfrentadas. As ideias se relacionam, mas não devem ser reduzidas a slogans.</p>${topicCards('principios')}<div class="sitemap-links"><a href="${href('principios','manifesto')}">Leia o manifesto integral ↗</a><a href="${href('principios','governanca')}">Conheça a proposta de governança ↗</a></div></section>`;
write('principios',shell('principios',hub.title,'Os princípios do Via Libertas, desenvolvidos em páginas próprias e relacionados à proposta de governança.',hubBody));

const library={slug:'artigos',kicker:'Acervo · Artigos e cadernos',title:'Ideias que merecem uma conversa longa.',intro:'Uma central de leitura para explorar autonomia, convivência e comunidade. Cada artigo tem sua própria página. Os textos enviados são preservados, com resumos de IA identificados e separados do original.'};
const articleTools=`<div class="article-tools"><div class="filters" role="group" aria-label="Filtrar artigos por tema">${['Todos',...new Set(articles.map(item=>item.category))].map((name,index)=>`<button class="filter" type="button" data-category="${index===0?'all':name}" aria-pressed="${index===0?'true':'false'}">${name}</button>`).join('')}</div><label class="article-search" for="article-search"><span class="visually-hidden">Buscar artigos</span><input id="article-search" type="search" maxlength="100" placeholder="Buscar uma ideia…" autocomplete="off"></label></div>`;
write('artigos',shell('artigos',library.title,'Leia os artigos do Via Libertas. Busque por assunto e explore os textos completos em páginas individuais.',pageHero(library)+`<section class="wrap section">${articleTools}${articleCards('artigos')}<p class="article-empty" id="article-empty" hidden>Nenhum artigo encontrado. Experimente outro tema ou outra palavra.</p><p class="article-count" id="article-count" role="status" aria-live="polite">${articles.length} leituras disponíveis</p></section>`));

for(const item of articles){
  const slug='artigos/'+item.slug;
  const articleFile=`artigos/originais/${item.slug}.txt`;
  if(item.original){const target=path.join(out,articleFile);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,item.original);}
  const download=item.original?`<p><a class="download-original" href="originais/${item.slug}.txt" download>Baixar o texto original (.txt) ↓</a></p>`:'';
  const summary=`<section class="ai-summary" id="resumo-ia" aria-labelledby="summary-title"><h2 class="eyebrow" id="summary-title">Resumo de IA</h2><p>${esc(item.summary)}</p><p class="summary-note">Este resumo foi produzido por inteligência artificial. Ele não substitui o ${item.original?'texto original':'texto completo'}, reproduzido logo abaixo.</p></section>`;
  const original=`<section id="texto-original"><div class="original-heading"><h2>${item.original?'Texto original':'Texto completo'}</h2>${item.original?'<p>Conteúdo preservado integralmente. Apenas a formatação foi organizada para leitura.</p>':''}${download}</div><div class="original-copy"${item.sha256?` data-original-sha256="${item.sha256}"`:''}>${item.body}</div></section>`;
  const toc=`<aside class="toc"><p class="eyebrow">Leitura</p><nav class="toc-links" aria-label="Navegação do artigo"><a href="#resumo-ia">Resumo de IA</a><a href="#texto-original">${item.original?'Texto original completo':'Texto completo'}</a><a href="${href(slug,'artigos')}">Todos os artigos ↗</a></nav></aside>`;
  const related=articles.filter(other=>other.slug!==item.slug).slice(0,2);
  const body=`${breadcrumbs(slug,item.title,['artigos','Artigos'])}<header class="wrap page-hero"><p class="eyebrow">${esc(item.kind)} · ${esc(item.category)}</p><h1>${esc(item.title)}</h1><div class="meta-line"><span>${item.readTime} min de leitura</span><span>${item.original?'Original integral preservado':'Caderno editorial do Via Libertas'}</span></div></header><div class="wrap reading-layout">${toc}<article class="prose">${summary}${original}<nav class="page-neighbors" aria-label="Outras leituras">${related.map(other=>`<a href="${href(slug,'artigos/'+other.slug)}"><span>Continue lendo</span>${esc(other.title)} ↗</a>`).join('')}</nav></article></div>`;
  write(slug,shell(slug,item.title,item.summary,body,{'@context':'https://schema.org','@type':'Article',headline:item.title,description:item.summary,inLanguage:'pt-BR',mainEntityOfPage:canonical(slug),publisher:{'@type':'Organization',name:'Via Libertas'}}));
}
write('404',shell('404','Este caminho não foi encontrado','Explore o manifesto, os princípios e os artigos do Via Libertas.',`<section class="wrap section"><p class="eyebrow">Página não encontrada</p><h1 class="section-title" style="margin-top:20px">Este caminho ainda não existe.</h1><p style="margin-block:25px">Você pode voltar ao início ou explorar o acervo.</p><div class="hero-actions"><a class="button" href="${href('404','')}">Voltar ao início ↗</a><a class="text-link" href="${href('404','artigos')}">Ler os artigos ↗</a></div></section>`));
fs.mkdirSync(path.join(out,'assets'),{recursive:true});
fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
const pageCatalog={slug:"paginas",kicker:"Todas as páginas",title:"Encontre o seu caminho.",intro:"Um mapa do Via Libertas. Explore as ideias, conheça os projetos ou encontre uma história que merece ser lembrada."};
write("paginas",shell("paginas",pageCatalog.title,"Mapa de todas as páginas públicas, projetos, memórias, princípios e artigos do Via Libertas.",pageHero(pageCatalog)+presentation.catalog()));
const redirects={'ordem':'movimento','ordem/vila-libertas':'movimento/vila-libertas'};
for(const [from,to] of Object.entries(redirects)){
 const relative=href(from,to);
 const redirectScript='const target=location.protocol==="file:"?'+JSON.stringify(relative+'.html')+':'+JSON.stringify('/'+to)+';location.replace(target+location.search+location.hash);';
 write(from,'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Este caminho mudou — Via Libertas</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+canonical(to)+'"><script>'+redirectScript+'</script><noscript><meta http-equiv="refresh" content="0;url=/'+to+'"></noscript></head><body><h1>Este caminho mudou.</h1><p><a href="'+relative+'">Continuar para o movimento</a></p></body></html>');
}
const slugs=['','principios',...pages.map(page=>page.slug),'paginas','artigos',...articles.map(item=>'artigos/'+item.slug)];
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+slugs.map(slug=>`<url><loc>${esc(canonical(slug))}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+config.url+'/sitemap.xml\n');
fs.writeFileSync(path.join(out,'CNAME'),config.domain+'\n');
fs.writeFileSync(path.join(root,'build-manifest.json'),JSON.stringify({pages:[...slugs,'404',...Object.keys(redirects)].map(outputFile),redirects,originals:articles.filter(item=>item.original).map(item=>({slug:item.slug,...(item.originalFile?{source:item.originalFile}:{sourceEntry:item._sourceFile}),sha256:item.sha256})),generatedAt:new Date().toISOString()},null,2)+'\n');
console.log(`Build concluído: ${slugs.length} páginas públicas, 404 próprio, ${articles.length} artigos, CSS e JavaScript locais.`);
