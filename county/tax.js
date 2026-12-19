'use strict';
(function countyTownTax(){
  // 2026 official rate code 23: reported dollars per dollar of taxable value.
  const countyRate=0.006805,townRate=0.005130;
  const input=document.querySelector('#tax-value'),locationInput=document.querySelector('#tax-location');
  const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
  function render(){
    const text=input.value.trim().replace(/,/g,''),value=Number(text);
    const valid=/^\d+(?:\.\d{0,2})?$/.test(text)&&Number.isFinite(value)&&value<=Number.MAX_SAFE_INTEGER/100;
    document.querySelector('#tax-error').hidden=valid;input.setAttribute('aria-invalid',String(!valid));
    if(!valid){document.querySelector('#tax-results').innerHTML='<p class="fine">No estimate shown until the value is corrected.</p>';document.querySelector('#tax-calculation').textContent='Enter a valid taxable value to see the calculation.';return;}
    const inside=locationInput.value==='inside',county=value*countyRate,town=inside?value*townRate:0,total=value*(countyRate+(inside?townRate:0));
    document.querySelector('#tax-results').innerHTML=`<div class="tax-amounts"><div><span>Orange County base tax</span><strong>${dollars(county)}</strong><small>$0.6805 per $100 · yearly</small></div><div><span>Hillsborough property tax</span><strong>${dollars(town)}</strong><small>${inside?'$0.5130 per $100 · yearly':'No Town tax outside town limits'}</small></div><div class="tax-total"><span>${inside?'Combined property tax':'County portion only'}</span><strong>${dollars(total)}</strong><small>${inside?'About '+dollars(total/12)+' a month for comparison; not a monthly bill':'Extra school or fire-district taxes not included'}</small></div></div>${inside?'':'<p class="tax-scope-warning"><b>This is not the total property tax.</b> This shows the County portion. Your property may also owe school or fire-district taxes.</p>'}`;
    document.querySelector('#tax-calculation').innerHTML=`<p>Taxable value ${dollars(value)} ÷ 100 × County rate $0.6805 = <b>${dollars(county)}</b>.<br>${inside?`The same value ÷ 100 × Town rate $0.5130 = <b>${dollars(town)}</b>.<br>Combined: ${dollars(value)} × 0.011935 = <b>${dollars(total)}</b>.`:'Outside Hillsborough: Town property tax is $0.00. Additional district taxes are not calculated.'}</p><p class="fine">Amounts are calculated before rounding to cents. The input remains in this page and is not used to look up a property. Fees are separate. Enter the taxable value after any tax relief; we do not subtract that relief again.</p>`;
  }
  input.addEventListener('input',render);locationInput.addEventListener('change',render);render();document.documentElement.dataset.taxReady='true';
})();
