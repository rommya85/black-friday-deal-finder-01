// HTML builders for Black Friday Radar v2 — evidence on the card.
// Every value is escaped before it goes into the page.
// Deal shape: { id, title, store, category, price, was, url, checked, source,
//   signal, evidence, match?, source2? }
//   signal is one of "NEW LOW", "STRONG DEAL", "ROUTINE".
//   match is a short cross-store note ("Also $348 at Best Buy"), shown on the
//     card and on the deal page, when a second store's price was found tonight.
//   source2 is a second independent source confirming the price.
// v2 change (one variable): the verification evidence is legible in the
// screenshots — the chip sits on the card's top row, the evidence line and the
// checked/source line are above the fold of every card, and the list carries
// an aggregate stats strip and a verdict legend. Same deals, same filters.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

const signalClass = (s) =>
  s === 'NEW LOW' ? 'signal-new' : s === 'STRONG DEAL' ? 'signal-strong' : 'signal-routine';

export function card(d) {
  const match = d.match ? `<p class="match">${escape(d.match)}</p>` : '';
  return `<li class="deal-card">
  <p class="card-top"><span class="store">${escape(d.store)}</span><span class="signal ${signalClass(d.signal)}">${escape(d.signal)}</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span><span class="save">Save ${usd(saved(d))}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  ${match}
  <p class="checked">Checked ${day(d.checked)} &middot; read in ${escape(d.source)}</p>
  <a class="store-btn" href="${escape(d.url)}" rel="noopener" target="_blank">Shop at ${escape(d.store)} &rarr;</a>
</li>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches these filters. Try clearing the search or picking another category.</li>';
  return deals.map(card).join('');
}

// The stats strip describes the whole verified set (not the filtered view):
// the shown count lives on its own line below and is what refresh() updates.
function statsLine(all) {
  const stores = new Set(all.map((d) => d.store)).size;
  const avg = all.length === 0 ? 0 : Math.round(all.reduce((s, d) => s + percentOff(d), 0) / all.length);
  const total = all.reduce((s, d) => s + saved(d), 0);
  const lows = all.filter((d) => d.signal === 'NEW LOW').length;
  const matches = all.filter((d) => d.match).length;
  return `<p class="stats"><strong>${all.length} verified deals</strong> &middot; ${stores} stores &middot; ${avg}% average discount &middot; ${usd(total)} total savings &middot; ${lows} record lows &middot; ${matches} cross-store matches</p>
<p class="legend"><strong>NEW LOW</strong> — lowest price trackers have seen &middot; <strong>STRONG DEAL</strong> — big cut, near the low &middot; <strong>ROUTINE</strong> — same price seen before. Every discount is computed from the two prices shown.</p>`;
}

export function list(shown, all, state, categories, stores) {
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
<p class="lede">${all.length} deals, each read at its store and cross-checked tonight. Filter by category, store or discount — every discount is computed from the two prices shown.</p>
${statsLine(all)}
<div class="controls">
<label>Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Product, store or category"></label>
<label>Store <select id="store">${storeOptions}</select></label>
<label>Discount <select id="minoff">${discOptions}</select></label>
<label>Sort <select id="sort">${sortOptions}</select></label>
</div>
<div class="chips" role="group" aria-label="Category">${catChips}</div>
<p class="count"><span id="count">${shown.length}</span> deals shown</p>
<ul class="deals" id="deal-list">${rows(shown)}</ul>`;
}

export function deal(d) {
  const why = [];
  if (d.match) why.push(`<li>${escape(d.match)}</li>`);
  if (d.source2) why.push(`<li>Second source: ${escape(d.source2)}</li>`);
  why.push(`<li>Checked ${day(d.checked)} at ${escape(d.store)}'s price, read in ${escape(d.source)}.</li>`);
  return `<div class="detail">
<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p><span class="signal ${signalClass(d.signal)}">${escape(d.signal)}</span></p>
<p class="evidence">${escape(d.evidence)}</p>
<section class="why" aria-label="Why it's a deal">
<h2>Why it's a deal</h2>
<ul>${why.join('')}</ul>
</section>
<p><a class="store-btn" href="${escape(d.url)}" rel="noopener" target="_blank">Shop at ${escape(d.store)} &rarr;</a></p>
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
