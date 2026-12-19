(() => {
'use strict';
const $ = id => document.getElementById(id);
const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const known = x => typeof x === 'number' && Number.isFinite(x);
const money = x => known(x) ? dollars.format(x) : 'Not available';
const short = x => known(x) ? '$'+(x/1e6).toFixed(1)+'m' : 'Not available';
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href = x => {
  try{const u=new URL(x,location.href); return /^https?:$/.test(u.protocol)?esc(u.href):null;}
  catch{return null;}
};
const link = (url,title) => href(url) ? `<a href="${href(url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title);
const refs = sources => (sources || []).map(s => link(s.url,s.label||s.title)).join(' · ');
const moneyTable = (caption, headings, rows) =>
  `<div class="table-scroll" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${headings.map((h,i)=>`<th scope="col"${i?' class="num"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.label)}</th>${r.values.map(v=>`<td class="num">${money(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const two = (caption,rows,label='Amount') => moneyTable(caption,['Item',label],rows.map(([key,value])=>({label:key,values:[value]})));
const signed = (a,b) => known(a)&&known(b) ? b-a : null;
const options = (id,entries,selected) => {
  $(id).innerHTML=entries.map(([val,label])=>`<option value="${esc(val)}"${String(val)===String(selected)?' selected':''}>${esc(label)}</option>`).join('');
};
const details = (title, sum, inner, opened=false, id='') =>
  `<details class="budget-row"${opened?' open':''}${id?' id="'+esc(id)+'"':''}><summary><span><b>${esc(title)}</b><strong>${esc(sum)}</strong></span></summary>${inner}</details>`;
const share = (num,denom) => Math.max(0,Math.min(100,100*num/denom));
const slug=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const labels={
  'general-government':['County management, tax administration, elections, records and related services.','General Government'],
  'support-services':['Buildings, finance, technology and other support. Costs shared or moved between departments can reduce a line.','Support Services'],
  'public-safety':['Sheriff and detention, emergency services and other public safety work. Fire-district funds are separate.','Public Safety'],
  'community-services':['Parks, planning and related services. Some related operations have their own funds.','Community Services'],
  'human-services':['Social services, health, aging, housing and libraries.','Human Services'],
  education:['County support for education. The districts also receive other money; school construction and loan payments appear elsewhere.','Education']
};
const transferKeys={
  schoolCapital:'School capital',countyCapital:'County capital',healthDental:'Health and Dental Fund',
  affordableHousing:'Community Development / Affordable Housing',debtServiceFund:'Debt Service Fund'
};
const readerNotes={
  "Outgoing interfund transfers shown separately; do not treat downstream spending as an additional expense on this footing.": "Money moved to other County accounts is shown separately. Do not add the receiving account’s spending again; that would count the same money twice.",
  "Any direct General Fund debt service embedded in appropriations has not been isolated; this is not an assertion of a debt-free total.": "Some loan payments may be included within these budget lines. We have not separated them out, so these totals should not be described as spending with all debt removed.",
  "Budget-book amounts are appropriations, not bills paid. Non-departmental adjustments retain their reported signs.": "The budget book shows permission to spend, not bills already paid. Adjustments made outside department budgets keep the positive or negative amounts shown in the source.",
  "The six audited current functions sum to $250,268,416; add $2,114,291 direct General Fund principal and interest to get $252,382,707 of expenditures before transfers. Gross transfers out add $39,020,345.": "The six service categories add to $250,268,416. Add $2,114,291 in loan principal and interest paid directly from the main account, and spending is $252,382,707. Another $39,020,345 was moved to other County accounts.",
  "Use function totals for broad comparison; department reporting has changed. For example FY25 audit reports Solid Waste Management and municipal recreation separately in Community Services and uses a combined Housing, Human Rights and Community Development row. The FY27 budget book’s FY25 recast figures are not used in this audited view. The official audit lists FY25 Fair Funding; FY27 lists School Health and Safety Contracts. They are not assumed to be identical.": "Broad service categories are more comparable than individual departments because the reporting has changed. For example, the FY25 audit lists Solid Waste Management and municipal recreation separately, but combines Housing, Human Rights and Community Development. We use the original FY25 audit here, not the rearranged FY25 figures in the FY27 budget book. “Fair Funding” in FY25 and “School Health and Safety Contracts” in FY27 are kept separate because we have not established that they pay for the same thing.",
  "The operating budget includes $1,682,392 in planned use of fund balance. Renewal and replacement capital is separately authorized.": "The day-to-day budget plans to use $1,682,392 from savings. Major repairs and replacements have separate budget approval, shown below.",
  "The $1.94 million renewal budget uses $1.74 million debt financing and the same $200,000 Sportsplex transfer shown in operations. It is not a second $200,000 cost.": "The $1.94 million repair and replacement budget would use $1.74 million in borrowing and $200,000 moved from the Sportsplex operating account. That same $200,000 appears in both accounts; it is one payment, not two."
};
const readerNote=text=>readerNotes[text]||text;
function renderFinance(bundle,history){
  const f=bundle.finance, fy26=history.fy2026, fy27=f.fy27Adopted, au=f.fy25Audited;
  const map26 = {
    'Property taxes':'property_tax','Sales taxes':'sales_tax','Licenses and permits':'licenses_and_permits',
    'Intergovernmental revenue':'intergovernmental','Charges for services':'service_charges',
    'Investment earnings':'investment_earnings','Miscellaneous':'miscellaneous'
  };
  const rev26=Object.fromEntries(fy26.financing.filter(r=>map26[r.label]).map(r=>[map26[r.label],r.amount_usd]));
  const property=fy27.revenue.find(r=>r.key==='property_tax').amount;
  const sales=fy27.revenue.find(r=>r.key==='sales_tax').amount;
  const fundingParts=[['Property tax',property],['Sales tax',sales],['Other income',fy27.totalCurrentRevenue-property-sales]];
  $('funding-profile').innerHTML=`<figure class="insight-panel"><figcaption><strong class="hero-number">${Math.round(100*(property+sales)/fy27.totalCurrentRevenue)}¢ of every $1</strong><span>of FY27 main-budget income comes from property and sales taxes.</span></figcaption><div class="funding-strip" aria-hidden="true">${fundingParts.map(([name,value],i)=>`<i class="funding-part-${i}" style="width:${100*value/fy27.totalCurrentRevenue}%"></i>`).join('')}</div><ul class="funding-key">${fundingParts.map(([name,value],i)=>`<li><i class="funding-part-${i}" aria-hidden="true"></i><span>${esc(name)}<b>${short(value)}</b></span></li>`).join('')}</ul><p class="fine">Approved FY27 income, before using savings or moving money in from another account. Exact amounts and budget sources are in the table below.</p></figure>`;
  const revenueLabel=s=>s==='Intergovernmental'||s==='Intergovernmental revenue'?'State, federal and other government support':s;
  const atoms=fy27.revenue.map(r=>({label:revenueLabel(r.label),values:[rev26[r.key],r.amount,signed(rev26[r.key],r.amount)]}));
  const sums=[['Income before money moved in and savings',fy26.current_revenue_usd,fy27.totalCurrentRevenue],
    ['Money moved from other County accounts',fy26.transfers_in_usd,fy27.transfersIn],['Planned use of savings',fy26.fund_balance_appropriated_usd,fy27.appropriatedFundBalance],
    ['Total funding',fy26.general_fund_total_usd,fy27.totalFundingAndAppropriation]];
  $('revenue-table').innerHTML=moneyTable('How the main budget is funded · approved budgets',['Item','FY26','FY27','Change'],
    [...atoms,...sums.map(([label,a,b])=>({label,values:[a,b,b-a]}))])+
    `<p class="fine">${link(fy26.financing[0].source_url+'#page=3','FY26 adopted ordinance')} · ${link(f.sources.fy27Ordinance.url+'#page=3','FY27 adopted ordinance, revenues')}</p>`;
  const oldT=fy26.functions.find(x=>x.label==='Transfers to other funds');
  const tf26=[oldT.children[0],...oldT.children[1].children];
  const tf27=Object.fromEntries(Object.entries(bundle.transfers27).map(([key,v])=>[transferKeys[key],v]));
  const rows=tf26.map(x=>({label:x.label,values:[x.amount_usd, Object.hasOwn(tf27,x.label)?tf27[x.label]:null,signed(x.amount_usd,tf27[x.label])]}));
  const total27=Object.values(tf27).reduce((x,y)=>x+y,0);
  $('transfers-table').innerHTML=moneyTable('Where money moves from the main budget',['Destination','FY26','FY27','Change'],
    [...rows,{label:'Total moved to other County accounts',values:[oldT.amount_usd,total27,total27-oldT.amount_usd]}])+
    `<p class="fine">The FY27 source does not list a separate transfer for Inspections. That does not mean the service has no operating budget. ${link(tf26[1].source_url+'#page=228','FY26 approved budget, transfers')} · ${link('https://www.orangecountync.gov/DocumentCenter/View/39803#page=239','FY27 approved budget, transfers')}</p>`;
  const years=history.history.annual;
  options('audit-year',years.map(r=>[r.fiscal_year,'FY'+r.fiscal_year]),2025);
  function audit(){
    const r=years.find(r=>r.fiscal_year===Number($('audit-year').value));
    const row=[['Income reported in the main account',r.gf_revenue],['Spending reported in the main account',r.gf_expenditure],
         ['Property tax, as classified in the audit',r.gf_property_taxes],['Sales tax',r.gf_sales_taxes]];
    $('audit-table').innerHTML=two(`FY${r.fiscal_year} main account: audited results`,row)+
      (r.fiscal_year===2025?details('Open the FY25 revenue mix','7 source lines',two('FY25 audited revenue categories',au.revenue.map(x=>[revenueLabel(x.label),x.amount]))):'')+
      `<p class="fine">These are results reported in the audit. Transfers and other ways of financing spending are reported separately, so subtracting these two totals does not give the final change in savings. ${link(r.source_url+'#page='+String(r.pdf_pages).match(/\d+/)?.[0],'Original audit, General Fund statement')}</p>`;
  }
  $('audit-year').addEventListener('change',audit);audit();
  const balance=au.fundBalance;
  $('reserves').querySelector('.grid article').insertAdjacentHTML('beforeend',details(
    'Open the FY25 audited balances',short(balance.total),
    two('June 30, 2025 General Fund balance',
      [['Total fund balance',balance.total],['Not earmarked for a specific purpose (unassigned)',balance.unassigned],['Legally restricted: stabilization reserve',balance.statutoryStabilizationRestricted],
      ['Set aside for health benefits',balance.healthBenefitsCommitted],['Set aside for the next budget year',balance.subsequentYearAssigned],
      ['Amounts that cannot be spent',balance.nonspendable]])+
      `<p class="fine">At June 2025, the amount not earmarked for a specific purpose equaled 16.9% of the spending measure used by the audit, just above the County’s 16% minimum. It is not all spare money. This older balance cannot tell us what remains after FY26 and FY27; we need a current balance before subtracting later uses of savings. ${link(f.sources.fy25Audit.url+'#page=32','FY25 audited balance sheet')}</p>`));
}
function renderServices(bundle){
  const periods=bundle.spending.periods, p27=periods.find(p=>p.fiscalYear===2027), p26=periods.find(p=>p.fiscalYear===2026);
  const past=periods.filter(p=>p.fiscalYear<2026);
  const block=document.createElement('div');
  if(past.length)block.innerHTML='<div class="controls"><label for="service-period">Service view<select id="service-period"></select></label></div><div id="service-groups"></div>';
  else block.innerHTML='<div id="service-groups"></div>';
  $('services-content').replaceChildren(block);
  function render(){
    const selection=$('service-period')?.value || 'budget';
    const compare=selection==='budget', now=compare?p27:past.find(x=>String(x.fiscalYear)===selection);
    const groups=[...now.groups].sort((a,b)=>b.value-a.value);
    const prevGroup=new Map(p26.groups.map(x=>[x.id,x]));
    $('service-groups').innerHTML=
      `<p class="fine"><strong>${compare?'FY26 and FY27 approved main-budget spending, before transfers to other County accounts':'FY'+now.fiscalYear+' results reported in the audit'}.</strong> ${esc(compare?'This compares approved department budgets, not final spending.':'These are the main account’s audited spending figures, with transfers to other County accounts shown separately.')}</p>`+
      groups.map(g=>{
        const old=compare?prevGroup.get(g.id):null;
        const children=g.departments||[], oldById=new Map((old?.departments||[]).map(x=>[x.id,x]));
        const rows=children.map(n=>({label:n.label,values:[oldById.get(n.id)?.value,n.value,signed(oldById.get(n.id)?.value,n.value)]}));
        if(compare)for(const n of old?.departments||[]){
          if(!children.some(x=>x.id===n.id))rows.push({label:n.label,values:[n.value,null,null]});
        }
        const info=`<p>${esc(labels[g.id]?.[0]||'This is the category used in the source.')}</p>
          <div class="meter" role="img" aria-label="${share(g.value,now.currentFunctionTotal||now.preTransferTotal||now.reportedTotal).toFixed(1)}% of these service-category totals"><i style="width:${share(g.value,now.currentFunctionTotal||now.preTransferTotal||now.reportedTotal)}%"></i></div>`;
        let table=children.length?(compare?moneyTable(g.label+' department budgets',['Department or use','FY26','FY27','Change'],
          [...rows,{label:g.label+' total',values:[old?.value,g.value,signed(old?.value,g.value)]}]):
          two(g.label+' audited details',children.map(n=>[n.label,n.value]))):'<p class="fine">We do not have verified department detail for this category.</p>';
        return details(g.label, money(g.value)+(compare?' · FY27':''),info+table,false,compare?'service-'+g.id:'audited-'+g.id);
      }).join('')+
      (!compare?two('Loan payments made directly from the main budget, separate from service categories',(now.directDebtBreakdown||[]).map(i=>[i.label,i.value]).concat([['Total loan payments made directly',now.directDebtService]])):'')+
      `<p class="fine">${refs(compare?now.sources:now.sources.filter(i=>!i.label.startsWith('FY27')))}${compare?' · '+refs(p26.sources.filter(s=>s.url.includes('32155'))):''}</p>`+
      (now.notes?.length?`<details><summary>What these totals include</summary><ul>${now.notes.map(n=>'<li>'+esc(readerNote(n))+'</li>').join('')}</ul></details>`:'');
  }
  if(past.length){options('service-period',[['budget','Compare FY26 and FY27 approved budgets'],...past.map(p=>[p.fiscalYear,`FY${p.fiscalYear} service spending from the audit`])],'budget');$('service-period').addEventListener('change',render);}
  render();
}
function renderFunctionTrend(bundle){
  const t=bundle.functionHistory, yrs=t.periods, order=Object.keys(labels);
  options('function-choice',order.map(k=>[k,labels[k][1]]),'public-safety');
  function render(){
    const k=$('function-choice').value,name=labels[k][1], max=Math.max(...yrs.map(y=>y.groups[k]));
    $('function-trend').innerHTML=`<div class="trend" aria-hidden="true">${yrs.map(y=>
       `<div><span>FY${y.fiscalYear}</span><span class="meter"><i style="width:${share(y.groups[k],max)}%"></i></span><strong>${short(y.groups[k])}</strong></div>`).join('')}</div>`+
       details('Open exact annual '+name+' amounts','Audited FY18–25',
         two(name+' · audited General Fund',yrs.map(y=>['FY'+y.fiscalYear,y.groups[k]]))+
         `<p class="fine">Individual audit statements: ${yrs.map(y=>link(y.source,'FY'+y.fiscalYear)).join(' · ')}</p>`)+
       `<p class="fine">Each bar starts at zero; its scale applies only to this service. Amounts are not adjusted for inflation. Costs moved between categories and accounting entries can affect comparisons. FY24 includes a large lease-accounting cost without an equal cash payment that year. These are broad service totals in the main budget, not all County spending or a history of each department.</p>`;
  }
  $('function-choice').addEventListener('change',render);render();
}
function renderPeople(bundle){
  const p=bundle.personnel, b=p.base, c=b.centralAdjustments;
  $('personnel-content').innerHTML=
    `<p class="callout"><strong>${money(b.value)}</strong> was budgeted for County employee pay and benefits in FY27. This is the approved budget, not final payroll, and excludes school-district employees.</p>`+
    details('How the employee-cost total adds up',money(b.value),
      two('FY27 approved employee costs',
        [['Pay and benefits in department budgets',b.departmentPersonnel],['Merit-pay adjustment across departments',c.merit],['Wage adjustment across departments',c.wage],
         ['Living-wage adjustment',c.livingWage],['Expected savings while jobs are vacant',c.hiringDelayAttrition],['Total County employee costs in the main budget',b.value]])+
      `<p class="fine">${refs(p.sources)}. School employees and employees paid through separate County accounts are outside this total.</p>`)+
    `<p>Try changing pay growth in <a href="#forecast-assumptions">Test the forecast assumptions</a> to see how it affects the gap. The <a href="/combined/?view=county">County view in Combined</a> also offers spending comparisons. We still need a consistent history of County staffing and employee costs by department to explain how this bill has changed over time.</p>`;
}
function renderDebt(forward){
  const data=forward.debtForecast;
  const max=Math.max(...data.map(r=>r.published_projected_annual_debt_service));
  $('debt-trend').innerHTML=`<figure class="insight-panel"><figcaption><strong class="hero-number">${short(data[0].published_projected_annual_debt_service)} → ${short(data.find(r=>r.fiscal_year_ending_june_30===2035).published_projected_annual_debt_service)}</strong><span>Yearly loan payments roughly double from FY27 to FY35 in the County plan.</span></figcaption><div class="debt-trend-bars" role="group" aria-label="Choose a year to see planned loan payments">${data.map(r=>`<button type="button" data-debt-year="${r.fiscal_year_ending_june_30}" aria-label="FY${r.fiscal_year_ending_june_30}: ${money(r.published_projected_annual_debt_service)} in planned loan payments. Show details"><span class="bar-space"><i style="height:${100*r.published_projected_annual_debt_service/max}%"></i></span><span>FY${String(r.fiscal_year_ending_june_30).slice(-2)}</span></button>`).join('')}</div><p class="fine">Every bar starts at zero. Choose one for the amounts below. This is the main-budget loan plan, including earlier loans and planned new borrowing; separate Article 46, Solid Waste and Sportsplex loans are outside it. The FY27 budget difference above remains unresolved.</p></figure>`;
  options('debt-year',[...data.map(r=>[r.fiscal_year_ending_june_30,'FY'+r.fiscal_year_ending_june_30]),...['2037','2038','2039'].map(y=>[y,'FY'+y+' (not in plan)'])],2029);
  function render(){
    const y=Number($('debt-year').value),r=data.find(x=>x.fiscal_year_ending_june_30===y);
    $('debt-trend').querySelectorAll('[data-debt-year]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.debtYear)===y)));
    $('debt-content').innerHTML=r ? two(`FY${y} County plan: yearly loan payments`,
      [['Payments on existing loans',r.existing_debt_service],['Estimated payments on planned new borrowing',r.new_and_authorized_but_unissued_debt_service],['Total yearly payments in the County plan',r.published_projected_annual_debt_service]])+
      (r.published_total_minus_components ? `<p class="fine">The published total is ${money(Math.abs(r.published_total_minus_components))} ${r.published_total_minus_components>0?'above':'below'} the two rows added together. The County’s source table has this same difference. We show its figures as published and leave the difference visible.</p>` : '')+
      `<p class="fine">The County estimates these payments would use ${esc(r.published_percentage_general_fund_revenue)}% of the revenue assumed in its main-budget debt calculation. Its target is no more than 15%. That percentage measures the share of revenue used for loans; it is not a property-tax rate. ${link(forward.capital.source+'#page=240','County capital plan: loan-payment table')}</p>`:
      '<p class="callout">The County’s published yearly loan-payment schedule ends in FY36. A missing amount for this year does not mean there will be no payments.</p>';
  }
  $('debt-trend').querySelectorAll('[data-debt-year]').forEach(button=>button.addEventListener('click',()=>{$('debt-year').value=button.dataset.debtYear;render();}));
  $('debt-year').addEventListener('change',render);render();
}
function renderCapital(data,bundle){
  const c=data.capital, yrs=Object.keys(c.annual_derived_total);
  options('capital-year',[['all','Ten-year plan (FY27–36)'],...yrs.map(y=>[y,'FY'+y])],'all');
  function render(){
    const y=$('capital-year').value, all=y==='all', value=all?c.published_total:c.annual_derived_total[y];
    const schools=c.categories.filter(r=>/^Schools -/.test(r.category)).reduce((n,r)=>n+(all?r.published_ten_year_total:r.annual[y]),0);
    $('capital-content').innerHTML=
      `<div class="insight-panel"><strong class="hero-number">${short(value)}</strong><p>${all?'Set out in the ten-year project plan':y==='2027'?'Approved for FY27 projects':'Planned for FY'+esc(y)+' projects'}. ${all?'The first year has budget approval; later years are plans for future budgets.':'This is budget authority or a plan, not a record of money already paid.'}</p><p>Projects for the two school districts account for <strong>${short(schools)}, about ${Math.round(100*schools/value)}% of this amount</strong>. The plan uses borrowing and other funding; this is not all new debt.</p><p class="fine">Exact total: ${money(value)}. Below, longer bars mean a larger share of this plan. Open a category for its yearly amounts.</p></div>`+
      [...c.categories].sort((a,b)=>(all?b.published_ten_year_total:b.annual[y])-(all?a.published_ten_year_total:a.annual[y])).map(r=>{
        const val=all?r.published_ten_year_total:r.annual[y];
        return `<div class="capital-category"><div class="capital-share" aria-hidden="true"><i style="width:${share(val,value)}%"></i></div>`+details(r.category,money(val),two('Annual planned amounts',yrs.map(n=>['FY'+n,r.annual[n]]))+
          `<p class="fine">${link(c.source+'#page='+r.source_pdf_page,'County capital plan: category and project details')}. This plan does not tell us how much has already been paid or promised in signed contracts.</p>`)+ '</div>';
      }).join('')+
      details('How the ten-year plan is funded','Where the money would come from',two('Planned funding over FY27–36',Object.entries(c.funding_sources_ten_year).map(([k,v])=>[k==='other_non_debt_sources'?'Other money that does not require borrowing':k.replace('Debt Financing','Borrowing').replace('Transfer from General Fund','Money from the main County budget'),v]))+
      '<p class="fine">These are funding sources for the plan, not extra spending on top of it.</p>');
  }
  $('capital-year').addEventListener('change',render);render();
}
function renderSchoolCapacity(){
  const rows=[
    ['Central',432,225,432,186],['Efland-Cheeks',473,445,473,427],
    ['Grady Brown',475,349,475,373],['Hillsborough',458,429,458,442],
    ['New Hope',540,489,540,576],['Pathways',407,313,407,354],
    ['River Park',510,443,510,390],['New elementary',null,null,600,null],
    ['Elementary total',3295,2693,3895,2748],
    ['A.L. Stanback',830,592,830,604],['Gravelly Hill',658,445,658,413],
    ['Orange Middle',658,562,658,490],['Cedar Ridge',1543,1146,1543,1189],
    ['Orange High',1384,1056,1384,1047],['District total shown',8368,6494,8968,6491]
  ];
  const num=x=>x===null?'Not assigned':x.toLocaleString('en-US');
  $('ocs-capacity').innerHTML='<div class="table-scroll" tabindex="0" role="region" aria-label="Orange County Schools campus enrollment and capacity"><table><caption>Orange County Schools · FY27 enrollment and FY30 forecast</caption><thead><tr><th scope="col">Campus</th><th scope="col">FY27 seats</th><th scope="col">FY27 students</th><th scope="col">FY30 seats</th><th scope="col">FY30 students</th></tr></thead><tbody>'+rows.map(([name,...values])=>'<tr><th scope="row">'+esc(name)+'</th>'+values.map(v=>'<td class="num">'+num(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="fine">November 16, 2026 SchoolCAMP report. Estimates may change; excludes Partnership Academy. The new school had no projected assignments in this table.</p>';
}
function renderFunds(b){
  $('fund-content').innerHTML=b.enterprise.map(f=>details(f.title,money(f.appropriation)+' · FY27',
     `<p>${esc(readerNote(f.note))}</p>`+two('FY27 approved funding',f.funding)+
     (f.uses?two('FY27 approved spending',f.uses):'')+
     `<p>Also approved for FY27 major repairs or projects: <strong>${money(f.capital)}</strong>.</p><p class="fine">${link(f.source,'Adopted operating ordinance')} · ${link(f.capitalSource,'Adopted capital ordinance')}</p>`)).join('')+
     `<p class="fine">These services have their own accounts, so we show each separately. The extra school tax in the Chapel Hill–Carrboro district also has its own account: ${money(b.finance.fy27Adopted.separateFunds.specialDistrictCHCCSTax)} in FY27, separate from the school aid funded across the whole county. <a href="https://www.orangecountync.gov/DocumentCenter/View/39306/Budget-Ordinance-FY2026-27#page=4">County ordinance</a></p>`;
}
const get=async url=>{const r=await fetch(url);if(!r.ok)throw new Error('Cannot load '+url);return r.json();};
Promise.all([get('data.json'),get('../history-data.json'),get('../forward-data.json'),get('../trend-data.json')]).then(([b,h,f,t])=>{
  $('tiles').innerHTML=[[b.finance.fy27Adopted.totalFundingAndAppropriation,'FY27 approved main budget'],[b.finance.fy25Audited.fundBalance.unassigned,'June 2025 balance not earmarked for a specific purpose'],[f.capital.published_total,'FY27–36 capital plan']].map(([v,t])=>`<div><strong>${short(v)}</strong><span>${esc(t)}</span></div>`).join('');
  renderFinance(b,h);renderServices(b);renderFunctionTrend(b);renderPeople(b);renderDebt(f);renderCapital(f,b);renderFunds(b);renderSchoolCapacity();countyGap.render(b,h,f,t);
  $('load-status').textContent='';
  window.countyStory?.init(b,h,f,t);
  const hash=location.hash.slice(1), el=hash.startsWith('service-')?$(hash):null;
  if(el){el.open=true;el.scrollIntoView();}
}).catch(err=>{
  console.error(err);
  $('load-status').textContent='Some County data could not load. No figures were substituted. Please refresh, or use the evidence links.';
});
})();
