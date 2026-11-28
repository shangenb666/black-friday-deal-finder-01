// DealSleuth — the deal finder itself. Search, filters and sort run in the
// browser over the deals in data.js; nothing is fetched from the network.
// Routes: #/ is the list, #/deal/<id> is one deal.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_NOTE, SALE_WINDOWS, categories, deals, stores } from './data.js';
import { card as cardHtml, dealPage, listPage, missingPage, percentOff, saveAmount, topDealLine } from './views.js';

const app = document.getElementById('app');

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  signal: 'All',
  sort: 'saving',
};

// A filtered view can be shared as a plain link: ?q=airpods, ?category=Audio,
// ?store=Target, ?minDiscount=50, ?signal=new-low, ?sort=discount. Values that
// do not match a known category, store or verdict are ignored.
const params = new URLSearchParams(location.search);
const preset = (key) => params.get(key);
if (preset('q')) state.query = preset('q');
if (preset('category') && categories.includes(preset('category'))) state.category = preset('category');
if (preset('store') && stores.includes(preset('store'))) state.store = preset('store');
if (preset('minDiscount') && [0, 20, 40, 50].includes(Number(preset('minDiscount')))) state.minDiscount = Number(preset('minDiscount'));
if (preset('signal') && ['new-low', 'strong', 'routine'].includes(preset('signal'))) state.signal = preset('signal');
if (preset('sort') && ['saving', 'discount', 'price', 'signal'].includes(preset('sort'))) state.sort = preset('sort');

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q !== '' && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minDiscount) return false;
    if (state.signal !== 'All' && d.signal !== state.signal) return false;
    return true;
  });
  const bySaving = (a, b) => saveAmount(b) - saveAmount(a);
  const byDiscount = (a, b) => percentOff(b) - percentOff(a);
  const byPrice = (a, b) => a.price - b.price;
  const bySignal = (a, b) => {
    const rank = { 'new-low': 0, strong: 1, routine: 2 };
    return rank[a.signal] - rank[b.signal] || bySaving(a, b);
  };
  const sorts = { saving: bySaving, discount: byDiscount, price: byPrice, signal: bySignal };
  list = [...list].sort(sorts[state.sort] ?? bySaving);
  return list;
}

function option(value, label, current) {
  return `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`;
}

function controls() {
  const topFive = [...deals].sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 5);
  return `<section class="controls" aria-label="Find a deal">
  <label class="search">Search deals
    <input id="q" type="search" placeholder="Try “airpods”, “TV” or “Dyson”" value="${state.query.replace(/"/g, '&quot;')}">
  </label>
  <label>Category
    <select id="category">${option('All', 'All categories', state.category)}${categories
    .map((c) => option(c, c, state.category))
    .join('')}</select>
  </label>
  <label>Store
    <select id="store">${option('All', 'All stores', state.store)}${stores.map((s) => option(s, s, state.store)).join('')}</select>
  </label>
  <label>Discount
    <select id="minDiscount">
      ${option(0, 'Any discount', state.minDiscount)}
      ${option(20, '20% off or more', state.minDiscount)}
      ${option(40, '40% off or more', state.minDiscount)}
      ${option(50, '50% off or more', state.minDiscount)}
    </select>
  </label>
  <label>Verdict
    <select id="signal">
      ${option('All', 'Any verdict', state.signal)}
      ${option('new-low', 'New low only', state.signal)}
      ${option('strong', 'Strong price only', state.signal)}
      ${option('routine', 'Routine sales only', state.signal)}
    </select>
  </label>
  <label>Sort by
    <select id="sort">
      ${option('saving', 'Biggest saving ($)', state.sort)}
      ${option('discount', 'Biggest discount (%)', state.sort)}
      ${option('price', 'Lowest price', state.sort)}
      ${option('signal', 'Best verdict first', state.sort)}
    </select>
  </label>
</section>
<section class="top-five"><h2>Deepest cuts of the sale</h2><ol>${topFive.map(topDealLine).join('')}</ol></section>`;
}

function saleWindows() {
  return `<section class="windows"><h2>When each sale ends</h2><ul>${SALE_WINDOWS.map(
    (w) => `<li><strong>${w.store}:</strong> ${w.ends}</li>`,
  ).join('')}</ul></section>`;
}

function renderList() {
  document.title = 'DealSleuth — Black Friday deal finder';
  app.innerHTML = controls() + listPage(applyFilters(), deals.length, state.sort) + saleWindows()
    + `<p class="checked-note">${CHECKED_NOTE}</p>`;
  const q = app.querySelector('#q');
  q.addEventListener('input', () => {
    state.query = q.value;
    const summary = app.querySelector('.summary');
    const list = app.querySelector('.deals');
    const filtered = applyFilters();
    summary.innerHTML = `<p><strong>${filtered.length}</strong> of <strong>${deals.length}</strong> deals shown · ${{ saving: 'sorted by biggest saving', discount: 'sorted by biggest discount', price: 'sorted by lowest price', signal: 'sorted by best verdict first' }[state.sort]}</p>`;
    list.innerHTML = filtered.length === 0
      ? '<li class="empty">No deal matches those filters. Loosen the discount or clear the search.</li>'
      : filtered.map((d) => `<li>${cardHtml(d)}</li>`).join('');
  });
  for (const [id, key] of [['category', 'category'], ['store', 'store'], ['minDiscount', 'minDiscount'], ['signal', 'signal'], ['sort', 'sort']]) {
    app.querySelector(`#${id}`).addEventListener('change', (event) => {
      state[key] = key === 'minDiscount' ? Number(event.target.value) : event.target.value;
      renderList();
      const next = app.querySelector(`#${id}`);
      if (next) next.focus();
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | DealSleuth`;
    app.innerHTML = found
      ? dealPage(found, deals.filter((d) => d.title === found.title))
      : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
