(()=>{
  "use strict";
  const root=document.documentElement;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const toggles=[document.getElementById("motion-toggle"),document.getElementById("motion-toggle-header")].filter(Boolean);
  let paused=false,observer;
  try{paused=localStorage.getItem("via-libertas-motion")==="paused"}catch{}
  const revealTargets=[...document.querySelectorAll("[data-reveal],.prose>section,.topic-card,.article-card,.memory-index-card,.reading-meta,.page-facts")];
  const showAll=()=>revealTargets.forEach(element=>element.classList.remove("reveal-pending"));
  const apply=()=>{
    observer?.disconnect();
    const reduced=preference.matches||paused;
    root.dataset.motion=reduced?"reduced":"full";
    showAll();
    for(const toggle of toggles){
      toggle.hidden=false;
      toggle.disabled=preference.matches;
      toggle.setAttribute("aria-pressed",String(reduced));
      toggle.textContent=preference.matches?"Movimento reduzido pelo dispositivo":paused?"Retomar animações":"Pausar animações";
    }
    if(reduced||typeof IntersectionObserver!=="function")return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.classList.remove("reveal-pending");observer.unobserve(entry.target)}
    },{threshold:0,rootMargin:"0px 0px 50px 0px"});
    for(const element of revealTargets)if(element.getBoundingClientRect().top>=innerHeight){
      observer.observe(element);
      element.classList.add("reveal-pending");
    }
  };
  for(const toggle of toggles)toggle.addEventListener("click",()=>{
    paused=!paused;
    try{localStorage.setItem("via-libertas-motion",paused?"paused":"full")}catch{}
    apply();
  });
  preference.addEventListener("change",apply);
  document.addEventListener("focusin",event=>{
    const pending=event.target.closest?.(".reveal-pending");
    if(pending){pending.classList.remove("reveal-pending");observer?.unobserve(pending)}
  });
  // Back/forward restoration must never leave a formerly revealed section hidden.
  addEventListener("pageshow",event=>{if(event.persisted)showAll()});
  apply();

  const search=document.getElementById("catalog-search");
  if(!search)return;
  const groups=[...document.querySelectorAll("[data-catalog-group]")];
  const items=[...document.querySelectorAll("[data-catalog-item]")];
  const count=document.getElementById("catalog-count");
  const empty=document.getElementById("catalog-empty");
  const jumps=document.querySelector(".catalog-jumps");
  const normalize=text=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR");
  const index=new Map(items.map(item=>[item,normalize(item.dataset.search)]));
  const filter=()=>{
    const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible=0;
    for(const item of items){item.hidden=!terms.every(term=>index.get(item).includes(term));if(!item.hidden)visible++}
    for(const group of groups){
      group.hidden=[...group.querySelectorAll("[data-catalog-item]")].every(item=>item.hidden);
      if(terms.length)group.classList.remove("reveal-pending");
    }
    empty.hidden=visible!==0;
    if(jumps)jumps.hidden=terms.length>0;
    count.textContent=terms.length?visible+(visible===1?" caminho encontrado":" caminhos encontrados"):items.length+" caminhos para explorar";
  };
  search.addEventListener("input",filter);
  // Preserve a browser-restored query when navigating back to the directory.
  addEventListener("pageshow",filter);
  filter();
})();
