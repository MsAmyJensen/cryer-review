'use strict';
(async function countyStory(){
  const $=s=>document.querySelector(s);
  const [trend,forward]=await Promise.all(['trend-data.json','forward-data.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw new Error('Data unavailable');return r.json();}));
  const money=n=>'$'+n.toLocaleString('en-US');
  const millions=n=>(n<0?'−':'')+'$'+(Math.abs(n)/1e6).toFixed(2)+'m';
  const amount=n=>'$'+(n/1e6).toFixed(1)+'m';
  const signed=n=>(n<0?'−':'+')+'$'+(Math.abs(n)/1e6).toFixed(2)+'m';
  const notes={
    2018:{title:'Nearly even, before other financing.',text:'Revenue and spending were close. Management reported sales-tax growth and spending restraint. The final fund-balance increase also reflects financing; it is not all spare cash.',page:30},
    2019:{title:'Stronger sales taxes helped the annual result.',text:'Management reported 8.4% sales-tax growth. Major school construction was happening in separate project accounts, so this chart does not show the full construction program.',page:30},
    2020:{title:'Revenue rose, but missed the revised budget.',text:'Both can be true: revenue was higher than the year before, but lower than the final budget expected. Management reported salary savings and limits on discretionary spending.',page:32},
    2021:{title:'Sales taxes recovered.',text:'General Fund sales taxes rose 14.1%. Management linked the rebound partly to federal stimulus and online sales. That recovery does not establish the same growth for future years.',page:24},
    2022:{title:'A rebound followed cautious pandemic budgeting.',text:'Management described stronger sales taxes and a cautious starting budget. Federal aid and borrowing in separate accounts should not be treated as lasting local revenue in this chart.',page:24},
    2023:{title:'Debt payments changed accounts, not disappeared.',text:'The County created a separate Debt Service Fund. Keeping both funds in this chart avoids making that move look like a service cut. Combined spending before transfers rose 3.9%.',page:25},
    2024:{title:'The jump is not all new cash spending.',text:'The year includes $8.45m of noncash lease-financing entries. After other financing, combined fund balance fell $1.56m, much less than the $10.41m space between the lines.',page:25},
    2025:{title:'Revenue grew, but the two accounts had different results.',text:'The General Fund gained $0.64m while the debt-payment fund fell $2.68m. Together they ended $2.03m lower. This does not by itself show a recurring deficit.',page:23}
  };
  const history=trend.historical_rows.map(r=>({...r,year:r.fiscal_year}));
  const debt=forward.debtForecast.map(r=>({...r,year:r.fiscal_year_ending_june_30}));
  const historySelect=$('#story-history-year'),debtSelect=$('#story-debt-year');
  function setupSelect(select,rows,param,fallback){select.innerHTML=rows.map(r=>`<option value="${r.year}">FY${r.year}</option>`).join('');const q=new URLSearchParams(location.search).get(param);select.value=rows.some(r=>String(r.year)===q)?q:String(fallback);}
  setupSelect(historySelect,history,'trend',2025);setupSelect(debtSelect,debt,'debt',2035);
  const save=(key,value)=>{const u=new URL(location.href);u.searchParams.set(key,value);window.history.replaceState(null,'',u);};
  const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
  function mark(container,year){container.querySelectorAll('[data-year]').forEach(p=>p.setAttribute('aria-pressed',String(p.dataset.year===String(year))));}
  function historyInsight(announce=true){const r=history.find(r=>r.year===Number(historySelect.value)),n=notes[r.year];
    save('trend',r.year);mark($('#story-history-chart'),r.year);
    $('#history-insight').innerHTML=`<p class="eyebrow">FY${r.year} · WHAT THIS MEANS</p><h3>${n.title}</h3><p class="insight-copy">${n.text}</p><div class="insight-numbers"><div><span>Reported revenue</span><strong>${amount(r.reported_revenue)}</strong></div><div><span>Spending + net transfers</span><strong>${amount(r.expenditure_plus_net_transfers_out)}</strong></div><div><span>Final fund-balance change</span><strong>${signed(r.audited_fund_balance_change)}</strong></div></div><p class="small">${r.year===2024?'Noncash lease entries make this an imperfect cash-cost comparison.':r.year===2025?'The separate $4.61m correction to opening General Fund balance concerns earlier years, not FY2025’s result.':'Fund balance is an accounting measure, not all cash freely available to spend.'} Other financing of ${millions(r.non_transfer_other_financing_net)} is included in the final result, not the revenue line.</p><div class="insight-links"><a href="evidence.html?trend=${r.year}#history">Explore this year’s evidence →</a>${link(r.source.url+'#page='+n.page,'Read the County’s explanation')}</div>`;
    if(announce)$('#history-status').textContent=`FY${r.year}. ${n.title} ${n.text}`;
  }
  function debtNote(r){const y=r.year;
    if(y===2027)return ['The starting year is below the policy target.','Most payments still relate to existing borrowing. The model already includes some planned or authorized-but-unissued debt.'];
    if(y===2028)return ['New borrowing takes a larger role.','Payments on existing debt fall, but new and authorized-but-unissued borrowing adds more. The total rises while remaining below the target.'];
    if(y===2029)return ['The first year above the 15% target.','Under the County’s assumptions, debt now uses more than $15 of every $100 in the model’s revenue measure. Other needs must fit around that larger commitment.'];
    if(y===2030)return ['New borrowing now accounts for more than half.','Payments on planned and authorized-but-unissued borrowing exceed payments on existing debt. Total debt payments remain above the policy target.'];
    if(y===2035)return ['The plan’s largest annual payment.','Debt takes about $18.10 of every $100 in the model’s revenue measure. Most of that payment comes from new or authorized-but-unissued borrowing.'];
    if(y===2036)return ['Payments ease slightly, but pressure remains.','The modeled annual payment is slightly lower than in FY2035. Its share of revenue also falls, but remains above the 15% policy target.'];
    return ['Falling old debt does not offset new payments.',`Payments on existing borrowing decline, but new and authorized-but-unissued debt payments rise by more. In FY${y}, the total takes ${r.published_percentage_general_fund_revenue.toFixed(2)}% of the model’s revenue measure.`];
  }
  function debtInsight(announce=true){const r=debt.find(r=>r.year===Number(debtSelect.value)),n=debtNote(r);save('debt',r.year);mark($('#story-debt-chart'),r.year);
    $('#debt-insight').innerHTML=`<p class="eyebrow">FY${r.year} · WHAT THIS MEANS</p><h3>${n[0]}</h3><p class="insight-copy">${n[1]}</p><div class="insight-numbers debt-numbers"><div><span>Annual debt payment</span><strong>${amount(r.published_projected_annual_debt_service)}</strong></div><div><span>Share of model revenue</span><strong>${r.published_percentage_general_fund_revenue.toFixed(2)}%</strong></div></div><p class="small">Existing borrowing: ${amount(r.existing_debt_service)}. New / authorized but unissued: ${amount(r.new_and_authorized_but_unissued_debt_service)}. These are annual payments, not the amount of debt outstanding. The model’s categories do not establish today’s cancellable share.</p><div class="insight-links"><a href="evidence.html?debt=${r.year}#debt">Explore this year’s evidence →</a>${link('https://www.orangecountync.gov/DocumentCenter/View/39804#page=240','Open the County’s debt model')}</div>`;
    if(announce)$('#debt-status').textContent=`FY${r.year}. ${n[0]} Annual payment ${amount(r.published_projected_annual_debt_service)}; ${r.published_percentage_general_fund_revenue.toFixed(2)}% of model revenue.`;
  }
  function draw({container,rows,select,lines,max,ticks,unit,kind,update}){
    const focus=container.contains(document.activeElement)?document.activeElement?.dataset:null;
    const w=Math.max(280,Math.min(1000,container.clientWidth)),h=w<500?250:320;
    const left=w<500?42:52,right=22,top=32,bottom=38;
    const x=i=>left+(w-left-right)*i/(rows.length-1),y=n=>top+(h-top-bottom)*(1-n/max);
    const path=key=>rows.map((r,i)=>(i?'L':'M')+x(i).toFixed(2)+','+y(r[key]).toFixed(2)).join(' ');
    let svg=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${kind==='history'?'Audited revenue and spending in millions of dollars, FY2018 to FY2025':'County modeled debt payments as a percentage of adjusted General Fund revenue, FY2027 to FY2036'}. Select a dot for its year. Value axis starts at zero."><text class="chart-axis-label" x="${left}" y="14">${unit}</text>`;
    svg+=ticks.map(t=>`<line class="chart-grid" x1="${left}" x2="${w-right}" y1="${y(t)}" y2="${y(t)}"/><text class="chart-tick" x="${left-9}" y="${y(t)+4}" text-anchor="end">${kind==='debt'?t+'%':t/1e6}</text>`).join('');
    if(kind==='debt')svg+=`<line class="policy-line" x1="${left}" x2="${w-right}" y1="${y(15)}" y2="${y(15)}"/><text x="${left+8}" y="${y(15)-8}" class="policy-label">15% target</text>`;
    svg+=lines.map(l=>`<path d="${path(l.key)}" class="chart-line ${l.style}"/>`).join('');
    svg+=lines.map((l,li)=>rows.map((r,i)=>`<g class="story-point ${l.style}" tabindex="0" role="button" data-year="${r.year}" data-line="${li}" aria-controls="${kind}-insight" aria-pressed="${String(r.year)===select.value}" aria-label="FY${r.year}, ${l.label}: ${kind==='debt'?r[l.key].toFixed(2)+' percent':money(r[l.key])}. Show year insight."><title>FY${r.year} · ${l.label}: ${kind==='debt'?r[l.key].toFixed(2)+'%':amount(r[l.key])}</title><circle class="point-hit" cx="${x(i)}" cy="${y(r[l.key])}" r="${w<500?14:18}"/><circle class="point-halo" cx="${x(i)}" cy="${y(r[l.key])}" r="10"/><circle class="point-dot" cx="${x(i)}" cy="${y(r[l.key])}" r="5"/></g>`).join('')).join('');
    svg+=rows.map((r,i)=>w<500&&i!==0&&i!==rows.length-1&&(i%2||i===rows.length-2)?'':`<text class="chart-tick" x="${x(i)}" y="${h-12}" text-anchor="middle">FY${String(r.year).slice(2)}</text>`).join('')+'</svg>';
    container.innerHTML=svg;
    container.querySelectorAll('.story-point').forEach(p=>{
      const choose=()=>{select.value=p.dataset.year;update();};
      p.addEventListener('click',()=>{choose();if(window.matchMedia('(max-width:850px)').matches)document.querySelector('#'+kind+'-insight').scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
      p.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}
        if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
          e.preventDefault();let i=rows.findIndex(r=>String(r.year)===p.dataset.year);i=e.key==='Home'?0:e.key==='End'?rows.length-1:Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowRight'?1:-1)));const next=container.querySelector(`[data-year="${rows[i].year}"][data-line="${p.dataset.line}"]`);next.focus();select.value=String(rows[i].year);update();
        }
      });
    });
    if(focus?.year)container.querySelector(`[data-year="${focus.year}"][data-line="${focus.line}"]`)?.focus();
  }
  const drawHistory=()=>draw({container:$('#story-history-chart'),rows:history,select:historySelect,lines:[{key:'reported_revenue',label:'reported revenue',style:'revenue'},{key:'expenditure_plus_net_transfers_out',label:'spending including net transfers',style:'spending'}],max:350e6,ticks:[0,100e6,200e6,300e6],unit:'$ millions · not adjusted for inflation',kind:'history',update:historyInsight});
  const drawDebt=()=>draw({container:$('#story-debt-chart'),rows:debt,select:debtSelect,lines:[{key:'published_percentage_general_fund_revenue',label:'debt payment share of model revenue',style:'revenue'}],max:20,ticks:[0,5,10,15,20],unit:'Debt payments per $100 of model revenue',kind:'debt',update:debtInsight});
  historySelect.addEventListener('change',()=>historyInsight());debtSelect.addEventListener('change',()=>debtInsight());
  historyInsight(false);debtInsight(false);drawHistory();drawDebt();
  let lastWidths='';new ResizeObserver(()=>{const widths=[$('#story-history-chart').clientWidth,$('#story-debt-chart').clientWidth].join(',');if(widths!==lastWidths){lastWidths=widths;drawHistory();drawDebt();}}).observe(document.querySelector('main'));
  document.documentElement.dataset.storyReady='true';
})().catch(error=>{console.error(error);document.querySelectorAll('.story-chart').forEach(el=>{el.innerHTML='<p role="alert">The chart could not load. <a href="evidence.html">Open the detailed evidence</a> or refresh this page.</p>';});});
