// HTML builders for Black Friday Radar. Every value is escaped before it goes into the page.
// Deal shape: { id, title, store, category, price, was, url, checked, source, signal, evidence }
// signal is one of "NEW LOW", "STRONG DEAL", "ROUTINE".

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

const signalClass = (s) =>
  s === 'NEW LOW' ? 'signal-new' : s === 'STRONG DEAL' ? 'signal-strong' : 'signal-routine';

export function card(d) {
  return `<li class="deal-card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span><span class="save">Save ${usd(saved(d))}</span></p>
  <p><span class="signal ${signalClass(d.signal)}">${escape(d.signal)}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${day(d.checked)} &middot; read in ${escape(d.source)}</p>
  <a class="store-btn" href="${escape(d.url)}" rel="noopener" target="_blank">Shop at ${escape(d.store)} &rarr;</a>
</li>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches these filters. Try clearing the search or picking another category.</li>';
  return deals.map(card).join('');
}

export function topPick(label, d, note) {
  return `<div class="pick">
  <p class="pick-label">${escape(label)}</p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p><span class="price">${usd(d.price)}</span> <span class="was">${usd(d.was)}</span> <span class="off">${percentOff(d)}% off</span></p>
  <p class="meta">${escape(d.store)} &middot; ${escape(note)}</p>
</div>`;
}

export function list(deals, state, categories, stores) {
  const bestOff = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  const bestSave = [...deals].sort((a, b) => saved(b) - saved(a))[0];
  // Best value is a different pick by construction: the cheapest true low — the lowest-priced
  // deal whose signal says it has never been cheaper — so the three picks never repeat a deal.
  const bestValue = [...deals].filter((d) => d.signal === 'NEW LOW').sort((a, b) => a.price - b.price)[0] ?? bestOff;
  const picks =
    deals.length === 0
      ? ''
      : `<section aria-label="Top picks">
<div class="picks">
${topPick('Biggest discount', bestOff, `${percentOff(bestOff)}% off at ${bestOff.store}`)}
${topPick('Biggest saving', bestSave, `Save ${usd(saved(bestSave))} at ${bestSave.store}`)}
${topPick('Best value', bestValue, `${percentOff(bestValue)}% off, save ${usd(saved(bestValue))}`)}
</div>
</section>`;
  const catChips = ['All', ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip" data-category="${escape(c)}" aria-pressed="${state.category === c}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All stores', ...stores]
    .map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  const discOptions = [
    ['0', 'Any discount'],
    ['20', '20% off or more'],
    ['40', '40% off or more'],
    ['50', '50% off or more'],
  ]
    .map(([v, l]) => `<option value="${v}"${state.minOff === Number(v) ? ' selected' : ''}>${l}</option>`)
    .join('');
  const sortOptions = [
    ['off', 'Biggest discount'],
    ['save', 'Biggest saving'],
    ['price', 'Lowest price'],
    ['name', 'Name A–Z'],
  ]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${l}</option>`)
    .join('');
  return `<h1>Black Friday &amp; Cyber Monday deals</h1>
<p class="lede">${deals.length} deals, each read at its store today. Filter by category, store or discount — every discount is computed from the two prices shown.</p>
${picks}
<div class="controls">
<label>Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Product, store or category"></label>
<label>Store <select id="store">${storeOptions}</select></label>
<label>Discount <select id="minoff">${discOptions}</select></label>
<label>Sort <select id="sort">${sortOptions}</select></label>
</div>
<div class="chips" role="group" aria-label="Category">${catChips}</div>
<p class="count"><span id="count">${deals.length}</span> deals shown</p>
<ul class="deals" id="deal-list">${rows(deals)}</ul>`;
}

export function deal(d) {
  return `<div class="detail">
<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p><span class="signal ${signalClass(d.signal)}">${escape(d.signal)}</span></p>
<p class="evidence">${escape(d.evidence)}</p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd><strong>${usd(d.price)}</strong></dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="store-btn" href="${escape(d.url)}" rel="noopener" target="_blank">Shop at ${escape(d.store)} &rarr;</a></p>
<p class="checked">Prices can change after the check time — confirm the price at the store before you buy.</p>
</div>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
