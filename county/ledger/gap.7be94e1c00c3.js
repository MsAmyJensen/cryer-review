'use strict';
const countyGap = (() => {
  const defaults = {property:2,sales:0,staff:4,other:3,students:0,unit:3};
  const byYear = (rows,key) => new Map(rows.map(r=>[Number(r[key]),r]));
  const sum = xs=>xs.reduce((a,b)=>a+b,0);
  const only = (side,items)=>sum(items.filter(x=>x.fund==='General Fund'&&/^Transfers/i.test(x.source_label)&&Math.sign(x.amount)===side).map(x=>Math.abs(x.amount)));
  function model(b,h,f,t,inputs={}) {
    const rates={...defaults,...inputs}, annual=byYear(h.history.annual,'fiscal_year');
    const rows=t.historical_rows.filter(r=>r.fiscal_year>=2018).map(r=>{
      const a=annual.get(r.fiscal_year), source=r.source.url+'#page='+r.source.pdf_pages[0];
      return {year:r.fiscal_year,status:'Audited actual',phase:'actual',funding:a.gf_revenue+only(1,r.financing_components),spending:a.gf_expenditure+only(-1,r.financing_components),source};
    });
    const a=h.fy2026, c=b.finance.fy27Adopted;
    const debt26=t.adopted_budget_context.find(r=>r.fiscal_year===2026).fund_details.find(d=>d.fund==='Debt Service Fund').transfers_in;
    const debt27=b.transfers27.debtServiceFund;
    rows.push({year:2026,status:'Original adopted budget',phase:'budget',funding:a.current_revenue_usd+a.transfers_in_usd,spending:a.general_fund_total_usd,debt:debt26,reserve:a.fund_balance_appropriated_usd,source:t.adopted_budget_context[0].source.url});
    rows.push({year:2027,status:'Original adopted budget',phase:'budget',funding:c.totalCurrentRevenue+c.transfersIn,spending:c.totalFundingAndAppropriation,debt:debt27,reserve:c.appropriatedFundBalance,source:b.finance.sources.fy27Ordinance.url});
    const schedule=byYear(f.debtForecast,'fiscal_year_ending_june_30'), amount=r=>r.published_projected_annual_debt_service;
    const baseDebt=amount(schedule.get(2027)), property=c.revenue.find(x=>x.key==='property_tax').amount,sales=c.revenue.find(x=>x.key==='sales_tax').amount;
    const fixedFunding=c.totalCurrentRevenue+c.transfersIn-property-sales;
    const personnel=b.personnel.base.value,school=c.separateSchoolMeasures.generalFundCurrentExpense, other=c.totalFundingAndAppropriation-debt27-personnel-school;
    for(let year=2028;year<=2039;year++){
      const n=year-2027, planned=schedule.get(Math.min(year,2036));
      const grow=(x,key)=>x*(1+rates[key]/100)**n;
      const debt=debt27+amount(planned)-baseDebt;
      const cashSchool=year===2028?3000000:6500000, crisis=year===2028?750000:3000000;
      const funding=Math.round(grow(property,'property')+grow(sales,'sales')+fixedFunding);
      const payroll=Math.round(grow(personnel,'staff')), schoolAid=Math.round(grow(grow(school,'students'),'unit')), otherCosts=Math.round(grow(other,'other'));
      rows.push({year,status:year>2036?'Scenario · debt placeholder':'Town Ledger scenario',phase:'scenario',funding,spending:payroll+schoolAid+otherCosts+cashSchool+crisis+debt,debt,payroll,schoolAid,otherCosts,cashSchool,crisis,planned,source:f.capital.source+'#page=240'});
    }
    return rows.map(r=>({...r,gap:r.spending-r.funding}));
  }
  const cash=x=>'$'+(Math.abs(x)/1e6).toFixed(1)+'m';
  // Explain changes in the existing model; do not change the model itself.
  function gapDrivers(row,base,bundle){
    const payroll=bundle.personnel.base.value;
    const school=bundle.finance.fy27Adopted.separateSchoolMeasures.generalFundCurrentExpense;
    const other=base.spending-base.debt-payroll-school;
    return [
      {label:'County employee pay and benefits',amount:row.payroll-payroll},
      {label:'County help with running schools',amount:row.schoolAid-school},
      {label:'Money moved to pay loans',amount:row.debt-base.debt},
      {label:'Other spending',amount:row.otherCosts-other},
      {label:'Extra school projects paid without borrowing',amount:row.cashSchool},
      {label:'Estimated cost to run the Crisis Care Center',amount:row.crisis},
      {label:'Change in income',amount:base.funding-row.funding}
    ];
  }
  function driverStory(row,base,bundle){
    const items=gapDrivers(row,base,bundle), ranked=items.filter(i=>i.amount>0).sort((a,b)=>b.amount-a.amount);
    const max=Math.max(1,...items.map(i=>Math.abs(i.amount)));
    const pressures=ranked.slice(0,2).map(i=>`<strong>${i.label.toLowerCase()}</strong> (${cash(i.amount)} added)`).join(' and ');
    const change=row.gap-base.gap, total=items.reduce((n,i)=>n+i.amount,0);
    const signed=x=>(x<0?'−':'+')+cash(x);
    const exact=x=>(x<0?'−':'+')+'$'+Math.abs(x).toLocaleString('en-US');
    const outcome=row.gap<0?'income above spending':'gap before using savings';
    return `<div class="driver-analysis"><h3>What drives this year’s gap?</h3><p>Compared with FY27, your assumptions change yearly spending by <strong>${signed(row.spending-base.spending)}</strong> and income by <strong>${signed(row.funding-base.funding)}</strong>. The result is <strong>${cash(row.gap)} ${outcome}</strong> in FY${row.year}.</p><p>${ranked.length?`The biggest pressures on the gap in this example are ${pressures}.`:'None of the changes in this example widens the FY27 gap.'} These are changes in one year’s budget, not costs added up across all the years.</p><details><summary>See how each driver changes the gap</summary><p class="fine">Compared with FY27: rust adds to the yearly gap; teal reduces it. Every bar starts at zero and uses the same dollar scale. Amounts are rounded here; exact arithmetic is below.</p><div class="driver-impact-bars">${items.sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount)).map(i=>`<div class="driver-impact ${i.amount<0?'reduces':''}"><span>${i.label}</span><strong>${signed(i.amount)}</strong><div aria-hidden="true"><i style="width:${100*Math.abs(i.amount)/max}%"></i></div></div>`).join('')}</div><p><strong>${cash(base.gap)}</strong> FY27 gap ${change<0?'−':'+'} <strong>${cash(change)}</strong> net change = <strong>${row.gap<0?'−':''}${cash(row.gap)}</strong> ${outcome}.</p><details><summary>Exact amounts and what the comparison includes</summary><div class="table-scroll" tabindex="0" role="region" aria-label="Changes to the yearly gap compared with FY27"><table><caption>FY${row.year} what-if example · change from FY27</caption><thead><tr><th scope="col">Driver</th><th scope="col">Effect on yearly gap</th></tr></thead><tbody>${items.map(i=>`<tr><th scope="row">${i.label}</th><td class="num">${exact(i.amount)}</td></tr>`).join('')}<tr><th scope="row">Net change in the gap</th><td class="num">${exact(total)}</td></tr></tbody></table></div><p>Employee costs, school support and other spending follow the growth rates you choose. Loan-payment transfers follow the changes in the County’s plan. Extra school project spending and estimated Crisis Care running costs are already included in the model. Greater income reduces the gap; lower income increases it. This explains the existing calculation and does not add these costs again.</p></details></details><p class="fine">This is a Town Ledger what-if example, not an adopted budget or a forecast of your tax bill.${row.year>2036?' Loan payments repeat FY36 because later figures are missing.':''}</p></div>`;
  }
  const svgChart=(all,year,forward)=>{
    const rows=all.filter(r=>r.year>=(year<2025?2018:2025));
    const W=1080, left=65, right=1045, step=(right-left)/(rows.length-1), X=y=>left+(y-rows[0].year)*step;
    const max=Math.ceil(Math.max(...rows.flatMap(r=>[r.funding,r.spending]))/100000000)*100000000;
    const Y=v=>280-v/max*180, debtY=v=>495-v/100000000*125;
    const active=all.find(r=>r.year===year),plan=new Map(forward.debtForecast.map(r=>[r.fiscal_year_ending_june_30,r]));
    const value=v=>(v<0?'−':'+')+(Math.abs(v)/1e6).toFixed(1);
    const lines=['funding','spending'].map(k=>rows.slice(1).map((r,i)=>{
      const prev=rows[i],dash=r.year>2036?'2 5':r.phase==='scenario'?'6 4':'';
      return `<path class="gap-${k}" fill="none" stroke-width="3" ${dash?`stroke-dasharray="${dash}"`:''} d="M${X(prev.year)},${Y(prev[k])} L${X(r.year)},${Y(r[k])}"/>`;
    }).join('')).join('');
    const bars=rows.map(r=>{
      const p=plan.get(r.year),w=Math.min(32,step*.65),x=X(r.year)-w/2;
      if(!p)return r.year>2036?`<rect x="${x}" y="${debtY(plan.get(2036).published_projected_annual_debt_service)}" width="${w}" height="${495-debtY(plan.get(2036).published_projected_annual_debt_service)}" fill="url(#debt-hatch)" stroke="#91a5aa" stroke-dasharray="2 3"/>`:'';
      const existing=p.existing_debt_service, fresh=p.new_and_authorized_but_unissued_debt_service;
      return `<rect x="${x}" y="${debtY(existing)}" width="${w}" height="${495-debtY(existing)}" fill="#71979c"/><rect x="${x}" y="${debtY(existing+fresh)}" width="${w}" height="${125*fresh/1e8}" fill="#a86b32"/>`;
    }).join('');
    const marker=(y,label,id,dy=0)=>`<a href="#${id}" aria-label="FY${y}: ${label==='A'?'school loan costs':label==='B'?'Crisis Care Center loan costs':'planned school borrowing'} in the County budget update. Open project details"><circle cx="${X(y)}" cy="${345+dy}" r="12" fill="#183a4d"/><text class="chart-marker" x="${X(y)}" y="${349+dy}" text-anchor="middle">${label}</text></a>`;
    return `<figure class="gap-figure"><figcaption><strong>Funding, spending and the debt inside the plan</strong></figcaption><div class="gap-legend"><span><b class="gap-funding-key">━</b> Income before using savings</span><span><b class="gap-spending-key">━</b> Spending</span><span>Dashed: what-if example</span><span>Dotted: repeats FY36 loan payments</span></div><p class="chart-help">Follow each year down to its debt bar. A, B and C explain the project costs discussed in the County’s budget update. On a small screen, scroll the chart sideways.</p><div class="aligned-chart" tabindex="0" role="region" aria-label="Funding gap and debt timeline, scroll horizontally"><svg viewBox="0 0 ${W} 548" role="img" aria-labelledby="county-gap-svg-title county-gap-svg-desc"><title id="county-gap-svg-title">Funding, spending and planned debt from FY${rows[0].year} to FY2039</title><desc id="county-gap-svg-desc">Selected FY${year}: ${cash(active.funding)} funding, ${cash(active.spending)} spending, ${cash(active.gap)} ${active.gap>=0?'gap':'funding above spending'}. Annual gap labels are millions of dollars. Debt bars show yearly payments on existing loans and planned new borrowing paid through the main County budget. Project labels link to the County’s notes on upcoming costs, not a separate payment amount for each project.</desc><defs><pattern id="debt-hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,6L6,0" stroke="#b2c2c5"/></pattern></defs><rect x="${X(2027)+step/2}" y="27" width="${right-X(2027)-step/2+23}" height="490" fill="#f5f7f4"/><text x="${left}" y="18" class="chart-heading">Yearly gap ($m): positive means spending exceeds income</text>${rows.map(r=>`<text class="chart-gap ${r.gap<0?'surplus':''}" x="${X(r.year)}" y="43" text-anchor="middle">${value(r.gap)}</text>`).join('')}<text x="${left}" y="77" class="chart-heading">Yearly income and spending · main County budget</text>${[0,max/2,max].map(v=>`<line class="gap-gridline" x1="${left}" x2="${right}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${left-8}" y="${Y(v)+4}" text-anchor="end">$${v/1e6}m</text>`).join('')}<line x1="${X(year)}" x2="${X(year)}" y1="50" y2="515" stroke="#a3b5b9" stroke-dasharray="3 4"/>${lines}${['funding','spending'].map(k=>`<circle class="gap-${k}" cx="${X(year)}" cy="${Y(active[k])}" r="4" fill="#fff" stroke-width="3"/>`).join('')}<text x="${left}" y="317" class="chart-heading">Yearly loan payments · main County budget</text>${[0,50000000,100000000].map(v=>`<line class="gap-gridline" x1="${left}" x2="${right}" y1="${debtY(v)}" y2="${debtY(v)}"/><text x="${left-8}" y="${debtY(v)+4}" text-anchor="end">$${v/1e6}m</text>`).join('')}${bars}${marker(2028,'A','school-borrowing',-10)}${marker(2028,'B','crisis-care-center',18)}${marker(2029,'C','school-borrowing',-10)}${rows.map(r=>`<text class="chart-year" x="${X(r.year)}" y="532" text-anchor="middle">FY${String(r.year).slice(-2)}</text>`).join('')}</svg></div><div class="debt-keys"><span><i style="background:#71979c"></i>Payments on existing loans</span><span><i style="background:#a86b32"></i>Payments on planned new borrowing</span><span>Hatched: repeats FY36; later figures missing</span></div><div class="chart-project-links"><a href="#school-borrowing">A · FY28 school loan costs</a><a href="#crisis-care-center">B · FY28 Crisis Care loan costs</a><a href="#school-borrowing">C · FY29 school borrowing</a></div><p class="fine">The County’s September 2026 budget slides discuss these costs. They do not show each project’s full principal-and-interest schedule. The labels mark budget years, not construction start dates. <a href="https://www.orangecountync.gov/AgendaCenter/ViewFile/Agenda/_09292026-2678#page=11" target="_blank" rel="noopener">FY28 source</a> · <a href="https://www.orangecountync.gov/AgendaCenter/ViewFile/Agenda/_09292026-2678#page=14" target="_blank" rel="noopener">FY29 source</a></p><details class="chart-notes"><summary>What is included in these charts?</summary><p>FY18–25 show the audited accounts; FY26–27 show the original approved budgets. FY28–39 show what could happen under the growth rates you choose. Each gap is one year’s difference, not the sum of all earlier gaps. For audited years, borrowing, property sales and savings can also affect the final result, so a gap here does not by itself tell us how much savings was used.</p><p>Loan payments are already included in spending. The bars show the County’s planned principal and interest for loans paid through its main budget. Article 46, Solid Waste and Sportsplex loan payments are separate. The spending calculation starts with money moved to the debt-payment account and changes it as the planned loan payments change. These are different accounting amounts. The FY27 loan-payment budget and long-term plan also differ by $255,887; the County’s documents do not explain why. <a href="#debt-budget-comparison">See exact figures and sources →</a></p><p>Comparable loan-payment bars are not available here before FY27. For FY37–39, the hatched bars repeat the FY36 total because the published schedule ends there. They are not verified payments for those later years. <a href="https://www.orangecountync.gov/DocumentCenter/View/39804#page=240" target="_blank" rel="noopener">County debt plan</a></p></details></figure>`;
  };
  function render(b,h,f,t) {
    const $=id=>document.getElementById(id);
    const year=$('gap-year');
    year.innerHTML=Array.from({length:22},(_,i)=>'<option value="'+(2018+i)+'">FY'+(2018+i)+(i<8?' · audited':i<10?' · adopted':i<19?' · scenario':' · debt placeholder')+'</option>').join('');
    year.value='2027';
    const keys=Object.keys(defaults);
    function update(){
      const rates=Object.fromEntries(keys.map(k=>{const n=$('g-'+k), v=n.valueAsNumber;return [k,Number.isFinite(v)?Math.max(Number(n.min),Math.min(Number(n.max),v)):defaults[k]]}));
      const rows=model(b,h,f,t,rates),selected=Number(year.value),r=rows.find(a=>a.year===selected);
      $('gap-story').innerHTML=svgChart(rows,selected,f);
      const label=r.phase==='budget'?'planned from savings to cover the gap':r.phase==='actual'?(r.gap>=0?'more spent than came in on this chart':'more came in than was spent on this chart'):(r.gap>=0?'gap in this what-if example, before using savings':'income above spending in this what-if example');
      const note=r.year===2027?'The approved budget includes $23.3m in school loan payments. The amount above is money moved from the County’s main budget to its debt-payment account, including both County and school loans. It does not tell us the payment for each project.':
        r.phase==='scenario'?'This is the estimated amount moved from the main budget to pay loans. It follows changes in the County’s planned total loan payments. The County’s published table does not split each year’s principal and interest between individual projects. '+(r.year>2036?'This year repeats FY36’s amount because a later County payment schedule is missing.':''):'This is money moved from the County’s main budget to the account used to pay loans. It is already included in spending above.';
      const debtRef=r.phase==='scenario'?'https://www.orangecountync.gov/AgendaCenter/ViewFile/Agenda/_09292026-2678#page=11':r.source+'#page=5';
      const pct=r.debt?Math.max(0,Math.min(100,100*r.debt/r.spending)):0;
      $('gap-year-detail').innerHTML='<div class="gap-breakdown"><p><strong>FY'+r.year+' · '+(r.phase==='actual'?'results from the audit':r.phase==='budget'?'original approved budget':r.year>2036?'what-if example · debt placeholder repeats FY36':'what-if example')+'</strong></p><p>'+cash(r.funding)+' income before using savings · '+cash(r.spending)+' spending</p><p><strong>'+cash(r.gap)+'</strong> '+label.toLowerCase()+'.</p>'+
        (r.debt?'<div class="gap-bar" aria-hidden="true"><span style="width:'+(100-pct)+'%"></span><span style="width:'+pct+'%"></span></div><p>'+cash(r.spending-r.debt)+' other spending · <strong>'+cash(r.debt)+'</strong> '+(r.phase==='scenario'?'estimated amount moved to pay loans':'moved to the loan-payment account')+' <button type="button" class="ref-circle" aria-controls="gap-debt-note" aria-expanded="false" aria-label="What is behind the debt amount?">i</button></p><div class="debt-note" id="gap-debt-note" hidden><p>'+note+'</p><a href="'+debtRef+'" target="_blank" rel="noopener">Source (opens in a new tab)</a></div>':'')+
        (r.phase==='scenario'?'<p class="fine">Includes '+cash(r.schoolAid)+' to help schools run. This example is not a County forecast or a future tax bill.</p>':'')+'</div>'+
        (r.phase==='scenario'?driverStory(r,rows.find(a=>a.year===2027),b):'');
      const info=$('gap-year-detail').querySelector('button');
      if(info)info.addEventListener('click',()=>{const box=$('gap-debt-note');box.hidden=!box.hidden;info.setAttribute('aria-expanded',String(!box.hidden));});
    }
    year.addEventListener('change',update);
    for(const k of keys){$('g-'+k).addEventListener('input',update);$('g-'+k).addEventListener('change',update);}
    $('g-reset').addEventListener('click',()=>{for(const k of keys)$('g-'+k).value=defaults[k];update();});
    update();
  }
  return {model,render,gapDrivers};
})();
if(typeof module!=='undefined')module.exports=countyGap;
