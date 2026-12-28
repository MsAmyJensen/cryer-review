/* Keep detailed reviewer pages inside the shared Town Ledger navigation. */
(() => {
 'use strict';
 const root=new URL('./',document.currentScript.src),channel='town-ledger-local-preview';
 // In the shared site, the parent owns the current journey; an older iframe
 // history must not override its return route. Standalone pages keep native Back.
 let budgetBackLabel='Return to The Big Picture';
 function budgetNeedsOuterBack(){return document.body.dataset.route==='reference-budget-process'&&(parent!==window||!window.cryerReview?.canGoBack());}
 function updateBudgetBack(){if(!budgetNeedsOuterBack())return;for(const id of ['prev','back']){const button=document.getElementById(id);if(button){button.disabled=false;button.removeAttribute('data-route');button.title=budgetBackLabel;button.setAttribute('aria-label',budgetBackLabel);}}}
 document.addEventListener('click',event=>{if(!event.target.closest('#prev,#back')||!budgetNeedsOuterBack())return;event.preventDefault();event.stopImmediatePropagation();if(parent===window)location.assign(new URL('../index.html#brief',root).href);else parent.postMessage({channel,type:'back',view:view()},'*');},true);
 window.addEventListener('cryer:route',updateBudgetBack);
 window.addEventListener('message',event=>{if(event.source!==parent||event.data?.channel!==channel||event.data.type!=='back-context'||event.data.view!==view())return;budgetBackLabel=event.data.label;updateBudgetBack();});
 updateBudgetBack();
 const participationRoutes={priorities:'engage','cryer-summary':'impact','what-changed':'impact'};
 function canonicalPath(path){if(path===root.pathname)return path+'index.html';return /\.[^/]+$/.test(path)||path.endsWith('/')?path:path+'.html';}
 function participationSection(){return canonicalPath(location.pathname)===new URL('index.html',root).pathname?participationRoutes[location.hash.slice(1)]:null;}
 function routeParticipation(){const section=participationSection();if(!section)return false;if(parent===window)location.replace(new URL('../index.html#'+section,root).href);else parent.postMessage({channel,type:'participation',section},'*');return true;}
 if(window.parent===window){if(routeParticipation())return;window.addEventListener('hashchange',routeParticipation);window.addEventListener('cryer:route',routeParticipation);
// The embedded records viewer already has navigation in its parent.
 if(!document.getElementById('unav')){
  for(const href of ['/unified.css','/assets/search.css','/assets/town-header.css?v=e2e6e34']){
   const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link);
  }
  document.body.insertAdjacentHTML('afterbegin',"<header id=\"unav\" class=\"records-header\"><a class=\"ul-brand\" href=\"/\" aria-label=\"Town Ledger home\"><svg class=\"cryer-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 46 44\" aria-hidden=\"true\" focusable=\"false\"><g fill=\"currentColor\"><rect x=\"21\" y=\"0\" width=\"4\" height=\"17\" rx=\"1\"></rect><rect x=\"13\" y=\"5\" width=\"4\" height=\"16\" rx=\"1\" transform=\"rotate(-25 15 21)\"></rect><rect x=\"29\" y=\"5\" width=\"4\" height=\"16\" rx=\"1\" transform=\"rotate(25 31 21)\"></rect><rect x=\"7\" y=\"13\" width=\"4\" height=\"14\" rx=\"1\" transform=\"rotate(-50 9 27)\"></rect><rect x=\"35\" y=\"13\" width=\"4\" height=\"14\" rx=\"1\" transform=\"rotate(50 37 27)\"></rect><rect x=\"2\" y=\"25\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(20 12.5 26.5)\"></rect><rect x=\"23\" y=\"25\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(-20 33.5 26.5)\"></rect><rect x=\"2\" y=\"31\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(20 12.5 32.5)\"></rect><rect x=\"23\" y=\"31\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(-20 33.5 32.5)\"></rect><rect x=\"2\" y=\"37\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(20 12.5 38.5)\"></rect><rect x=\"23\" y=\"37\" width=\"21\" height=\"3\" rx=\"1\" transform=\"rotate(-20 33.5 38.5)\"></rect></g></svg>TOWN LEDGER</a><nav class=\"ul-tabs\" aria-label=\"Town Ledger\"><a href=\"/hillsborough/#brief\" aria-current=\"page\">Hillsborough</a><a href=\"/county/ledger/\">Orange County</a><a href=\"/combined/\">Combined</a><a href=\"/refunds/\">Revenue Watch</a><a href=\"/hillsborough-data-center.html\">Data Center</a></nav><div class=\"mast-actions\"><form id=\"site-search-form\" class=\"site-search-form\" role=\"search\" hidden><label class=\"search-sr-only\" for=\"site-search-input\">Search Town Ledger topics</label><input id=\"site-search-input\" data-clarity-mask=\"True\" type=\"search\" placeholder=\"Search\" autocomplete=\"off\" maxlength=\"120\" aria-controls=\"site-search-dialog\"><button type=\"submit\" aria-label=\"Search Town Ledger\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"></circle><path d=\"m16 16 5 5\"></path></svg></button></form><a class=\"subscribe-link\" href=\"https://preview.mailerlite.io/forms/2744213/202416453552440508/share\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Subscribe to Town Ledger updates (opens in a new tab)\">Subscribe <span aria-hidden=\"true\">↗</span></a></div>\n</header>");
  for(const src of ['/assets/search-index.js?v=20261107-spending','/assets/town-search.js']){
   const script=document.createElement('script');script.async=false;script.src=src;document.head.append(script);
  }
 }
 return;}
 document.documentElement.classList.add('town-ledger-framed-preview');
 const style=document.createElement('style');style.textContent=`
 .town-ledger-framed-preview .top,.town-ledger-framed-preview #site-menu,.town-ledger-framed-preview #overview-site-menu,.town-ledger-framed-preview #overview-menu-toggle{display:none!important}
 .town-ledger-framed-preview body{margin-left:0!important;padding-left:0!important;padding-top:0!important}
 .town-ledger-framed-preview .workspace{display:block!important;height:100dvh!important;min-height:0!important}
 .town-ledger-framed-preview .stage{height:100dvh!important;border:0!important;border-radius:0!important}
 .town-ledger-framed-preview .context{display:none!important}
 .town-ledger-framed-preview .screen{border:0!important;border-radius:0!important}
 .town-ledger-framed-preview .cryer-overview-layout{display:block!important}
 .town-ledger-framed-preview .cryer-overview-sidebar{display:none!important}
 .town-ledger-framed-preview .strip,.town-ledger-framed-preview header>.brand{display:none!important}
 .town-ledger-framed-preview .wrap>header{justify-content:flex-end;padding:18px 0}
 .town-ledger-framed-preview .wrap{max-width:1280px!important}
 /* The page-owned year selectors are the visible controls. Keep the legacy
    shared picker in the hidden navigation only as a compatibility target for
    its state adapter; do not create another, space-consuming global toolbar. */
 .town-ledger-framed-preview #period-context{display:none!important}
 @media(max-width:650px){.town-ledger-framed-preview .wrap{padding-left:18px!important;padding-right:18px!important}}
 `;document.head.appendChild(style);
 function post(type,values={}){if(['ready','route'].includes(type)&&routeParticipation())return;parent.postMessage({channel,type,...values},'*');}
 function view(){const u=new URL(location.href);u.pathname=canonicalPath(u.pathname);if(document.body.dataset.route==='source-record'&&window.cryerSources?.capture())u.searchParams.set('record',window.cryerSources.capture());else u.searchParams.delete('record');return decodeURIComponent(u.pathname.slice(root.pathname.length))+u.search+u.hash;}
 let applyingHousehold=false;
 function household(){const home=document.getElementById('hh-home')||document.getElementById('review-household-home'),location=document.getElementById('hh-location')||document.getElementById('review-household-location');return home&&location?{home:home.value.replace(/,/g,''),location:location.value,example:false}:null;}
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href]');if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||a.target==='_blank')return;
  const url=new URL(a.getAttribute('href'),location.href);
  // Return through the parent router, keeping the loaded calculator and its choices.
  if(url.pathname===new URL('../index.html',root).pathname&&url.hash==='#brief'){event.preventDefault();event.stopImmediatePropagation();post('overview');return;}
  const section=url.pathname===new URL('index.html',root).pathname?participationRoutes[url.hash.slice(1)]:null;
  if(section){event.preventDefault();event.stopImmediatePropagation();post('participation',{section});return;}
  if(url.pathname===new URL('index.html',root).pathname&&url.hash==='#reference-budget-process'){
   event.preventDefault();event.stopImmediatePropagation();post('navigate',{view:'index.html#reference-budget-process'});return;
  }
  if(url.pathname===new URL('index.html',root).pathname&&['#gf-outlook','#gf-classic-overview'].includes(url.hash)){event.preventDefault();event.stopImmediatePropagation();post('navigate',{view:'Cryer-Future-Outlook-General-Fund-Source-Links-2026-10-16.html'});return;}
  if(document.body.dataset.route==='welcome'&&url.pathname===location.pathname&&url.hash==='#relationships'){event.preventDefault();event.stopImmediatePropagation();post('overview');return;}
  if(url.href.startsWith(root.href)&&url.pathname!==location.pathname&&url.pathname.endsWith('.html')){
   const h=household();if(h)post('household',{household:h});event.preventDefault();event.stopImmediatePropagation();post('navigate',{view:decodeURIComponent(url.pathname.slice(root.pathname.length))+url.search+url.hash});
  }
 },true);
 window.addEventListener('hashchange',()=>{
  const route=decodeURIComponent(location.hash.slice(1));
  // The hash change already has a history entry; rendering it must not add another.
  if(window.cryerReview?.routes[route]&&document.body.dataset.route!==route)window.cryerReview.show(route,{replace:true});
  setTimeout(()=>post('route',{view:view()}),0);
 });
 window.addEventListener('cryer:route',()=>setTimeout(()=>post('route',{view:view()}),0));
 window.addEventListener('townledger:route',()=>setTimeout(()=>post('route',{view:view()}),0));
 for(const type of ['input','change'])document.addEventListener(type,e=>{if(!applyingHousehold&&['hh-home','hh-location','review-household-home','review-household-location'].includes(e.target.id)){const h=household();if(h)post('household',{household:h});}});
 document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')setTimeout(()=>post('route',{view:view()}),0);});
 window.addEventListener('message',event=>{
  if(event.source!==parent||event.data?.channel!==channel||event.data.type!=='household')return;
  const h=event.data.household;if(!h||typeof h.home!=='string'||!['inside','outside'].includes(h.location))return;
  const home=document.getElementById('hh-home')||document.getElementById('review-household-home'),loc=document.getElementById('hh-location')||document.getElementById('review-household-location');
  if(home&&loc){applyingHousehold=true;try{home.value=h.home;home.dispatchEvent(new Event('input',{bubbles:true}));loc.value=h.location;loc.dispatchEvent(new Event('change',{bubbles:true}));}finally{applyingHousehold=false;}}
 });
 post('ready',{view:view()});
})();
