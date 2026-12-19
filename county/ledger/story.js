'use strict';
window.countyStory=(()=>{
  const $=id=>document.getElementById(id), m=n=>'$'+(n/1e6).toFixed(1)+'m';
  const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const colors=['#21656c','#316c8c','#765a3b','#3d6e60','#4e618c','#805643','#595b63','#827239'];
  const context={education:'Orange County government helps fund two separate school systems: Orange County Schools and Chapel Hill–Carrboro City Schools. Each has its own school board and also receives state and federal money. Student numbers help determine staffing needs; usable classroom space helps assess whether buildings should be renovated, replaced or expanded. County funding per student shows the local contribution, not the full cost of educating a child. <a href="#schools">See who funds the schools and how spending choices are made →</a>',
    'human-services':'This pays for health, social services, aging, housing and libraries. The cost can change as residents’ needs, outside funding and County responsibilities change.',
    'public-safety':'This includes Sheriff and detention services, emergency services and related work. Town police and fire districts have their own responsibilities and budgets, so this is not the cost of every public-safety service residents receive.',
    'support-services':'This pays for buildings, finance and technology used across County government. Costs charged to different departments and purchases that happen only once can affect the year-to-year comparison.',
    'community-services':'This includes parks, planning and related services. Some related work is paid through separate County accounts, so this block does not cover every dollar spent on it.',
    'general-government':'County management, elections, tax administration and records are included. This category is broader than elected officials’ costs.',
    transfers:'This money moves from the County’s main budget to other County accounts. The largest FY27 transfer helps pay loans. Counting the receiving account’s spending again would count the same money twice.',
    direct:'The FY25 audit lists these loan payments directly in the main budget, separate from service categories. They are also separate from money transferred to the debt-payment account.'};
  function route(scroll=true){
    const raw=decodeURIComponent(location.hash.slice(1)||'big-picture');
    const target=$(raw), section=target?.closest('main>section');
    if(!section)return;
    if(raw==='forecast-assumptions'&&Number($('gap-year').value)<2028){$('gap-year').value='2029';$('gap-year').dispatchEvent(new Event('change'));}
    const overview=section.classList.contains('overview-part');
    const sections=[...document.querySelectorAll('main>section')];
    $('main').classList.add('chapter-active');
    sections.forEach(s=>s.hidden=overview?!s.classList.contains('overview-part'):s!==section);
    let parent=target;
    while(parent&&parent!==section){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}
    const chapters=[...document.querySelectorAll('aside nav a')];
    const chapter=target.closest('#refund-risk') || section;
    const current=chapters.find(a=>a.hash==='#'+chapter.id)
      || chapters.find(a=>a.hash==='#'+(overview?'big-picture':section.id));
    chapters.forEach(a=>{
      const active=a===current;
      if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      if(active&&a.closest('details'))a.closest('details').open=true;
    });
    if(scroll){target.scrollIntoView({block:'start'});if(!/^(A|BUTTON|INPUT|SELECT|SUMMARY)$/.test(target.tagName)){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}
  }
  function init(b,h,f,t){
    let selected='education';
    const host=$('spending-explorer');
    host.innerHTML='<div class="controls"><label for="spending-year">Spending view<select id="spending-year"><option value="2027">FY2027 · adopted budget</option><option value="2026">FY2026 · adopted budget</option><option value="2025">FY2025 · results from the audit</option></select></label></div><div id="spending-blocks"></div><div id="spending-selected" class="spending-focus" aria-live="polite"></div>';
    function entries(p){return [...p.groups.map(g=>({id:g.id,label:g.label,value:g.value})),{id:'transfers',label:'Money moved to other County accounts',value:p.transfersOut},...(p.directDebtService?[{id:'direct',label:'Loan payments made directly',value:p.directDebtService}]:[])].sort((a,b)=>b.value-a.value);}
    function select(id){
      selected=id;
      const year=Number($('spending-year').value),p=b.spending.periods.find(p=>p.fiscalYear===year),list=entries(p),g=list.find(g=>g.id===id);
      if(!g)return;
      host.querySelectorAll('[data-spending]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.spending===id)));
      const historical=id==='transfers'?b.spending.periods.slice().reverse().map(p=>({year:p.fiscalYear,value:p.transfersOut,status:p.fiscalYear===2025?'actual':'budget',source:p.sources[0].url})):id==='direct'?[{year:2025,value:p.directDebtService,status:'actual',source:p.sources[0].url}]:b.functionHistory.periods.map(p=>({year:p.fiscalYear,value:p.groups[id],status:'actual',source:p.source}));
      const max=Math.max(...historical.map(p=>p.value));
      const old=b.spending.periods.find(p=>p.fiscalYear===2026),oldValue=id==='transfers'?old.transfersOut:old.groups.find(g=>g.id===id)?.value;
      const change=year===2027&&oldValue?`<p class="spending-insight">${m(g.value)} budgeted in FY27 — ${m(Math.abs(g.value-oldValue))} ${g.value>=oldValue?'more':'less'} than FY26 (${((g.value/oldValue-1)*100).toFixed(1)}%).</p>`:'';
      const trendTitle=id==='transfers'?'Money moved to other accounts: FY25 results, then FY26–27 budgets':id==='direct'?'Loan payments reported directly in FY25':'How this spending changed · FY18–FY25 audits';
      $('spending-selected').innerHTML=`<p class="eyebrow">${(100*g.value/p.reportedTotal).toFixed(1)}% OF FY${String(year).slice(-2)} SPENDING IN THE MAIN ACCOUNT</p><h3>${safe(g.label)}</h3>${change}<p>${context[id]||''}</p><h4>${trendTitle}</h4><div class="spending-history" style="grid-template-columns:repeat(${historical.length},minmax(0,1fr))" aria-hidden="true">${historical.map(r=>`<div><strong>${m(r.value)}</strong><i style="height:${r.value/max*100}px"></i><span>FY${String(r.year).slice(-2)}</span>${id==='transfers'?'<span>'+r.status+'</span>':''}</div>`).join('')}</div><p class="scope">${id==='direct'?'We do not yet have a matching year-by-year comparison for this item.':id==='transfers'?'FY25 shows reported payments; FY26 and FY27 show approved budgets. These amounts move money to accounts for loans, major projects and other purposes.':'These are amounts in each year’s audited accounts, without adjusting for inflation. Moving costs between categories, one-time spending and a FY24 lease-accounting entry can affect the comparison. That lease entry records a cost without the same amount of cash being paid that year. Growth here is not a measure of inflation alone.'}</p><details><summary>Exact amounts and source records</summary><table><caption>${safe(g.label)} · ${id==='transfers'?'reported results and approved budgets':'audited amounts'}</caption><thead><tr><th scope="col">Year / results or budget</th><th scope="col" class="num">Amount</th></tr></thead><tbody>${historical.map(r=>`<tr><th scope="row"><a href="${safe(r.source)}" target="_blank" rel="noopener">FY${r.year} · ${r.status}</a></th><td class="num">${r.value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})}</td></tr>`).join('')}</tbody></table></details><p style="margin-top:16px">${id==='transfers'?'<a href="#transfers-table">See where the money goes →</a>':id==='direct'?'<a href="#debt">See the account used to pay loans →</a>':'<button type="button" class="action-link" id="spending-open-detail">See the departments and amounts →</button>'}</p>`;
      $('spending-open-detail')?.addEventListener('click',()=>{
        const period=$('service-period');period.value=year===2025?'2025':'budget';period.dispatchEvent(new Event('change'));
        const dest=$((year===2025?'audited-':'service-')+id);dest.open=true;dest.scrollIntoView({block:'start'});dest.querySelector('summary').focus({preventScroll:true});
      });
    }
    function draw(){
      const p=b.spending.periods.find(p=>p.fiscalYear===Number($('spending-year').value)),list=entries(p),total=p.reportedTotal;
      if(!list.some(g=>g.id===selected))selected='education';
      const parts=[list.slice(0,2),list.slice(2)];
      const block=(g)=>{const color=colors[list.indexOf(g)],tiny=g.value/total<.015;return `<button type="button" class="spending-block" data-spending="${g.id}" aria-pressed="${g.id===selected}" aria-label="${safe(g.label)}, ${m(g.value)}, ${(100*g.value/total).toFixed(1)} percent. Show trend and details" style="--tile:${color};flex:${g.value}">${tiny?'':`<span class="block-copy"><strong>${safe(g.label)}</strong>${g.value/total<.07?'':`<span>${m(g.value)} · ${(100*g.value/total).toFixed(1)}%</span>`}</span>`}</button>`;};
      $('spending-blocks').innerHTML=`<div class="spending-intro"><h3>Every block is part of the total.</h3><strong>${m(total)}</strong></div><p class="fine">FY${p.fiscalYear} ${p.fiscalYear===2025?'audited spending plus money moved to other County accounts':'approved spending in the County’s main budget'}. A larger block means more money. Choose a block or its label below to see what it pays for and how spending has changed.</p><div class="spending-map">${parts.map(part=>`<div class="spending-column" style="flex:${part.reduce((s,g)=>s+g.value,0)}">${part.map(block).join('')}</div>`).join('')}</div><div class="spending-key">${list.map((g,i)=>`<button type="button" data-spending="${g.id}" aria-pressed="${g.id===selected}" style="--tile:${colors[i]}">${safe(g.label)} · ${m(g.value)}</button>`).join('')}</div><p class="fine">Money moved to other County accounts is counted once. We do not add those accounts’ spending again. <a href="${safe(p.sources[0].url)}" target="_blank" rel="noopener">Spending source</a></p>`;
      $('spending-blocks').querySelectorAll('[data-spending]').forEach(el=>el.addEventListener('click',()=>select(el.dataset.spending)));
      select(selected);
    }
    $('spending-year').addEventListener('change',draw);draw();
    window.addEventListener('hashchange',()=>route());
    document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)route();});
    route(Boolean(location.hash));
  }
  return {init,route};
})();
