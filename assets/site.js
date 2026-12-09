(()=>{
  'use strict';
  // Surge resolves extensionless URLs to the real HTML pages.
  // Keep an extracted copy navigable when opened directly in Firefox.
  if(location.protocol==='file:'){
    const script=document.querySelector('script[src*="site.js"]');
    const siteRoot=script?new URL('../',script.src):new URL('./',location.href);
    document.querySelectorAll('a[href]').forEach(link=>{
      const raw=link.getAttribute('href');
      if(!raw||raw.startsWith('#')||/^[a-z][a-z0-9+.-]*:/i.test(raw)||raw.startsWith('//'))return;
      const url=raw.startsWith('/')?new URL(raw.slice(1),siteRoot):new URL(raw,location.href);
      if(url.pathname.endsWith('/'))url.pathname+='index.html';
      else if(!/\.[^/]+$/.test(url.pathname))url.pathname+='.html';
      link.href=url.href;
    });
  }else if(/\.html$/.test(location.pathname)&&!location.pathname.endsWith('/404.html')){
    const clean=location.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'');
    location.replace(clean+location.search+location.hash);
    return;
  }
  const preference=document.getElementById('theme-preference');
  const systemTheme=matchMedia('(prefers-color-scheme: dark)');
  const applyTheme=()=>{
    const mode=preference.value;
    const dark=mode==='dark'||(mode==='auto'&&systemTheme.matches);
    document.documentElement.dataset.preference=mode;
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name="theme-color"]').content=dark?'#102e31':'#50162d';
  };
  preference.value=document.documentElement.dataset.preference||'auto';
  preference.addEventListener('change',()=>{applyTheme();try{localStorage.setItem('via-libertas-theme',preference.value)}catch{}});
  systemTheme.addEventListener('change',()=>{if(preference.value==='auto')applyTheme()});
  addEventListener('storage',event=>{if(event.key==='via-libertas-theme'){preference.value=['auto','light','dark'].includes(event.newValue)?event.newValue:'auto';applyTheme()}});
  applyTheme();
  const menu=document.querySelector(".menu-button");
  const nav=document.getElementById("navegacao");
  const groups=Array.from(nav.querySelectorAll(".nav-group"));
  nav.setAttribute("data-enhanced","true");
  menu.hidden=false;
  const closeGroups=except=>{groups.forEach(group=>{if(group!==except)group.open=false})};
  const closeMenu=()=>{closeGroups();nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Abrir menu")};
  menu.addEventListener("click",()=>{const open=!nav.classList.contains("open");if(!open)closeGroups();nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Fechar menu":"Abrir menu")});
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
  groups.forEach(group=>{
    group.addEventListener("toggle",()=>{if(group.open)closeGroups(group)});
    group.addEventListener("focusout",event=>{if(event.relatedTarget&&!group.contains(event.relatedTarget))group.open=false});
  });
  addEventListener("click",event=>{if(!nav.contains(event.target)&&!menu.contains(event.target))closeMenu()});
  addEventListener("keydown",event=>{
    if(event.key!=="Escape")return;
    const openGroup=groups.find(group=>group.open);
    if(openGroup){openGroup.open=false;openGroup.querySelector("summary").focus();event.preventDefault();return}
    if(nav.classList.contains("open")){closeMenu();menu.focus();event.preventDefault()}
  });
  matchMedia("(min-width: 1151px)").addEventListener("change",event=>{if(event.matches)closeMenu()});

  const search=document.getElementById('article-search');
  if(search){
    const cards=Array.from(document.querySelectorAll('#article-grid .article-card'));
    const filters=Array.from(document.querySelectorAll('.filter'));
    const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
    let category='all';
    const update=()=>{const query=normalize(search.value.trim());let count=0;cards.forEach(card=>{card.hidden=!((category==='all'||card.dataset.category===category)&&normalize(card.dataset.search).includes(query));if(!card.hidden)count++});document.getElementById('article-empty').hidden=count!==0;document.getElementById('article-count').textContent=count+(count===1?' leitura disponível':' leituras disponíveis')};
    filters.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));update()}));
    search.addEventListener('input',update);update();
  }

  const form=document.getElementById('contact-form');
  if(form){
    const result=document.getElementById('form-result');
    const submit=document.getElementById('contact-submit');
    const label=document.getElementById('contact-submit-label');
    const fallback=document.getElementById('contact-mail-fallback');
    const local=location.protocol==='file:';
    const recipient=window.VIA_SETTINGS?.contactEmail||'yslima@proton.me';
    let sending=false;
    const value=id=>document.getElementById(id).value.trim();
    const status=(text,state)=>{result.textContent=text;result.dataset.state=state;result.hidden=false};
    const mailto=()=>{
      const body=['VIA LIBERTAS — CONTATO','','Nome: '+value('contact-name'),'E-mail: '+value('contact-email'),'Rede social: '+(value('contact-social')||'Não informada'),'Cidade: '+value('contact-city'),'País: '+value('contact-country'),'Indicação: '+(value('contact-inviter')||'Não informada'),'',value('contact-message')].join('\n');
      return 'mailto:'+recipient+'?subject='+encodeURIComponent('Via Libertas — '+(value('contact-subject')||'Contato'))+'&body='+encodeURIComponent(body);
    };
    if(local){document.getElementById('local-form-note').hidden=false;label.textContent='Preparar e-mail para enviar'}
    fallback.addEventListener('click',()=>{fallback.href=mailto()});
    form.querySelectorAll('input,textarea,select').forEach(field=>field.addEventListener('input',()=>{field.setCustomValidity('');if(!sending)result.hidden=true}));
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(sending)return;
      const name=document.getElementById('contact-name'),message=document.getElementById('contact-message');
      name.setCustomValidity(name.value.trim()?'':'Informe como prefere ser chamado.');message.setCustomValidity(message.value.trim()?'':'Escreva sua mensagem.');
      for(const id of ['contact-city','contact-country']){const field=document.getElementById(id);field.setCustomValidity(field.value.trim()?'':'Preencha este campo.')}
      if(!form.reportValidity())return;
      if(value('contact-website')){status('Não foi possível processar este envio.','error');return}
      fallback.href=mailto();
      if(local){fallback.click();status('A mensagem foi preparada para seu aplicativo de e-mail. Revise-a e confirme o envio nele. Nada foi enviado automaticamente.','info');return}
      const payload={name:value('contact-name'),email:value('contact-email'),social:value('contact-social'),city:value('contact-city'),country:value('contact-country'),assunto:value('contact-subject'),inviter:value('contact-inviter'),message:value('contact-message'),contact_permission:'Autorizo o uso dos dados para responder ao meu contato',_subject:'Via Libertas — '+value('contact-subject'),_template:'table',_url:location.origin+location.pathname,_honey:''};
      sending=true;submit.disabled=true;label.textContent='Enviando…';form.setAttribute('aria-busy','true');status('Enviando sua mensagem…','info');
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);
      try{
        const response=await fetch('https://formsubmit.co/ajax/'+recipient,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:controller.signal,credentials:'omit'});
        const data=await response.json();
        if(!response.ok||!(data.success===true||data.success==='true')){
          if(/activat|ativ[a-z]/i.test(String(data.message||'')))status('O encaminhamento aguarda a ativação do endereço responsável no serviço de envio. Sua mensagem pode ficar aguardando no serviço; o envio por e-mail ainda não foi confirmado. Você também pode usar a opção de envio direto.','error');
          else status('O serviço não confirmou o recebimento. Sua mensagem continua preenchida. Você pode usar a opção de envio direto por e-mail.','error');
          return;
        }
        status('O serviço recebeu sua mensagem para encaminhamento. A resposta será enviada ao e-mail informado. Obrigado por iniciar a conversa.','success');form.reset();
      }catch{
        status('Não foi possível confirmar o envio. Preserve o texto e aguarde antes de tentar novamente, pois a confirmação pode ter se perdido. Você também pode enviar diretamente por e-mail.','error');
      }finally{clearTimeout(timeout);sending=false;submit.disabled=false;label.textContent='Enviar mensagem';form.removeAttribute('aria-busy')}
    });
  }
  const progress=document.querySelector('.reading-progress');let queued=false;
  const updateProgress=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';queued=false};
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(updateProgress)}},{passive:true});addEventListener('resize',updateProgress);updateProgress();
})();
