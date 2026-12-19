(() => {
  const id = key => document.getElementById('tr-' + key);
  const usd = amount => '$' + amount.toLocaleString('en-US');
  const million = amount => '$' + (amount / 1e6).toFixed(2) + 'm';
  const tag = (name, text = '') => {
    const node = document.createElement(name);
    node.textContent = text;
    return node;
  };

  // December 9 request, pp. 55–56. Only FY28 uses the first-year comparison.
  for (let i = 0; i < 20; i++) {
    const payment = 1350000 - 30000 * i;
    const row = tag('div');
    const track = tag('div');
    const bar = tag('i');
    bar.style.width = payment / 1350000 * 100 + '%';
    track.setAttribute('aria-hidden', 'true');
    track.className = 'tr-slim';
    track.append(bar);
    row.append(tag('span', 'FY' + (2028 + i)), track, tag('b', usd(payment)));
    id('schedule').append(row);
  }

  // Original annual operating + capital budgets. No prior-year carryovers.
  // Rows: year, total, BRT, NS vehicles, NS expansion, Fordham, Circulator,
  // passenger station, station bus stop, Carrboro paths/sidewalks.
  const plans = [
    [24,11201876,4000000,0,0,0,361920,286000,0,0],
    [25,11664211,4000000,0,0,0,370240,0,0,0],
    [26,13610103,0,1855583,0,500000,379496,686000,33897,918966],
    [27,15531054,0,0,322679,2500000,388983,0,0,244829]
  ];
  const descriptions = ['', '', 'NS RAPID', 'Route NS buses', 'Extra Route NS service',
    'Fordham Boulevard access', 'Hillsborough Circulator', 'Passenger rail station',
    'Bus stop at the station', 'Sidewalks, paths and greenway connections',
    'All other budget lines, including shared routes and administration'];
  const groups = [
    ['Chapel Hill projects', [2,3,4,5], '#194f69'],
    ['Hillsborough projects', [6,7,8], '#15847a'],
    ['Carrboro projects', [9], '#b9662e'],
    ['Shared and other costs', [10], '#b8ccd2']
  ];
  const period = id('period');
  const alternative = id('no-repeat');
  function update() {
    const data = plans.filter(r => period.value === 'all' || period.value === String(r[0]));
    const values = plans[0].map((_, k) => data.reduce((sum,r) => sum + r[k], 0));
    // Keep each original budget intact. Change both numerator and denominator
    // only when testing whether the FY26 rail line was entirely repeated.
    const fy26 = data.find(r => r[0] === 26);
    id('rail-choice').hidden = !fy26;
    if (!fy26) alternative.checked = false;
    const exclude = !!fy26 && alternative.checked;
    const originalTotal = values[1];
    const town = values[6] + values[7] + values[8];
    const pct = (amount, budget) => (100 * amount / budget).toFixed(1) + '%';
    const before = pct(town,originalTotal);
    const line = exclude ? fy26[7] : 0;
    values[7] -= line;
    values[1] -= line;
    const total = values[1];
    values.push(total - values.slice(2).reduce((a,b) => a + b, 0));
    const year = period.value === 'all' ? 'FY2024–27' : 'FY20' + period.value;
    id('basis').textContent = exclude
      ? 'What if · Hillsborough’s share falls from ' + before + ' to ' + pct(town - line,total) + ' if the full FY2026 station line is left out.'
      : 'Original budgets · Hillsborough projects account for ' + before + ' of the ' + year + ' total.';
    id('total').textContent = million(total);
    id('which').textContent = year;
    id('legend').replaceChildren();
    id('items').replaceChildren();
    const stops = [];
    let start = 0;
    for (const [name, entries, color] of groups) {
      const amount = entries.reduce((sum, k) => sum + values[k], 0);
      const percent = 100 * amount / total;
      stops.push(color + ' ' + start + '% ' + (start + percent) + '%');
      start += percent;
      const item = tag('div');
      const swatch = tag('i');
      swatch.style.backgroundColor = color;
      item.append(swatch, tag('span', name), tag('b', amount ? million(amount) : '$0'), tag('span',percent.toFixed(1) + '%'));
      id('legend').append(item);
      const list = tag('dl');
      list.className = 'tr-list';
      id('items').append(tag('h5',name),list);
      for (const k of entries) {
        const row = tag('div');
        const name = exclude && k === 7 ? 'Passenger rail station (FY2026 line left out)' : descriptions[k];
        row.append(tag('dt',name), tag('dd',usd(values[k])));
        list.append(row);
      }
    }
    id('items').append(tag('strong',year + (exclude ? ' what-if total · ' : ' original total · ') + usd(total)));
    if (exclude) id('items').append(tag('p','Hillsborough projects · ' + usd(town) + ' less ' + usd(line) + ' = ' + usd(town-line) + '. Total · ' + usd(originalTotal) + ' less ' + usd(line) + ' = ' + usd(total) + '.'));
    id('ring').style.background = 'conic-gradient(' + stops.join(',') + ')';
  }
  period.addEventListener('change',()=>{ alternative.checked = false; update(); });
  alternative.addEventListener('change',update);
  update();
})();

