(()=>{
  'use strict';
  const id=window.VIA_SETTINGS?.analyticsMeasurementId||'';
  if(!/^G-[A-Z0-9]+$/.test(id)||location.protocol==='file:')return;
  const key='via-libertas-analytics-consent';
  let choice=null,loaded=false,pageSent=false;
  try{choice=localStorage.getItem(key)}catch{}
  const settings=document.getElementById('analytics-settings');
  const panel=document.createElement('section');
  panel.className='analytics-choice';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','analytics-choice-title');
  panel.innerHTML='<div><h2 id="analytics-choice-title" tabindex="-1">Sua escolha sobre análise de acessos</h2><p>Podemos usar o Google Analytics para entender a leitura do site. Você pode aceitar ou continuar sem esses recursos e rever sua escolha no rodapé.</p></div><div class="analytics-actions"><button type="button" data-choice="rejected">Continuar sem análise</button><button type="button" data-choice="accepted">Aceitar análise de acessos</button></div>';
  document.body.append(panel);
  const safeUrl=value=>{try{const url=new URL(value);return url.origin+url.pathname}catch{return ''}};
  const load=()=>{
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    if(!loaded){
      window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
      const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(tag);loaded=true;
    }else window.gtag('consent','update',{analytics_storage:'granted'});
    if(!pageSent){window.gtag('event','page_view',{send_to:id,page_title:document.title,page_location:safeUrl(location.href),page_referrer:safeUrl(document.referrer)});pageSent=true}
  };
  const reject=()=>{
    window['ga-disable-'+id]=true;
    if(loaded)window.gtag('consent','update',{analytics_storage:'denied'});
    for(const entry of document.cookie.split(';')){
      const name=entry.trim().split('=')[0];if(!/^_ga(?:_|$)/.test(name))continue;
      for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')+'; SameSite=Lax';
    }
  };
  const save=value=>{choice=value;try{localStorage.setItem(key,value)}catch{}if(value==='accepted')load();else reject();panel.hidden=true};
  panel.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>save(button.dataset.choice)));
  if(settings){settings.hidden=false;settings.addEventListener('click',()=>{panel.hidden=false;panel.querySelector('h2').focus()})}
  addEventListener('storage',event=>{if(event.key!==key)return;choice=event.newValue;if(choice==='accepted')load();else reject()});
  if(choice==='accepted')load();else if(choice==='rejected')reject();else panel.hidden=false;
})();
