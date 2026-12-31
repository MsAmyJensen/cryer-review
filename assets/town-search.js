/* Local topic search: no requests, cookies, storage, analytics or third-party code. */
(() => {
 'use strict';
 const header=document.getElementById('unav');
 if(!header || !header.querySelector('#site-search-form'))return;
 header.insertAdjacentHTML('afterend',"<dialog id=\"site-search-dialog\" data-clarity-mask=\"True\" class=\"site-search-dialog\" aria-labelledby=\"site-search-title\" aria-describedby=\"site-search-scope\"><div class=\"search-heading\"><h2 id=\"site-search-title\">Search Town Ledger</h2><button id=\"site-search-close\" type=\"button\" aria-label=\"Close search\">Close <span aria-hidden=\"true\">×</span></button></div><p id=\"site-search-scope\">Find website topics and explanations. Source PDFs and other files are not searched.</p><form id=\"search-dialog-form\" class=\"search-dialog-form\" role=\"search\"><label class=\"search-sr-only\" for=\"search-dialog-input\">Search website topics</label><input id=\"search-dialog-input\" type=\"search\" placeholder=\"Try property tax, sidewalks or reserves\" autocomplete=\"off\" maxlength=\"120\"><button id=\"site-search-clear\" type=\"button\">Clear</button></form><p id=\"site-search-status\" class=\"search-status\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\">Type a topic to find its section.</p><ol id=\"site-search-results\" class=\"search-results\"></ol><p class=\"search-privacy\">Search stays in your browser. Your query is not sent or saved.</p></dialog>");
 const sections=[
 {"context":"Data Center","title":"Orange County’s proposed data center rules","url":"/data-center-regulations.html","text":"Data center regulations and enforcement, Post 2. Conditional zoning, water and sewer, cooling, electricity, diesel generators, air emissions, noise, stormwater, flooding, buffers, independent inspections, decommissioning, cleanup costs and how to comment at the January 6 Planning Board meeting."},
 {"context":"Data Center","title":"Have Your Say · Contact local officials","url":"/have-your-say.html","text":"Data center public comments, resident input, questions, community participation, Planning Board, County Commissioners and Hillsborough Utilities."},
 {
  "context": "Data Center",
  "title": "Hillsborough’s proposed data center: How did we get here?",
  "url": "/hillsborough-data-center.html",
  "text": "Data centers and datacenters near Hillsborough in Orange County. Research Triangle Technology Park, zoning, the lawsuit, moratorium, proposed regulations, noise, electricity, water and sewer, $3.15 million in public funding."
 },
 {
  "context": "Revenue Watch",
  "title": "Sales tax refunds in Orange County",
  "url": "/refunds/",
  "text": "What happened to local sales tax collections and refunds? How do they affect revenue for Orange County and its towns?"
 },
 {
  "context": "Combined",
  "title": "Town and County budgets and your tax bill",
  "url": "/combined/",
  "text": "Compare Hillsborough and Orange County property taxes, school funding and spending."
 },
 {
  "context": "Orange County",
  "title": "Orange County, explained",
  "url": "/county/",
  "text": "County finances, budgets and the outlook for residents."
 },
 {
  "context": "Orange County",
  "title": "County records and sources",
  "url": "/county/evidence.html",
  "text": "Financial history, capital budgets, property tax, audit controls and evidence."
 },
 {
  "context": "Town Ledger",
  "title": "Hillsborough and Orange County",
  "url": "/",
  "text": "Explore local budgets, Revenue Watch and the Data Center series."
 },
 {
  "context": "Orange County",
  "title": "Big picture",
  "url": "/county/ledger/#big-picture",
  "text": "ORANGE COUNTY, NORTH CAROLINA Your bill. The County’s choices. The County raised its property-tax rate and still plans to use $7.1 million from savings to cover this year’s spending. What happens if costs keep growing faster than income? Start with what your household pays. Then follow where the money goes, what the County has promised to pay, and "
 },
 {
  "context": "Orange County",
  "title": "Property tax",
  "url": "/county/ledger/#property-tax",
  "text": "YOUR HOUSEHOLD · CURRENT RATES Start with your household. Use the taxable value on your 2026 bill . If you live inside Hillsborough, both the County and Town tax that value. Replace the example amount with yours. Taxable property value ($) Property location Inside Hillsborough town limits Outside Hillsborough town limits A Hillsborough mailing addr"
 },
 {
  "context": "Orange County",
  "title": "Revenue",
  "url": "/county/ledger/#revenue",
  "text": "FOLLOW THE MONEY Where does the money come from? REVENUE WATCH · SALES-TAX REFUNDS More sales can still leave less revenue. In its September 2026 budget update, the County reported that more sales tax was collected in FY26, but so much more was refunded that less money remained. That can leave less revenue to pay for services. FY2025 → FY2026: refu"
 },
 {
  "context": "Orange County",
  "title": "Services",
  "url": "/county/ledger/#services",
  "text": "COUNTY SERVICE DETAIL What does spending pay for? Schools, health services and public safety all draw on the main County budget. The bigger the block, the more money goes to that category. Choose one to see what it pays for and how the amount has changed. Want to know what is inside a category? Open its department list below. A higher budget tells "
 },
 {
  "context": "Orange County",
  "title": "Schools",
  "url": "/county/ledger/#schools",
  "text": "WHAT DO I GET? Schools More County aid, fewer students in the funding formula. FY26 → FY27 approved budgets · operating aid only County help with running schools $111.3m → $116.3m About $5 million more in the annual budget. Students used to divide that aid 18,943 → 18,492 451 fewer in the funding count. Light bars: FY26. Teal bars: FY27. Each compa"
 },
 {
  "context": "Orange County",
  "title": "Personnel",
  "url": "/county/ledger/#personnel",
  "text": "COUNTY SERVICE DETAIL Employee pay and staffing Teachers and other school-district employees are paid through the districts’ budgets. This section follows the County government’s own employees—the people who deliver and support County services."
 },
 {
  "context": "Orange County",
  "title": "Gap",
  "url": "/county/ledger/#gap",
  "text": "THE BIG PICTURE Does annual funding cover the plan? There is still a gap before using savings. The County plans to spend $327.1 million in FY27, but expects about $320.0 million in income and money moved in from other accounts. It plans to cover the remaining $7.1 million from savings, even after raising the property-tax rate. $320.0M This year's f"
 },
 {
  "context": "Orange County",
  "title": "Drivers",
  "url": "/county/ledger/#drivers",
  "text": "WHAT IS BEHIND THE GAP? Three pressures to follow. Services and schools $116.3m Help with running schools · FY27 Two large bills return every year: help with running schools ($116.3m in FY27) and County employee pay and benefits ($112.9m). These are separate amounts; the school districts pay their own employees from their budgets. If those yearly c"
 },
 {
  "context": "Orange County",
  "title": "Choices",
  "url": "/county/ledger/#choices",
  "text": "BUDGET CHOICES Which decisions can still change the gap? The useful question is what can still change before the County commits. A building may be years from opening, while a contract or loan signed today can commit money much sooner. These are questions to ask about the choices, not a promise that every project can be stopped. What must we keep pa"
 },
 {
  "context": "Orange County",
  "title": "Reserves",
  "url": "/county/ledger/#reserves",
  "text": "FINANCIAL CONDITION Can savings help? Savings the County plans to use in FY27 $7.1 million This helps pay this year’s bills. It is not new income that returns next year. See the amount and the limits Savings can help for a while. They do not refill themselves. The County plans to use $7,068,892 accumulated in earlier years to help pay FY27 bills. T"
 },
 {
  "context": "Orange County",
  "title": "Debt",
  "url": "/county/ledger/#debt",
  "text": "FINANCIAL CONDITION What do we pay on our loans? Loan payments repay the amount borrowed (principal) and the cost of borrowing (interest). The County calls this debt service. Below, compare the approved FY27 debt-payment budget with the County’s plan for future yearly payments. The plan includes loans already taken out and borrowing that is still p"
 },
 {
  "context": "Orange County",
  "title": "Capital",
  "url": "/county/ledger/#capital",
  "text": "CAPITAL INVESTMENT PLAN Buildings, equipment and other major projects A school, fire station or major equipment purchase can take years to plan and pay for. The County’s Capital Investment Plan lays out those proposed costs for FY27–36. Choose a year to see what is scheduled. The first year has budget approval; later years are plans that can change"
 },
 {
  "context": "Orange County",
  "title": "Projects",
  "url": "/county/ledger/#projects",
  "text": "PROJECTS AND COMMITMENTS What projects are we paying for? What do the debt bars pay for? Yearly loan payments for earlier projects and planned new borrowing. They include repayment of the money borrowed, called principal , and the cost of borrowing, called interest . The County calls these payments “debt service.” The bars show the County’s General"
 },
 {
  "context": "Orange County",
  "title": "Other funds",
  "url": "/county/ledger/#other-funds",
  "text": "OTHER FUNDS AND SERVICES What does the County pay for through other accounts? Solid Waste and Sportsplex have their own County budgets. The Chapel Hill–Carrboro district tax also runs through a separate account. Keeping them separate helps show who pays and where the money goes. Hillsborough’s water, sewer and stormwater accounts belong to the Town"
 },
 {
  "context": "Orange County",
  "title": "Transit",
  "url": "/county/ledger/#transit",
  "text": "COUNTYWIDE TRANSIT · DECEMBER 18, 2026 REVIEW Which bus trips could our tax dollars buy? Chapel Hill wants to use countywide transit taxes to help pay for faster buses along its busiest corridor. In Hillsborough, a worker who finishes at 6 p.m. still misses the last Circulator home. Hillsborough trips Rail station funding Other communities Transit "
 },
 {
  "context": "Orange County",
  "title": "Engage",
  "url": "/county/ledger/#engage",
  "text": "ENGAGE AND IMPACT What can I check, and who can I ask? When can I comment on transit funding? Check your own assessment and taxes Use the taxable value and location on your own bill to check the example. Your actual bill may include separate fees or district taxes. Try the local property-tax calculator · County guide to your bill Follow the decisio"
 }
];
 const $=id=>document.getElementById(id),form=$('site-search-form'),topInput=$('site-search-input'),dialog=$('site-search-dialog'),query=$('search-dialog-input'),results=$('site-search-results'),status=$('site-search-status');
 const normalize=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const stem=word=>word==='taxes'?'tax':word.length>4&&word.endsWith('ies')?word.slice(0,-3)+'y':word.length>3&&word.endsWith('s')&&!word.endsWith('ss')?word.slice(0,-1):word;
 const terms=value=>normalize(value).split(/\s+/).filter(Boolean).map(stem);
 const stop=new Set(['a','an','the','and','of','to','for','in','on','with','what','how','where','does','do','i','my','our','is','are']);
 const documents=[...sections,...(window.townLedgerSearchIndex?.entries||[]).map(e=>({...e,context:'Hillsborough · '+e.context,url:e.url.startsWith('#')?'/hillsborough/'+e.url:e.url}))].map((entry,index)=>({...entry,index,titleTerms:terms(entry.title).join(' '),contextTerms:terms(entry.context).join(' '),bodyTerms:terms(entry.text).join(' ')}));
 let restoreFocus=true;
 function matches(value){
  const tokens=[...new Set(terms(value).filter(token=>!stop.has(token)))];
  if(!tokens.length)return [];
  const phrase=tokens.join(' ');
  return documents.map(entry=>{
   const all=entry.titleTerms+' '+entry.contextTerms+' '+entry.bodyTerms;
   if(!tokens.every(token=>all.includes(token)))return null;
   let score=entry.titleTerms.includes(phrase)?80:0;
   for(const token of tokens)score+=(entry.titleTerms.includes(token)?30:0)+(entry.contextTerms.includes(token)?8:0)+(entry.bodyTerms.includes(token)?2:0);
   return {entry,score};
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.entry.title.length-b.entry.title.length||a.entry.index-b.entry.index).map(item=>item.entry);
 }
 function snippet(entry,value){
  const words=terms(value).filter(token=>!stop.has(token));const lower=entry.text.toLowerCase();let at=-1;
  for(const word of words){const found=lower.indexOf(word);if(found>=0&&(at<0||found<at))at=found;}
  let start=at>65?at-45:0;if(start)start=entry.text.indexOf(' ',start)+1;
  let excerpt=entry.text.slice(start,start+185).trim();const more=start+185<entry.text.length;if(more)excerpt=excerpt.replace(/\s+\S*$/,'');if(start)excerpt='…'+excerpt;if(more)excerpt+='…';return excerpt;
 }
 function update(){
  const value=query.value.trim();topInput.value=query.value;results.replaceChildren();
  if(!value||!terms(value).some(token=>!stop.has(token))){status.textContent='Type a topic to find its section.';return;}
  const found=matches(value),shown=found.slice(0,12);
  status.textContent=found.length?(found.length>12?'Showing 12 of '+found.length+' results':'Found '+found.length+' result'+(found.length===1?'':'s'))+' for “'+value+'”.':'No matching topics for “'+value+'”. Try fewer words, or a topic such as property tax, sidewalks or reserves.';
  for(const entry of shown){
   const li=document.createElement('li'),a=document.createElement('a');a.href=entry.url;
   for(const [className,text] of [['search-result-context',entry.context],['search-result-title',entry.title+' →'],['search-result-snippet',snippet(entry,value)]]){const span=document.createElement('span');span.className=className;span.textContent=text;a.append(span);}
   li.append(a);results.append(li);
  }
 }
 function close(returnFocus=true){restoreFocus=returnFocus;if(dialog.open)dialog.close();document.body.classList.remove('search-open');if(returnFocus)(topInput.getClientRects().length?topInput:form.querySelector('button')).focus({preventScroll:true});}
 function open(){
  $('chapter-nav')?.classList.remove('is-open');header.querySelector('[aria-controls="chapter-nav"]')?.setAttribute('aria-expanded','false');query.value=topInput.value;update();restoreFocus=true;dialog.showModal();document.body.classList.add('search-open');query.focus();
 }
 form.hidden=false;
 form.querySelector('button').setAttribute('title','Search Town Ledger');
 form.addEventListener('submit',event=>{event.preventDefault();open();});
 $('search-dialog-form').addEventListener('submit',event=>{event.preventDefault();update();results.querySelector('a')?.focus();});
 query.addEventListener('input',update);
 query.addEventListener('keydown',event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){const links=[...results.querySelectorAll('a')];if(links.length){event.preventDefault();links[event.key==='ArrowDown'?0:links.length-1].focus();}}});
 results.addEventListener('keydown',event=>{const links=[...results.querySelectorAll('a')],at=links.indexOf(document.activeElement);if(at<0)return;if(event.key==='ArrowDown'){event.preventDefault();links[Math.min(at+1,links.length-1)].focus();}else if(event.key==='ArrowUp'){event.preventDefault();if(at===0)query.focus();else links[at-1].focus();}});
 $('site-search-clear').addEventListener('click',()=>{query.value='';update();query.focus();});
 $('site-search-close').addEventListener('click',()=>close());
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const controls=[...dialog.querySelectorAll('button,input,a[href]')].filter(n=>!n.disabled&&n.getClientRects().length);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 document.addEventListener('keydown',event=>{if(dialog.open&&event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}},true);
 dialog.addEventListener('close',()=>{document.body.classList.remove('search-open');if(restoreFocus)(topInput.getClientRects().length?topInput:form.querySelector('button')).focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();}});
 results.addEventListener('click',event=>{const a=event.target.closest('a');if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;close(false);requestAnimationFrame(()=>$('main')?.focus({preventScroll:true}));});
 window.addEventListener('hashchange',()=>{if(dialog.open)close(false);});
})();
