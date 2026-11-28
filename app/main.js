// Black Friday Radar v2: hash routing, search, filters and sorting. The deals
// live in data.js, so the site needs no network to show them; each deal links
// out to its store.
//
//   #/            the deal list, with search, category chips, store and discount filters, sorting
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');

const state = { q: '', category: 'All', store: 'All stores', minOff: 0, sort: 'off' };

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

function filtered() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (state.category === 'All' || d.category === state.category) &&
      (state.store === 'All stores' || d.store === state.store) &&
      Math.round((1 - d.price / d.was) * 100) >= state.minOff &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const off = (d) => 1 - d.price / d.was;
  if (state.sort === 'off') shown = [...shown].sort((a, b) => off(b) - off(a));
  if (state.sort === 'save') shown = [...shown].sort((a, b) => b.was - b.price - (a.was - a.price));
  if (state.sort === 'price') shown = [...shown].sort((a, b) => a.price - b.price);
  if (state.sort === 'name') shown = [...shown].sort((a, b) => a.title.localeCompare(b.title));
  return shown;
}

function renderList() {
  // list() takes the shown deals and the whole verified set: the stats strip
  // describes the whole set, the count line describes the shown view.
  app.innerHTML = list(filtered(), deals, state, categories, stores);
  const count = app.querySelector('#count');
  const listEl = app.querySelector('#deal-list');
  const refresh = () => {
    const shown = filtered();
    listEl.innerHTML = rows(shown);
    count.textContent = String(shown.length);
  };
  app.querySelector('#q').addEventListener('input', (e) => {
    state.q = e.target.value;
    refresh();
  });
  app.querySelector('#store').addEventListener('change', (e) => {
    state.store = e.target.value;
    refresh();
  });
  app.querySelector('#minoff').addEventListener('change', (e) => {
    state.minOff = Number(e.target.value);
    refresh();
  });
  app.querySelector('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    refresh();
  });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      app.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      refresh();
    });
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Radar`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Black Friday Radar — Real deals, checked today';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
